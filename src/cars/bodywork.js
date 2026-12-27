import {landKit} from '../land/kit.js'
import {coach,hole,shell,span} from './shell.js'
import {black,chrome,dark,glass,well} from './parts.js'

/**
 * The painted body of a car from its lines (src/cars/shell.js) with arches over the wheels and a cabin with panes. Gives the tools to fit it out.
 * body: lines, creases, arches [{x, y, r, high}], holes, below (the highest line that is still the side), open {from, to, z}: where the skin is left out
 * under the cabin or round the seats, z the breadth of the opening as a number or a function of the place along the car.
 * cabin: lines, creases, panes {name: [hole, {middle, trim, look, off}]}, roof: another paint above line roofFrom.
 */
export function bodywork({paint,body,cabin,cols=[60,24,24],deepWell=.3,glassLook=glass}){
  const kit=landKit(),draw=coach(kit),{at,pad,ball}=kit,s=shell(body.lines,body),c=cabin&&shell(cabin.lines,cabin),below=body.below??3
  const over=draw.arches(s,body.arches||[],body.base,below),holes=[...body.holes||[]]
  if(body.open){
    const {from,to,z,lo=below}=body.open,wide=typeof z==='function'?z:()=>z
    holes.push(hole([from,to],[t=>s.find(t,wide(t),2,lo,s.last),()=>s.last]))
  }
  const [a,b]=body.ends||[body.lines[1][2][0],body.lines[1].at(-3)[0]],along=[...span(s.t0,a,cols[1]),...span(a,b,cols[0]),...span(b,s.t1,cols[2]),...over.cols,...body.cols||[]]
  const layers=body.layers||[{look:paint}]
  for(const {look,from,to} of layers)draw.skin(s,{cols:along,from:t=>Math.max(over.from(t),from?from(t):0),to:t=>Math.max(over.from(t),to?to(t):s.last),holes,look,dense:body.dense||8})
  for(const arch of over.list){
    const e=over.edge(arch);if(arch.lip!==0)draw.trim(s,e,arch.lip||.007,arch.look||paint,{n:6})
    for(const k of [1,-1])well(draw,e.map(([t,v])=>{const p=s.at(t,v);return [p[0],p[1],p[2]*k]}),deepWell)
    // What stands between the wells, so that nobody looks through the car
    const top=arch.high||arch.r;kit.box([arch.x,arch.y+top*.42,0],[arch.r*1.8,top*.9,2*(s.at(...e[20])[2]-deepWell)+.03],dark)
  }
  const panes={}
  if(c){
    for(const [name,[h]] of Object.entries(cabin.panes))panes[name]=h
    const list=Object.values(panes),sheets=cabin.layers||[{look:paint}]
    for(const {look,from=0,to=c.last} of sheets)draw.skin(c,{cols:span(c.t0,c.t1,cabin.cols||90),from:()=>from,to:()=>to,holes:list,look,dense:cabin.dense||7})
    for(const [h,{middle,trim=chrome,look=glassLook,r=.007}={}] of Object.values(cabin.panes)){
      draw.pane(c,h,look)
      if(trim)draw.frame(c,h,r,trim,{middle,off:.002,flat:.6})
    }
  }
  const both=f=>{for(const z of [1,-1])f(z)}
  /** Draws on the side of the body at x and height y, on both sides: x runs along the car, y outwards. */
  const fit=(x,y,f,{lo=0,hi=below,on=s,axis=1,out=0}={})=>{
    const v=on.find(x,y,axis,lo,hi),p=on.at(x,v),n=on.normal(x,v),q=on.at(x+.01,v),d=q.map((w,i)=>w-p[i])
    both(z=>kit.frame([p[0]+n[0]*out,p[1]+n[1]*out,(p[2]+n[2]*out)*z],[d[0],d[1],d[2]*z],[n[0],n[1],n[2]*z],()=>f(z)))
  }
  /** A joint of doors and lids along [x, y] on the side. */
  const seam=(points,r=.003,look=black,more={})=>draw.trim(s,draw.side(s,points,{below:more.below||s.last,smooth:more.smooth}),r,look,{n:4,off:-.001,...more})
  const handle=(x,y,long=.14,look=chrome)=>fit(x,y,()=>{pad([0,.02,0],[long,.013,.018],look,[],.006);for(const k of [-1,1])ball([k*long*.4,.008,0],[.014,.014,.011],look)})
  /** A wing that stands on the body: lines from its lip over the crown to the body, from the rear to the front. */
  const wing=(rows,{look=paint,lip=.008,creases}={})=>{const w=shell(rows.map(l=>l.map((p,i)=>[...p,i])),{creases}),end=rows[0].length-1;draw.skin(w,{cols:span(0,end,56),look,dense:7});draw.trim(w,span(0,end,48).map(t=>[t,0]),lip,look,{n:6});return w}
  return {kit,draw,s,c,panes,wing,both,fit,seam,handle,over,black,dark}
}
export {hole,span}
const numbers=text=>text.trim().split('\n').map(l=>l.trim().split(/\s+/).map(p=>p.split(',').map(Number)))
/** Lines of a body written as text, one in a row, places as x,y,z or x,y,z,t. rear and front are the t of the first and last places of each line that runs round the ends. */
export const table=(text,rear,front)=>numbers(text).map(l=>l.some(p=>p[2])?l.map((p,i)=>p.length>3?p:i<rear.length?[...p,rear[i]]:i>=l.length-front.length?[...p,front[i-l.length+front.length]]:p):l)
/** Rings of a cabin written as text, the lowest first: eight places from the middle of the rear window to the middle of the windscreen, then the middle line of the roof. */
export const rings=text=>numbers(text).map(l=>l.map((p,i)=>p.length>3?p:[...p,[0,.7,1.2,2,3,4,4.4,5][i]]))
