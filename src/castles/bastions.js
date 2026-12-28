import {area,ASHLAR,CLOTH,cutWall,IRON,PAVING,PLAIN,PLASTER,WOOD} from './kit.js'
import {face} from './facade.js'
import {fort,moved} from './fort.js'

// The fortresses of the Caribbean: sloping bastions with breastworks several metres thick, cut by gun openings that widen outwards,
// casemates behind arches, and sentry boxes. A ring runs against the clock on the map, so `face` of two following points looks out.
export const ccw=ring=>area(ring)<0?ring:[...ring].reverse()
/** A piece of a closed ring from the point i to the point j, both counted along the ring. */
export const part=(ring,i,j)=>Array.from({length:(j-i+ring.length)%ring.length+1},(_,k)=>ring[(i+k)%ring.length])
/** Corners cut twice, so that a bent path becomes round; its two ends stay. */
export const curved=path=>[0,1].reduce(p=>[p[0],...p.slice(1).flatMap(([x,z],i)=>[[.75,.25],[.25,.75]].map(([a,b])=>[p[i][0]*a+x*b,p[i][1]*a+z*b])),p.at(-1)],path)
const noise=(()=>{const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},e=t=>t*t*(3-2*t);return (x,y)=>{const a=Math.floor(x),b=Math.floor(y),s=e(x-a),t=e(y-b);return (h(a,b)*(1-s)+h(a+1,b)*s)*(1-t)+(h(a,b+1)*(1-s)+h(a+1,b+1)*s)*t}})()
const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')

