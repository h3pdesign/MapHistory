import {area,line,many,part,ring,span,INK} from '../../resolution/pen.js'
import {BOOT,DIM,GLASS,GUN,PALE,bar,boat,lamp,portLight} from './parts.js'
import {gunSide} from './fit.js'

/** The part of an outline between two places. */
const band=(points,from,to)=>[[from,1],[to,-1]].reduce((list,[x,s])=>list.flatMap((p,i)=>{
  const q=list[(i+1)%list.length],a=s*(p[0]-x)>=0,b=s*(q[0]-x)>=0,cut=[x,p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]||1)]
  return [...a?[p]:[],...a!==b?[cut]:[]]}),points)

/**
 * The pen for side views that follow the outlines of a yard plan. A ship gives profile: kit => [...] and draws all above her deck from far to near.
 * Places are pixels of the plan as it was read, x to the right and y down: at.x is the place aboard at pixel 0, at.k the pixels in a metre,
 * at.base the row of the keel at pixel 0 and at.skew how far that row falls per pixel, because the sheets lie a little askew.
 * On a stretched sheet x may be a function from pixels to places and up the pixels in a metre of height, or a function (x, pixels above the base) => metres above the keel.
 * Outlines are flat lists x, y, x, y ...; four numbers are the corners of a box.
 */
