import {INK,IRON,clip,line,area,areas,many,box,ring,span,dots} from '../../resolution/pen.js'
import {halfAt,round,lineAt} from '../../resolution/plan.js'
import {DEEP,foliage,GOLD,patch,volute} from '../ornament.js'
import * as v from './plan.js'

/**
 * Stern, galleries, figureheads, flags and nettings of HMS Victory. Colours and carvings of 1805 follow photographs of the ship in
 * Portsmouth, which is restored to that year: windows between black panels, balusters below the two upper rows, lead on the roofs.
 */
export const OCHRE='#dcae5c',BLACK='#2b2724'
const PALE='#ecca86',SHADE='#b4853c',LEAD='#8b9499',MARBLE='#f3ece0',SKY='#8fb9d6',ROSE='#b5432f',GLASS='#cfe0e4',GARTER='#2a5a96'
const spot=(q,u,t)=>patch(q,u,t,u,t)[0]
const flip=l=>l.map(([y,z])=>[-y,z])
/** After edge of the stern at a height, taken from the counter on the plan. */
export const sternX=z=>{const c=v.counter;for(let i=1;i<c.length;i++)if(z<=c[i][1])return c[i-1][0]+(c[i][0]-c[i-1][0])*(z-c[i-1][1])/(c[i][1]-c[i-1][1]);return c.at(-1)[0]}
const aft=z=>sternX(z)+1.35,fore=z=>8.6-Math.max(0,z-37)*.13

/** Turned balusters between two rails. at(u,t) gives a point: u along the row, t from the foot up. */
const turned=(at,count,f)=>areas(span(0,count-1,1).map(i=>{
  const u=(i+.5)/count,w=.3/count,side=k=>[[0,1],[.1,1],[.14,.45],[.3,.95],[.42,.8],[.62,.35],[.82,.4],[.86,1],[1,1]].map(([t,b])=>at(u+k*w*b,t))
  return [...side(-1),...side(1).reverse()]
}),f,{w:.45})
const moulding=(points,w=3,c=OCHRE)=>[line(points,{w:w+1.4,c:INK}),line(points,{w,c}),line(points.map(([x,z])=>[x,z+w*.028]),{w:.5,c:PALE})]
const pane=(at,cols,rows,{f=GLASS,bar=OCHRE}={})=>[area([at(0,1),at(1,1),at(1,0),at(0,0)],f,{w:1}),many([...span(1,cols-1,1).map(k=>[at(k/cols,0),at(k/cols,1)]),...span(1,rows-1,1).map(k=>[at(0,k/rows),at(1,k/rows)])],{w:1,c:bar}),line([at(0,1),at(1,1),at(1,0),at(0,0)],{w:1.1,close:true,c:SHADE}),many([[at(.08,.9),at(.3,.62)],[at(.08,.72),at(.2,.56)]],{w:.6,c:'#fff',o:.8})]