/** old: how weathered the walls are, 0 to 1. The rain leaves dark streaks below the ledge, and the old plaster stands in pale patches. */
export function bastions(k,ground,{stone='#bfae8c',trim='#cbbd9d',deck='#b7a78c',lime='#e3d3aa',door='#5d4a38',dark='#5b564c',pale='#e2d6bd',old=.7,made=ASHLAR}={}){
  const f=fort(k,ground),{mason:m,hole}=f,{block,loose,arch}=m,u=k.using,q=([x,z],y)=>[x,y,z]
  const lift=v=>typeof v==='function'?v:()=>v
  const shades=Array.from({length:25},(_,i)=>i<16?blend(dark,stone,i/16):blend(stone,pale,(i-16)/8))
  /** The colour of a wall `u` metres along it and `below` metres under its edge. */
  const stain=(u,y,below)=>{const s=noise(u*.7,y*.09)*.5+noise(u*.93+40,y*.75)*.3+noise(u*.13+9,y*.15)*.2+Math.max(-.16,Math.min(.1,(below-1.2)*.05));return shades[Math.max(0,Math.min(24,Math.round(11+(s-.5)*old*44)))]}
  /**
   * The sloping skin of a wall with its rounded ledge at the level of the walk. foot, top and lean: numbers or functions of a point; lean: metres
   * that the foot stands out per metre of height. Flat bends are drawn round.
   */
  function skin(path,foot,top,{closed=false,lean=.12,ledge=true,ink=stone,edge=trim,kind=made,cell=1.1}={}){
    const n=path.length,F=lift(foot),T=lift(top),E=lift(lean),y1=path.map(p=>T(...p)),y0=path.map((p,i)=>Math.min(y1[i]-.1,F(...p))),low=moved(path,i=>(y1[i]-y0[i])*E(...path[i]),closed)
    const sides=path.map((p,i)=>i<n-1||closed?face(p,path[(i+1)%n]).n:null),joint=i=>{const a=closed||i?sides[(i+n-1)%n]:null,b=sides[i]||a,c=a||b,d=c[0]*b[0]+c[1]*b[1];return d>.8?[c[0]+b[0],c[1]+b[1]]:null}
    let run=0
    for(let i=0;i<(closed?n:n-1);i++){
      const j=(i+1)%n,g=face(path[i],path[j]);if(g.long<.05)continue
      const nu=Math.max(1,Math.round(g.long/cell)),nv=Math.max(1,Math.round(Math.max(y1[i]-y0[i],y1[j]-y0[j])/cell)),mix=(a,b,t)=>a+(b-a)*t,ji=joint(i)||sides[i],jj=joint(j)||sides[i]
      const spot=(s,t)=>{const a=[0,1].map(e=>mix(mix(low[i][e],low[j][e],s),mix(path[i][e],path[j][e],s),t));return [a[0],mix(mix(y0[i],y0[j],s),mix(y1[i],y1[j],s),t),a[1]]}
      const turned=s=>{const x=mix(ji[0]/Math.hypot(...ji),jj[0]/Math.hypot(...jj),s),z=mix(ji[1]/Math.hypot(...ji),jj[1]/Math.hypot(...jj),s),y=E(...path[i]),l=Math.hypot(x,y,z);return [x/l,y/l,z/l]},start=run
      u({ink,kind},()=>{for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){const c=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([v,w])=>[v/nu,w/nv]),p=c.map(v=>spot(...v));k.quad(...p,p.map((v,e)=>{const w=start+c[e][0]*g.long;return [w,v[1],stain(w,v[1],mix(y1[i],y1[j],c[e][0])-v[1])]}),c.map(v=>turned(v[0])))}})
      run+=g.long
      if(ledge)loose(edge,PLAIN,()=>{const r=.2,s=Array.from({length:5},(_,a)=>[Math.sin(a*Math.PI/4)*r+.02,-.1-Math.cos(a*Math.PI/4)*r]),p=(v,[o,y])=>{const [x,z]=g.at(v,o);return [x,mix(y1[i],y1[j],v/g.long)+y,z]};for(let a=0;a<4;a++)k.quad(p(0,s[a]),p(g.long,s[a]),p(g.long,s[a+1]),p(0,s[a+1]))})
    }
  }
  /**
   * A thick breastwork along a path. y: level of the walk, thick and high in metres, fall: how much lower its outer edge lies.
   * every: metres between two gun openings, 0 for none, or a list for each side: metres, 0, or places along it.
   */
  function breast(path,y,{thick=4,high=1.7,fall=.35,every=0,closed=false,throat=.75,mouth=1.9,sill=.55,ink=stone,top=deck,kind=made}={}){
    const n=path.length,Y=lift(y),inner=moved(path,-thick,closed)
    for(let i=0;i<(closed?n:n-1);i++){
      const j=(i+1)%n,f=face(path[i],path[j]),L=f.long;if(L<.1)continue
      const along=p=>(p[0]-f.at(0)[0])*(f.at(L)[0]-f.at(0)[0])/L+(p[1]-f.at(0)[1])*(f.at(L)[1]-f.at(0)[1])/L,a=along(inner[i]),b=along(inner[j]),e=Array.isArray(every)?every[i]??0:every,h=v=>Y(...path[i])+(Y(...path[j])-Y(...path[i]))*v/L
      const from=Math.max(0,a),till=Math.min(L,b),c=Array.isArray(e)?e:e?Array.from({length:Math.max(0,Math.floor((till-from-2)/e))},(_,s,t)=>(from+till)/2+(s-(Math.floor((till-from-2)/e)-1)/2)*e):[]
      const outer=[0,...c.flatMap(v=>[v-mouth/2,v+mouth/2]),L],back=[a,...c.flatMap(v=>[v-throat/2,v+throat/2]),b]
      const lump=(o0,o1,i0,i1,up,drop)=>{
        const A=f.at(o0),B=f.at(o1),C=f.at(i1,-thick),D=f.at(i0,-thick),ya=h(o0),yb=h(o1)
        u({ink,kind},()=>{k.quad(q(A,ya),q(B,yb),q(B,yb+up-drop),q(A,ya+up-drop),[[o0,0],[o1,0],[o1,up],[o0,up]].map(([v,w])=>[v,w,stain(v+i*37,w*4,2)]));k.quad(q(B,yb),q(C,yb),q(C,yb+up),q(B,yb+up-drop));k.quad(q(C,yb),q(D,ya),q(D,ya+up),q(C,yb+up));k.quad(q(D,ya),q(A,ya),q(A,ya+up-drop),q(D,ya+up))})
        u({ink:top,kind:PAVING},()=>k.quad(q(A,ya+up-drop),q(B,yb+up-drop),q(C,yb+up),q(D,ya+up)))
      }
      for(let s=0;s<outer.length;s+=2)lump(outer[s],outer[s+1],back[s],back[s+1],high,fall)
      for(let s=1;s<outer.length-1;s+=2)lump(outer[s],outer[s+1],back[s],back[s+1],sill,.25)
    }
  }
  /** A platform: its skin, the level top, and courts let into it: [ring, floor, openings in their walls]. */
  function platform(ring,foot,y,{courts=[],lean=.12,ledge=true,top=deck,ink=stone,wall=lime,bed='#c4a58d'}={}){
    const r=ccw(ring);skin(r,foot,y,{closed:true,lean,ledge,ink})
    k.using({ink:top,kind:PAVING},()=>k.lid(r,y,courts.map(c=>area(c[0])>0?[...c[0]].reverse():c[0])))
    for(const [c,floor,open=[],own=wall] of courts)court(c,floor,y,open,own,bed)
  }
  /** The walls and the floor of a court, with openings seen from inside: [place, height, kind, wide, high, deep, back]. */
  function court(ring,floor,y,open=[],ink=lime,bed='#c4a58d'){
    const r=ccw(ring).slice().reverse()
    u({ink,kind:PLASTER},()=>{for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],g=face(a,b);if(g.long<.05)continue
      const mine=open.flatMap(([p,h,...o])=>{const l=g.long,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,v=(p[0]-a[0])*ux+(p[1]-a[1])*uz,d=Math.abs((p[0]-a[0])*uz-(p[1]-a[1])*ux);return d<.5&&v>o[1]/2&&v<l-o[1]/2?[[v,floor+h,...o]]:[]})
      wallWith(g,floor,y,mine)}})
    u({ink:bed,kind:PAVING},()=>k.lid(r,floor))
  }
  /** An upright wall over a face from y0 to y1 with real openings [along, height, kind, wide, high, deep, back]. */
  function wallWith(g,y0,y1,open=[]){
    const strip=(a,b)=>k.quad(q(g.at(a),y0),q(g.at(b),y0),q(g.at(b),y1),q(g.at(a),y1),[[a,y0],[b,y0],[b,y1],[a,y1]])
    if(!open.length)return strip(0,g.long)
    cutWall(k,[[0,y0],[g.long,y0],[g.long,y1],[0,y1]],open,(a,y)=>q(g.at(a),y),[-g.n[0],-g.n[1]])
  }
  /** Rows of openings on the side of a court nearest to a place: count, metres between them. */
  const row=(a,b,n,...o)=>Array.from({length:n},(_,i)=>[[a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n],...o])
  /** Arched gun ports in a sloping wall, dark, with a white rim. */
  const ports=(a,b,y,list,{w=1.5,h=1.7,lean=.12,top=y,rim=lime}={})=>{const g=face(a,b);for(const v of list)hole(g,v,y,w,h,{round:true,o:(top-y)*lean+.12,frame:rim})}
  /** A flag on a pole. stripes: colours of its bands from above. */
  function flag(x,z,y,h,draw){loose('#e6e3da',PLAIN,()=>k.cone(x,z,.12,.06,y,y+h,7));draw?.((ink,u0,u1,v0,v1,o=0)=>loose(ink,CLOTH,()=>{const p=(a,b,s)=>[x+.1+a,y+h-.1-b-a*.06,z+Math.sin(a*1.9)*.14+s];for(const s of [1,-1])for(let i=0;i<5;i++){const a=u0+(u1-u0)*i/5,b=u0+(u1-u0)*(i+1)/5,c=[p(a,v1,s*(.012+o)),p(b,v1,s*(.012+o)),p(b,v0,s*(.012+o)),p(a,v0,s*(.012+o))];k.quad(...s>0?c:c.reverse())}}))}
  /** A body with upright sides and a top that may slope: top is a function of x and z. */
  function tilted(ring,y0,top,{ink=stone,kind=ASHLAR,lid=[deck,PAVING]}={}){
    const r=ccw(ring),T=lift(top);u({ink,kind},()=>{for(const [i,p] of r.entries()){const o=r[(i+1)%r.length];k.quad(q(p,y0),q(o,y0),q(o,T(...o)),q(p,T(...p)))}});u({ink:lid[0],kind:lid[1]},()=>k.lid(r,T))
  }
  /** A wall that holds the higher ground on its inner side: its outer side is drawn, its top lies `above` metres over the ground behind it. */
  function retain(path,{above=.25,thick=2.8,lean=.06,deep=2,lid=[deck,PAVING]}={}){
    const back=moved(path,-thick),far=moved(path,-thick-1.6),out=moved(path,2.6),top=far.map(p=>ground(...p)+above),at=new Map(path.map((p,i)=>[p.join(),i])),low=p=>ground(...out[at.get(p.join())])
    skin(path,(x,z)=>Math.min(low([x,z]),top[at.get([x,z].join())]-.5)-deep,(x,z)=>top[at.get([x,z].join())],{lean,ledge:false})
    for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],c=back[i+1],d=back[i];u({ink:lid[0],kind:lid[1]},()=>k.quad(q(a,top[i]),q(b,top[i+1]),q(c,top[i+1]),q(d,top[i])));u({ink:stone,kind:ASHLAR},()=>k.quad(q(c,top[i+1]-1.5-above),q(d,top[i]-1.5-above),q(d,top[i]),q(c,top[i+1])))}
  }
  /** A flat shape on a face, points [along, height] against the clock, made solid between two distances from the face. */
  function prism(g,points,d0,d1){const p=([a,y],d)=>q(g.at(a,d),y);k.polygon(points.map(v=>p(v,d1)));k.polygon([...points].reverse().map(v=>p(v,d0)));points.forEach((v,i)=>{const w=points[(i+1)%points.length];k.quad(p(v,d0),p(w,d0),p(w,d1),p(v,d1))})}
  /** A bridge on arches from a to b, w metres wide, its way at the level y, with low walls. arches: [metres along, sill, wide, high]. */
  function bridge(a,b,y0,y,w,arches,{ink=stone,wall=.9,way=deck}={}){
    const g=face(a,b),L=g.long,s=[face(g.at(0,w/2),g.at(L,w/2)),face(g.at(L,-w/2),g.at(0,-w/2))]
    u({ink,kind:ASHLAR},()=>{s.forEach((h,i)=>wallWith(h,y0,y+wall,arches.map(([v,e,wide,high])=>[i?L-v:v,e,'round',wide,high,w/2,'open'])));for(const i of [0,1]){const h=s[i];k.quad(q(h.at(L,-.45),y),q(h.at(0,-.45),y),q(h.at(0,-.45),y+wall),q(h.at(L,-.45),y+wall));k.quad(q(h.at(0),y+wall),q(h.at(L),y+wall),q(h.at(L,-.45),y+wall),q(h.at(0,-.45),y+wall))}})
    u({ink:way,kind:PAVING},()=>k.lid([g.at(0,w/2),g.at(L,w/2),g.at(L,-w/2),g.at(0,-w/2)],y))
  }
  /** Round shot in a heap. */
  const shot=(x,z,y=ground(x,z))=>loose('#2f3030',IRON,()=>{for(const [a,b,h] of [[-.2,-.2,0],[.2,-.2,0],[-.2,.2,0],[.2,.2,0],[0,0,.28]]){k.cone(x+a,z+b,.1,.19,y+h,y+h+.12,8);k.cone(x+a,z+b,.19,.08,y+h+.12,y+h+.32,8)}})
  /** A gun on a carriage of wood behind its opening. */
  function gun(x,z,y,bearing,{long=2.8,iron='#2e2f2f',wood='#6b523a'}={}){
    const a=bearing/57.2958,p=(d,s,h)=>[x+Math.sin(a)*d+Math.cos(a)*s,y+h,z-Math.cos(a)*d+Math.sin(a)*s]
    loose(iron,IRON,()=>{k.beam(p(-long*.42,0,.92),p(long*.1,0,.95),.46,.46);k.beam(p(long*.1,0,.95),p(long*.55,0,.98),.33,.33);k.beam(p(long*.51,0,.98),p(long*.59,0,.98),.42,.42);k.beam(p(-long*.52,0,.92),p(-long*.42,0,.92),.18,.18)})
    loose(wood,WOOD,()=>{for(const s of [-.36,.36]){k.beam(p(-1.1,s,.42),p(.7,s,.55),.14,.5);for(const d of [-.8,.45])k.beam(p(d,s*1.2-.06,.2),p(d,s*1.2+.06,.2),.42,.42)}})
  }
  /** A door or an arch on a face, with a rim. */
  const doorIn=(g,v,y,w,h,{round=true,ink=door,rim=trim,o=.03}={})=>hole(g,v,y,w,h,{round,ink,frame:rim,o})
  return {...f,m,block,loose,arch,stain,tilted,prism,bridge,retain,skin,breast,platform,court,wallWith,row,ports,flag,shot,gun,doorIn}
}