export function tracer({x:x0,k,base,skew=0,up=k},{paint,ship}){
  const q=(x,y)=>[typeof x0==='function'?x0(x):x0+x/k,typeof up==='function'?up(x,base+skew*x-y):(base+skew*x-y)/up]
  const pairs=l=>l.length===4?[[l[0],l[1]],[l[2],l[1]],[l[2],l[3]],[l[0],l[3]]]:span(0,l.length/2-1,1).map(i=>[l[2*i],l[2*i+1]])
  const path=l=>pairs(l).map(p=>q(...p)),open=l=>span(0,l.length/2-1,1).map(i=>q(l[2*i],l[2*i+1]))
  /** A wall. dark: how much it lies in shadow, round: shaded like a tube. */
  const wall=(id,l,{f=paint.house,w=.55,dark=0,round}={})=>{
    const p=path(l),xs=p.map(a=>a[0]),a=Math.min(...xs),b=Math.max(...xs),strip=(u,v,c,o)=>area(band(p,a+(b-a)*u,a+(b-a)*v),c,{w:0,o})
    return part(id,area(p,f,{w}),dark?area(p,'#0d1a24',{w:0,o:dark}):'',round?[strip(0,.1,'#0d1a24',.2),strip(.1,.24,'#0d1a24',.09),strip(.62,.82,'#fff',.2),strip(.92,1,'#0d1a24',.1)]:'')
  }
  const lines=(id,lists,o={})=>part(id,many(lists.map(open),{w:.28,c:DIM,...o}))
  // Adjacent strips of the traced elevation can repeat their end opening. Keep the
  // first centre in ship coordinates, even if the second scan has a different skew.
  const seen=new Map()
  const ports=(id,y,xs,r=.19)=>{
    const earlier=seen.get(id)||[],row=[]
    for(const x of xs){
      const [a,z]=q(x,y)
      if(earlier.some(([u,v,r0])=>Math.abs(u-a)<r+r0&&Math.hypot(u-a,v-z)<r+r0)||row.some(([u,v])=>a===u&&z===v))continue
      row.push([a,z,r])
    }
    earlier.push(...row)
    seen.set(id,earlier)
    // Keep distinct, tightly spaced centres within one row, reducing only a rim that would overlap.
    return part(id,row.map(([a,z],i)=>{
      const gap=Math.min(...row.map(([u,v],j)=>i===j?Infinity:Math.hypot(a-u,z-v)))
      return portLight(a,z,Math.min(r,gap/2))
    }))
  }
  /** Doors by the middle of their sill. */
  const doors=(id,list,wide=.75,high=1.75)=>part(id,list.map(([x,y])=>{const [a,z]=q(x,y),h=wide/2;return area([[a-h,z+.2],[a-h+.15,z],[a+h-.15,z],[a+h,z+.2],[a+h,z+high-.2],[a+h-.15,z+high],[a-h+.15,z+high],[a-h,z+high-.2]],PALE,{w:.32})}))
  /** Windows between two places, all in one row. */
  const windows=(id,x,x2,y,y2,n)=>part(id,span(0,n-1,1).map(i=>{const s=(x2-x)/n;return area(path([x+s*(i+.12),y,x+s*(i+.88),y2]),GLASS,{w:.2})}))
  /** A guard rail that stands on a line. */
  const rail=(id,l,high=1.05,step=1.6)=>{const p=open(l),post=p.slice(1).flatMap(([x,z],i)=>{const [a,b]=p[i],n=Math.max(1,Math.round(Math.hypot(x-a,z-b)/step));return span(0,n,1).map(j=>[a+(x-a)*j/n,b+(z-b)*j/n])});return part(id,many([p.map(([x,z])=>[x,z+high]),p.map(([x,z])=>[x,z+high/2]),...post.map(([x,z])=>[[x,z],[x,z+high]])],{w:.22,c:DIM}))}
  const rod=(id,l,t=.2,f=DIM)=>part(id,open(l).slice(1).map((b,i)=>bar(open(l)[i],b,t,f,{w:.3})))
  const ladder=(id,x,y,x2,y2)=>{const [a,b]=[q(x,y),q(x2,y2)],n=Math.max(2,Math.round(Math.abs(b[1]-a[1])/.3)),tilt=Math.abs(b[0]-a[0])>.5,s=tilt?.12:.2;return part(id,many([[[a[0]-s,a[1]],[b[0]-s,b[1]]],[[a[0]+s,a[1]],[b[0]+s,b[1]]],...span(1,n-1,1).map(i=>{const m=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];return [[m[0]-s,m[1]],[m[0]+s,m[1]]]}),...tilt?[[[a[0],a[1]+.95],[b[0],b[1]+.95]]]:[]],{w:.25,c:INK}))}
  /** A lattice of two booms with struts between them. */
  const lattice=(id,l,l2,n,t=.18)=>{const [a,b]=open(l),[c,d]=open(l2),m=(u,v,i)=>[u[0]+(v[0]-u[0])*i/n,u[1]+(v[1]-u[1])*i/n];return part(id,many(span(0,n-1,1).flatMap(i=>[[m(a,b,i),m(c,d,i+1)],[m(c,d,i),m(a,b,i+1)]]),{w:.35,c:DIM}),bar(a,b,t,DIM,{w:.3}),bar(c,d,t,DIM,{w:.3}))}
  /** A gun of the ship by its kind. s: 1 looks to the bow. */
  const gun=(id,type,x,y,s=1)=>part(id,gunSide(...q(x,y),s,ship.gunTypes[type],ship.turrets?.[type]))
  const ball=(id,x,y,r,o={})=>part(id,ring(...q(x,y),r,{f:PALE,w:.6,...o}))
  /** A searchlight that looks at us, by the middle of its glass. */
  const light=(x,y)=>{const [a,z]=q(x,y);return part('searchlights',lamp(a,z-1.2))}
  /** Outlines in metres [ahead, up, ahead, up ...] from a foot on the plan, turned to where the thing looks. */
  const from=(x,y,s=1)=>{const [a,z]=q(x,y);return l=>span(0,l.length/2-1,1).map(i=>[a+s*l[2*i],z+l[2*i+1]])}
  const shape=(id,l,f=PALE,o={})=>part(id,area(path(l),f,{w:.4,...o}))
  return {q,from,kit:{paint,ship},wall,lines,ports,doors,windows,rail,rod,ladder,lattice,gun,ball,light,shape,boat:(x,y,l)=>part('boats',boat(...q(x,y),l)),dark:BOOT,steel:GUN,pale:PALE,dim:DIM,glass:GLASS,line,path:open}
}