/** Rows of the stern in 1805: foot and head of the balusters, foot and head of the windows. */
const ROWS=[{glass:[36.7,41.8]},{posts:[43,44.7],glass:[45.1,49]},{posts:[50.1,51.5],glass:[51.9,54.9]}]
/** Quarter gallery of 1805 seen from the side. */
export function gallery(){
  const out=[]
  const bowl=round([[aft(36.3)-.6,36.3],[8.9,36.3],[8.3,35],[6.6,33.8],[-3.4,33.6],[-6.6,34.4]],2),drop=[[-3.6,33.6],[6.4,33.6],[5.2,32.4],[3.2,30.9],[1.4,30],[.2,30.4],[-1.6,31.9]]
  out.push(area(round(drop,2),OCHRE,{w:1}),foliage([[4.6,32.5],[2.4,31.6],[.2,31.5],[-2,32.5]],.75,PALE),volute([1.5,30.7],.5,1.8,-1,DEEP),area(bowl,BLACK,{w:1.1}),moulding([[-4,33.7],[6.7,33.7]],2.6),many([[[8,34.9],[-6.2,35]]],{w:.5,c:'#6d655c'}))
  // One smooth casing, so that nothing of the side shows between the rows.
  out.push(area([[aft(55.2),55.2],[fore(55.2),55.2],[fore(36.3),36.3],[aft(36.3),36.3]],OCHRE,{w:1}))
  ROWS.forEach(({glass:[a,b],posts})=>{
    const q=[[aft(b),b],[fore(b),b],[fore(a),a],[aft(a),a]],count=3
    for(let i=0;i<=count;i++)out.push(area(patch(q,Math.max(.012,i/count-.062),.02,Math.min(.988,i/count+.062),.98),BLACK,{w:.5}))
    for(let i=0;i<count;i++)out.push(pane((u,t)=>spot(q,(i+.13+u*.74)/count,1-t),3,4))
    if(posts){
      const [c,e]=posts,w=[[aft(e),e],[fore(e)+.7,e],[fore(c)+1.7,c],[aft(c),c]]
      out.push(area(w,BLACK,{w:.8}),turned((u,t)=>spot(w,u,1-t),16,OCHRE),moulding([w[0],w[1]],2.2),moulding([w[3],w[2]],2.8),moulding([[aft(c-.65),c-.65],[fore(c)+.9,c-.65]],2.4))
    }
  })
  out.push(moulding([[aft(36.4)-.5,36.4],[fore(36.4)+.8,36.4]],3.4))
  const roof=[[aft(55.3),55.3],[fore(55.3)+.5,55.3],[4.9,56],[1.6,56.7],[aft(57.1),57.1]]
  out.push(area(round(roof,2),LEAD,{w:1}),many([-10,-6.5,-3,.5,3.4].map(x=>[[x,55.4],[x-1,56.9]]),{w:.6,c:'#5d666b'}),moulding([[aft(55.3),55.3],[fore(55.3)+.7,55.3]],2.6))
  out.push(quarterPiece(BLACK,OCHRE))
  return out
}
/** Edge of the stern, seen from the side: a narrow strip that follows the counter. */
export function quarterPiece(f,c){
  const zs=span(33.4,57.2,.95),l=k=>zs.map(z=>[sternX(z)+k,z])
  return [area([...l(-.2),...l(1.35).reverse()],f,{w:1}),line(l(.05),{w:2.6,c:INK}),line(l(.05),{w:1.7,c}),line(l(1.12),{w:2,c:INK}),line(l(1.12),{w:1.2,c}),dots(zs.map(z=>[sternX(z)+.6,z]),{w:1.6,c})]
}
/** Lantern with eight sides and a domed top on an iron bracket. */
export function lamp([x,z],k=1,foot){
  const p=(a,b)=>[x+a*k,z+b*k]
  return [foot?line(round([foot,[(foot[0]*2+x)/3+(x-foot[0])*.3,(foot[1]*2+z)/3-.5],p(0,-.1)],4),{w:1.8,c:IRON}):'',area([p(-.42,0),p(.42,0),p(.86,1.75),p(-.86,1.75)],'#f3e3b0',{w:.9}),many([[p(-.16,0),p(-.32,1.75)],[p(.16,0),p(.32,1.75)],...[.45,.9,1.35].map(h=>[p(-.42-h*.25,h),p(.42+h*.25,h)])],{w:1,c:SHADE}),area(round([p(-.98,1.75),p(-.7,2.15),p(-.25,2.4),p(.25,2.4),p(.7,2.15),p(.98,1.75)],3),OCHRE,{w:.8}),areas([[p(-.5,-.16),p(.5,-.16),p(.42,.06),p(-.42,.06)]],OCHRE,{w:.7}),ring(...p(0,2.55),.16*k,{f:OCHRE,w:.6})]
}
/** A small child, standing, as the carvers of the time liked them. s=1 looks to the right. */
export function cherub([x,z],k=1,{s=1,sash=SKY,skin=MARBLE,reach=true}={}){
  const p=(a,b)=>[x+a*s*k,z+b*k],shape=(l,f,w=.8)=>area(round(l.map(([a,b])=>p(a,b)),4),f,{w})
  return [shape([[-.5,3.5],[-1.2,2.8],[-1.5,1.4],[-1.9,.2],[-1.2,.35],[-.8,1.2],[-.2,2.2],[-.2,3.2],[-.5,3.5]],sash),many([round([p(-.7,3),p(-1.1,1.8),p(-1.5,.4)],4)],{w:.5,c:'#4d7394'}),
    shape([[-.35,2.1],[-.5,1.3],[-.35,.8],[-.55,.15],[-.1,0],[-.05,.7],[.05,1.2],[.15,2]],skin),shape([[0,2.1],[.1,1.3],[.3,.8],[.2,.2],[.75,.05],[.6,.35],[.65,1],[.6,1.6],[.5,2.2]],skin),
    shape([[-.45,3.5],[-.5,2.7],[-.42,2.1],[.05,1.85],[.55,2.1],[.62,2.7],[.5,3.5],[.05,3.75],[-.45,3.5]],skin),
    shape([[-.55,2.5],[.05,2.15],[.7,2.45],[.62,1.75],[0,1.45],[-.5,1.75],[-.55,2.5]],sash),many([round([p(-.4,2.2),p(.05,1.85),p(.55,2.1)],4)],{w:.5,c:'#4d7394'}),
    reach?shape([[.3,3.55],[.75,3.9],[1.25,4.5],[1.5,4.75],[1.3,4.95],[.9,4.45],[.4,3.95],[.05,3.65]],skin):'',shape([[-.35,3.4],[-.6,2.9],[-.2,2.5],[.35,2.55],[.3,2.75],[-.1,2.8],[-.2,3.1],[-.1,3.4]],skin,.7),
    ring(...p(.1,4.25),.5*k,{f:skin,w:.8}),areas([[-.3,4.5],[-.05,4.75],[.25,4.72],[-.42,4.2],[.5,4.55]].map(([a,b])=>span(0,7,1).map(i=>[p(a,b)[0]+.2*k*Math.cos(i*.785),p(a,b)[1]+.2*k*Math.sin(i*.785)])),'#e2d8c4',{w:.45}),dots([p(.33,4.28)],{w:1.4*k,c:INK})]
}
const oval=(x,z,a,b)=>span(0,35,1).map(i=>[x+a*Math.cos(i*Math.PI/18),z+b*Math.sin(i*Math.PI/18)])
/** Royal crown with its arches over a red cap. half draws it narrow, as from the side. */
const crown=([x,z],k,w=1)=>{const p=(a,b)=>[x+a*k*w,z+b*k];return [area(round([p(-.95,.35),p(-1.05,1),p(-.5,1.55),p(0,1.6),p(.5,1.55),p(1.05,1),p(.95,.35)],3),'#a8242b',{w:.8}),[-1,0,1].map(s=>line(round([p(s*.95,.35),p(s*1.12,1.05),p(s*.55,1.6),p(0,1.62)],4),{w:2.4*k,c:GOLD})),area([p(-1,0),p(1,0),p(1,.42),p(-1,.42)],GOLD,{w:.8}),dots([-.75,-.38,0,.38,.75].map(a=>p(a,.21)),{w:1.6*k,c:'#fbf8f0'}),ring(...p(0,1.85),.2*k,{f:GOLD,w:.7})]}
/** The arms of 1801 to 1816 within the Garter. */
function arms([x,z],k){
  return [area(oval(x,z,2.02*k,2.62*k),GOLD,{w:1}),area(oval(x,z,1.86*k,2.44*k),GARTER,{w:.6}),dots(oval(x,z,1.66*k,2.2*k),{w:1.5*k,c:'#f0d58c'}),area(oval(x,z,1.46*k,1.98*k),GOLD,{w:.6}),
    clip('garter'+Math.round(x*10)+Math.round(k*100),oval(x,z,1.36*k,1.86*k),[shieldOnly([x,z],k)]),crown([x,z+2.55*k],1.02*k)]
}
/** The four quarters and the shield of Hanover in the middle. */
function shieldOnly([x,z],k){
  const p=(a,b)=>[x+a*k,z+b*k],lions=(a,b,c=GOLD)=>many([0,.42,.84].map(o=>round([p(a,b-o),p(a+.2,b-o+.14),p(a+.45,b-o),p(a+.7,b-o+.1),p(a+.85,b-o+.24)],3)),{w:1.7*k,c})
  return [area([p(-2,2),p(0,2),p(0,0),p(-2,0)],'#b5232b',{w:.5}),area([p(0,2),p(2,2),p(2,0),p(0,0)],'#dcb64c',{w:.5}),area([p(-2,0),p(0,0),p(0,-2),p(-2,-2)],'#2a4a86',{w:.5}),area([p(0,0),p(2,0),p(2,-2),p(0,-2)],'#b5232b',{w:.5}),
    lions(-1.02,1.3),lions(.16,-.52),line(round([p(.3,.55),p(.35,1.1),p(.7,1.3),p(.85,.8),p(.6,.55),p(.85,.35)],4),{w:1.9*k,c:'#a8242b'}),
    line(round([p(-1,-.5),p(-.45,-.62),p(-.4,-1.35),p(-.7,-1.3),p(-1,-.5)],4),{w:1.4*k,c:GOLD}),many([[p(-.85,-.65),p(-.72,-1.2)],[p(-.68,-.6),p(-.58,-1.25)],[p(-.52,-.64),p(-.47,-1.3)]],{w:.7*k,c:GOLD}),
    area([p(-.46,.46),p(.46,.46),p(.46,-.12),p(0,-.62),p(-.46,-.12)],'#b5232b',{w:.7}),area([p(0,.46),p(.46,.46),p(.46,0),p(0,0)],'#dcb64c',{w:.4}),line([p(-.3,-.14),p(0,-.3),p(.3,-.12)],{w:1.5*k,c:'#fbf8f0'})]
}
/** Figurehead of 1801: the arms look forward, so that from the side they are narrow. The child with the blue sash stands to starboard. */
export const figurehead=(x,z)=>[
  foliage([[x-4.4,z-3.6],[x-2.6,z-3.4],[x-.8,z-3.2],[x+.6,z-2.5]],1,GOLD),volute([x+.5,z-3.4],.75,2,1,GOLD),volute([x-3.6,z-2.9],.6,2,-1,GOLD),
  area(oval(x+.4,z,1.15,2.5),GOLD,{w:1}),area(oval(x+.55,z,.92,2.28),GARTER,{w:.6}),dots(oval(x+.55,z,.76,2.06),{w:1.4,c:'#f0d58c'}),area(oval(x+.7,z,.6,1.82),'#b5232b',{w:.6}),clip('side'+Math.round(x),oval(x+.7,z,.6,1.82),[area([[x-1,z],[x+2,z],[x+2,z-3],[x-1,z-3]],'#2a4a86',{w:.4}),many([.5,.9,1.3].map(o=>[[x+.35,z+o],[x+.7,z+o+.12],[x+1.1,z+o]]),{w:1.5,c:GOLD}),many([.55,.7,.85].map(o=>[[x+o,z-.35],[x+o,z-1.3]]),{w:.7,c:GOLD})]),
  crown([x+.45,z+2.45],.95,.85),cherub([x-2.1,z-2.6],1.02),
  line(round([[x-2.9,z-3.2],[x-1.2,z-2.9],[x+.6,z-2.9],[x+1.5,z-3.6]],5),{w:5.6,c:INK}),line(round([[x-2.9,z-3.2],[x-1.2,z-2.9],[x+.6,z-2.9],[x+1.5,z-3.6]],5),{w:4.4,c:GARTER}),dots(round([[x-2.7,z-3.15],[x-1.2,z-2.9],[x+.6,z-2.9],[x+1.3,z-3.45]],3),{w:1.6,c:'#f0d58c'})]
export const figureheadFront=(y,z)=>[foliage([[y-3.6,z-3.4],[y-1.6,z-3],[y,z-3.3]],.9),foliage([[y+3.6,z-3.4],[y+1.6,z-3],[y,z-3.3]],.9),cherub([y-3,z-2.9],1.02),cherub([y+3,z-2.9],1.02,{s:-1,sash:ROSE}),arms([y,z],1)]
/** 1765: the king in armour with a laurel wreath, below him a shield with the Union flag, behind him Britannia on her seat. */
export function group1765(x,z){
  const p=(a,b)=>[x+a,z+b],shape=(l,f,w=.9)=>area(round(l.map(q=>p(...q)),4),f,{w})
  const robe=(a,b,k,f)=>{const q=(c,e)=>[a+c*k,b+e*k];return [shape([q(-1.5,-4.4),q(-1.3,-2.4),q(-.9,-.6),q(-.8,1.2),q(-.1,1.7),q(.7,1.2),q(1,-.2),q(1.7,-1.3),q(1.9,-3),q(1.6,-4.4)],f),many([[q(-.7,-.6),q(-.9,-2.4),q(-.8,-4.2)],[q(0,.6),q(.1,-1.6),q(.3,-4.2)],[q(.7,-.4),q(1,-2),q(1.1,-4.2)]].map(l=>round(l.map(c=>p(...c)),3)),{w:.55,c:DEEP}),ring(...p(...q(.1,2.4)),.62*k,{f:'#e3b98a',w:.8}),shape([q(-.55,2.2),q(-.6,2.95),q(0,3.25),q(.55,2.9),q(.1,2.8),q(-.2,2.3)],'#6b4a2b',.6)]}
  return [area(round([p(-7,-5.4),p(-6.6,-3.6),p(-3.4,-2.6),p(.6,-3.2),p(2.6,-5.2),p(.4,-7),p(-3.6,-7.2)],3),'#c9a468',{w:1}),foliage([p(-6.4,-5.4),p(-3.6,-5.6),p(-.6,-5.8),p(1.6,-5)],1.2),
    robe(-5.2,1,.62,'#d8c79a'),robe(-3.2,-.6,.86,SKY),line([p(-2,2),p(-4.1,-4)],{w:1.8,c:DEEP}),
    shape([[-.2,-.9],[1.9,-.9],[2,-2.9],[.9,-4.1],[-.3,-2.9]],'#2a4a86'),many([[p(-.2,-.95),p(1.9,-3.1)],[p(1.9,-.95),p(-.2,-3.1)]],{w:2.6,c:'#fbf8f0'}),many([[p(.85,-.9),p(.85,-3.9)],[p(-.25,-2),p(1.95,-2)]],{w:4.4,c:'#fbf8f0'}),many([[p(.85,-.9),p(.85,-3.9)],[p(-.25,-2),p(1.95,-2)]],{w:2.6,c:'#b5232b'}),
    shape([[-.9,-.8],[-1.1,.6],[-.5,1.6],[.5,1.9],[1.5,1.6],[2.1,.6],[1.9,-.8]],'#aab4ba'),many([[p(-.8,-.2),p(1.9,-.2)],[p(-1,.4),p(2,.4)]],{w:.6,c:IRON}),line(round([p(-.6,1.3),p(.6,.1),p(1.5,1.4)],4),{w:1.6,c:GARTER}),ring(...p(.62,0),.24,{f:GOLD,w:.6}),
    ring(...p(.7,2.9),.85,{f:'#e3b98a',w:.9}),line([p(1.5,3),p(1.85,2.6),p(1.5,2.5)],{w:.9}),dots([p(1.2,3.1)],{w:1.7,c:INK}),shape([[-.2,2.3],[-.4,3.2],[.1,3.9],[.9,4],[1.4,3.5],[.7,3.4],[.2,2.9],[.1,2.2]],'#6b4a2b',.7),foliage([p(-.3,2.9),p(.2,3.7),p(1.3,3.7)],.42,'#6d8a4a'),
    cherub(p(-1.9,-7),.62,{sash:GOLD,skin:'#ead0a8',reach:false})]
}

const half=z=>lineAt([[30,17.8],[35,18],[36.4,17.6],[42.4,16.4],[49.4,14.9],[55.2,13.5],[59,12.4]],z)
/** The rows of the stern rise a little towards the middle. u runs from -1 to 1. */
const bent=(u,z)=>[u*half(z),z+.75*(1-u*u)]
const across=(z,over=0)=>span(-1,1,.1).map(u=>bent(u*(1+over),z))
/** Black paint on the frame nearest to the eye, between two heights. */
function black(x,by,low,high,f=BLACK){
  const curve=v.section(x),side=s=>span(low,high,.6).concat(high).map(z=>[by+s*halfAt(curve,z),z])
  return [area([...side(1),...side(-1).reverse()],f,{w:.8}),many(span(low+1.1,high-.4,1.1).map(z=>[[by-halfAt(curve,z),z],[by+halfAt(curve,z),z]]),{w:.4,c:'#6d655c'})]
}
/** The chequer of 1805 carried round the bow. */
export const bowBands=y=>[[21.7,29],[31.3,34.3],[38.9,41.2]].map(([a,b])=>black(v.stations.at(-1),y,a,b))
/** The bowsprit rises towards the eye behind the figurehead. */
export const spritEnd=(y,f)=>area([[y-1.7,43],[y+1.7,43],[y+1.55,58.6],[y-1.55,58.6]],f,{w:1})
/** The stern of 1805 from behind. */
export function stern(){
  const x0=v.stations[0],out=[black(x0,0,21.2,33.5),black(x0,0,lineAt(v.lines.sheer,x0)-1,v.railAt(x0))],crest=[[-13.7,55.2],[-13.2,57.4],[-11,58.2],[-8.2,59.2],[-4,60.6],[0,61]],top=[...round(crest,4),...flip(round(crest,4)).reverse()]
  out.push(lamp([-9.4,60.4],1.15,[-9,58.6]),lamp([9.4,60.4],1.15,[9,58.6]))
  out.push(area([[-17.4,31.2],[-half(36),36],[-half(42),42],[-half(49),49],...top,[half(49),49],[half(42),42],[half(36),36],[17.4,31.2],[14,30.2],[-14,30.2]],BLACK,{w:1.6}))
  out.push(area([...across(42.6),...across(36.3).reverse()],OCHRE,{w:.9}))
  ROWS.forEach(({glass:[a,b],posts},row)=>{
    const edge=row?.86:.88,count=row===2?8:9,step=2*edge/count
    if(row)out.push(area([...span(-edge-.02,edge+.021,.08).map(u=>bent(u,b+.3)),...span(-edge-.02,edge+.021,.08).reverse().map(u=>bent(u,a-.3))],OCHRE,{w:.8}))
    for(let i=0;i<=count;i++){const u=-edge+i*step,w=step*.12;out.push(area([bent(u-w,b),bent(u+w,b),bent(u+w,a),bent(u-w,a)],BLACK,{w:.5}))}
    for(let i=0;i<count;i++)out.push(pane((s,t)=>bent(-edge+(i+.17+s*.66)*step,a+t*(b-a)),3,4))
    if(posts){const [c,e]=posts,q=l=>across(l,.0);out.push(area([...q(e),...q(c).reverse()],BLACK,{w:.7}),turned((u,t)=>bent(-.9+u*1.8,c+t*(e-c)),40,OCHRE),moulding(q(e),2),moulding(q(c),2.8),moulding(q(c-.65),2.4))}
  })
  out.push(moulding(across(36.2,.02),3.6),moulding(across(33,-.02),3))
  // Quarter pieces: scrolls with a figure between them.
  for(const s of [1,-1]){
    const y=z=>s*(half(z)-.75)
    out.push(area([[s*(half(43.4)+.2),43.4],[s*(half(55)+.2),55],[s*(half(55)-1.8),55],[s*(half(43.4)-1.9),43.4]],BLACK,{w:.8}),volute([y(44.6),44.6],1,2,-s,OCHRE),foliage([[y(45.6),45.6],[y(46.6),46.6]],.8,OCHRE),cherub([y(47.1),46.9],.72,{s:-s,sash:PALE,skin:OCHRE}),volute([y(51.9),52],.85,2,s,OCHRE),foliage([[y(52.8),52.8],[y(54),54],[y(55),55.2]],.85,OCHRE),
      line([[s*(half(36.4)+.1),36.6],[s*(half(43)+.1),43],[s*(half(49)+.1),49],[s*(half(55)+.1),55]],{w:2.8,c:INK}),line([[s*(half(36.4)+.1),36.6],[s*(half(43)+.1),43],[s*(half(49)+.1),49],[s*(half(55)+.1),55]],{w:1.8,c:OCHRE}),volute([s*(half(40)-1.1),40.6],.75,2,s,DEEP),foliage([[s*(half(39)-1.1),39.7],[s*(half(37)-1.1),37.3]],.8,SHADE))
  }
  const arch=[...round([[-12.9,55.4],[-12.3,56.7],[-10.6,56.3],[-8,57],[-4,57.9],[0,58.2]],5)],whole=[...arch,...flip(arch).reverse()]
  out.push(line(whole,{w:3.4,c:INK}),line(whole,{w:2.2,c:OCHRE}),dots(whole.filter((_,i)=>i%2).map(([y,z])=>[y,z-.35]),{w:2,c:PALE}),line(top,{w:4.2,c:INK}),line(top,{w:2.8,c:OCHRE}))
  out.push(trophy([0,59.4]),lamp([0,62],1.4,[0,60.9]))
  out.push(`<text x="0" y="-341" text-anchor="middle" font-size="22" letter-spacing="9" fill="#f3ece0" font-family="Georgia,'Times New Roman',serif">VICTORY</text>`)
  out.push([5.4,-5.4].map(y=>[box(y-1.6,30.6,y+1.6,32.3,'#1d1713',{w:1.1}),area([[y-1.65,32.3],[y+1.65,32.3],[y+1.6,32.8],[y-1.6,32.8]],'#8e3327',{w:.7})]))
  return out
}
/** Flags, arms and the three feathers in the middle of the taffrail. */
function trophy([y,z]){
  const p=(a,b)=>[y+a,z+b],flag=s=>[line([p(s*.4,-.9),p(s*4.4,1)],{w:1.6,c:OCHRE}),area([p(s*1.6,-.25),p(s*3.9,.85),p(s*4.5,-.3),p(s*2.4,-1.3)],s<0?'#2a4a86':'#fbf8f0',{w:.7}),s<0?[many([[p(s*1.7,-.3),p(s*4.4,-.26)],[p(s*3.8,.75),p(s*2.45,-1.2)]],{w:1.6,c:'#fbf8f0'}),many([[p(s*2.75,.3),p(s*3.45,-.8)],[p(s*2,-.78),p(s*4.2,.28)]],{w:3.6,c:'#fbf8f0'})]:'',many([[p(s*2.75,.3),p(s*3.45,-.8)],[p(s*2,-.78),p(s*4.2,.28)]],{w:2.2,c:'#b5232b'})]
  return [flag(-1),flag(1),[-1,1].map(s=>area(round([p(0,-.6),p(s*.5,.4),p(s*1.3,.9),p(s*1.5,.3),p(s*.9,-.1),p(0,-.6)],3),'#fbf8f0',{w:.7})),area(round([p(-.1,-.6),p(-.45,.7),p(0,1.5),p(.45,.7),p(.1,-.6)],3),'#fbf8f0',{w:.7}),area([p(-.6,-.9),p(.6,-.9),p(.6,-.5),p(-.6,-.5)],GOLD,{w:.7})]
}

/** Union flag of 1801, hoisted at the point given and blowing aft. */
export function jack([x,z],l,lean=.1){
  const h=l*.6,p=(a,b)=>[x-l*a+l*.02*b,z-l*lean*a-h*b],k=l/10,all=[[p(0,0),p(1,1)],[p(1,0),p(0,1)]],cross=[[p(.5,0),p(.5,1)],[p(0,.5),p(1,.5)]],edge=[p(0,0),p(1,0),p(1,1),p(0,1)]
  return [clip('jack'+Math.round(x*10)+Math.round(z*10),edge,[area(edge,'#2a4a86',{w:0}),many(all,{w:12*k,c:'#fbf8f0'}),many(all,{w:4*k,c:'#b5232b'}),many(cross,{w:20*k,c:'#fbf8f0'}),many(cross,{w:12*k,c:'#b5232b'})]),line(edge,{w:.9,close:true})]
}
/** Flag of a vice-admiral of the white: the cross of St George. */
export function command([x,z],l){
  const h=l*.62,p=(a,b)=>[x-l*a,z-l*.06*a-h*b],edge=[p(0,0),p(1,0),p(1,1),p(0,1)]
  return [clip('command'+Math.round(x*10),edge,[area(edge,'#fbf8f0',{w:0}),many([[p(.5,0),p(.5,1)],[p(0,.5),p(1,.5)]],{w:l*1.9,c:'#b5232b'})]),line(edge,{w:.9,close:true})]
}
/** Hammocks rolled up in nets along the rail, held by iron cranes. */
export function hammocks(ranges){
  return ranges.map(([a,b])=>{
    const xs=span(a,b,1),h=x=>v.railAt(x)+.15,posts=[...span(a,b-1.4,(b-a)/Math.max(1,Math.round((b-a)/4.2))),b]
    return [area([...xs.map(x=>[x,h(x)]),[b,h(b)],[b,h(b)+1.35],...[...xs].reverse().map(x=>[x,h(x)+1.35+.12*Math.sin(x*2.1)])],'#e4d8ba',{w:.7}),many(span(a+.7,b-.4,.7).map(x=>[[x,h(x)+.1],[x,h(x)+1.3]]),{w:.5,c:'#b9aa8a'}),
      many([...span(a,b-1.9,.95).map(x=>[[x,h(x)],[x+1.9,h(x+1.9)+1.9]]),...span(a+1.9,b,.95).map(x=>[[x,h(x)],[x-1.9,h(x-1.9)+1.9]])],{w:.35,c:'#5c5142'}),line([...xs,b].map(x=>[x,h(x)+1.9]),{w:1,c:'#4a4036'}),many(posts.map(x=>[[x,h(x)-.3],[x,h(x)+2.1]]),{w:1.7,c:IRON})]
  })
}
/** Rudder with its lower part under copper or white stuff. */
export function rudder(o,{shape,irons,wide},water){
  const at=z=>{const [a,b]=v.post;return a[0]+(b[0]-a[0])*Math.min(1,z/b[1])},copper=!o.alt,edge=[...shape],aft=shape.slice(3).map(([x,z])=>[z,x])
  return [area(edge,o.alt?'#c9a468':BLACK),clip('rudder'+(o.alt?1:0),edge,[box(-20,-4,8,water,copper?'#b9764a':'#efe7d3',{w:0}),copper?[many(span(-3,water,1.15).map(z=>[[-20,z],[8,z]]),{w:.5,c:'#7a4526'}),many(span(-3,water-1,1.15).flatMap((z,r)=>span(-19+(r%2)*2,6,4).map(x=>[[x,z],[x,z+1.15]])),{w:.45,c:'#7a4526'})]:many([[[-4.6,-3],[-3.4,33]]],{w:.6,c:'#7d5c33'})]),line(edge,{w:1,close:true}),
    irons.map(z=>{const x=at(z),back=lineAt(aft,z)+.5;return [areas([[[back,z-.2],[x+wide*.7,z-.2],[x+wide*.7,z+.2],[back,z+.2]]],copper&&z<water?'#8f5531':IRON,{w:.5}),dots(span(back+.5,x+wide*.6,.95).map(q=>[q,z]),{w:1.3,c:'#d8d4c8'}),areas([[[x-.24,z-.65],[x+.24,z-.65],[x+.24,z+.4],[x-.24,z+.4]]],copper&&z<water?'#8f5531':IRON,{w:.5})]})]
}
/** Beam for the anchor in the colours of 1805: ochre with a blue panel and a star at the end. */
export const cathead=(x,z)=>[area([[x-4.6,z-4.2],[x-.8,z+1],[x+1.8,z+1.6],[x+2.4,z-.6],[x-.6,z-2.2],[x-2.8,z-5.6]],OCHRE,{w:1}),area([[x-3.2,z-3.6],[x-.6,z-.1],[x+.5,z+.2],[x+.7,z-.4],[x-.7,z-1.4],[x-2.5,z-4.3]],GARTER,{w:.6}),line([[x+.9,z+1.35],[x+1.4,z-1]],{w:.9}),dots([[x+1.75,z+.4]],{w:4,c:GOLD}),many([[[x+.2,z-1.9],[x-.4,z-4.6]],[[x+.6,z-1.7],[x,z-4.6]]],{w:.8,c:'#4a4036'})]
/** Bulkhead behind the head, between the catheads. */
export const beakhead=y=>[area([[y-13.4,41.4],[y+13.4,41.4],[y+13,48.6],[y-13,48.6]],BLACK,{w:1}),[-1,1].flatMap(s=>[4.6,8.4].map(a=>[box(y+s*a-1.5,42,y+s*a+1.5,47,OCHRE,{w:.8}),box(y+s*a-1.1,42.5,y+s*a+1.1,46.4,GARTER,{w:.6})])),moulding([[y-13.2,48.4],[y+13.2,48.4]],2.6),moulding([[y-13.5,41.5],[y+13.5,41.5]],2.4)]
/** Royal arms as borne from 1714 to 1801, without the later shield in the middle. */
export function oldArms([x,z],k){
  const p=(a,b)=>[x+a*k,z+b*k]
  return [area(oval(x,z,1.7*k,2.2*k),GOLD,{w:1}),clip('old'+Math.round(k*100),oval(x,z,1.45*k,1.95*k),[area([p(-2,2),p(0,2),p(0,0),p(-2,0)],'#b5232b',{w:.5}),area([p(0,2),p(2,2),p(2,0),p(0,0)],'#2a4a86',{w:.5}),area([p(-2,0),p(0,0),p(0,-2),p(-2,-2)],'#2a4a86',{w:.5}),area([p(0,0),p(2,0),p(2,-2),p(0,-2)],'#b5232b',{w:.5}),many([.5,.9,1.3].map(o=>[p(-1.1,o),p(-.7,o+.14),p(-.25,o)]),{w:1.5*k,c:GOLD}),dots([p(.4,1.2),p(.9,1.2),p(.65,.6)],{w:3.4*k,c:GOLD}),many([.5,.7,.9].map(a=>[p(-a,-.35),p(-a,-1.2)]),{w:.8*k,c:GOLD}),many([-.5,-.95].map(b=>[p(.3,b),p(.7,b+.14),p(1.1,b)]),{w:1.5*k,c:GOLD})]),crown([x,z+2.1*k],.85*k)]
}
