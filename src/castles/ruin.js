import {ShapeUtils,Vector2} from 'three'
import {area,outline,DARK,GLASS,PAVING,PLAIN,ROCK,RUBBLE,TURF,WOOD} from './kit.js'

// Walls of ruins: their tops are broken and rise and fall, and the sky shows through their windows. Every body is closed.
const flat=r=>r.map(p=>new Vector2(...p))
/** A steady random number from -1 to 1 for a place on the map. */
export const chance=(x,z,s=0)=>{const v=Math.sin(x*12.9898+z*78.233+s*37.719)*43758.5453;return (v-Math.floor(v))*2-1}
/** Heights known at some places, [[x, z, y]]: between them the height follows the nearest ones. */
export const between=(known,power=3)=>{
  if(typeof known==='function')return known
  if(typeof known==='number')return ()=>known
  return (x,z)=>{let sum=0,all=0;for(const [a,b,y] of known){const w=1/(Math.hypot(x-a,z-b)+.05)**power;sum+=w*y;all+=w}return sum/all}
}
/** The nearest place on a line: distance, number of its piece and how far along that. */
export function nearest(line,x,z,closed=false){
  let d=Infinity,at=0,t=0
  for(let i=0;i<line.length-(closed?0:1);i++){
    const [ax,az]=line[i],[bx,bz]=line[(i+1)%line.length],ex=bx-ax,ez=bz-az,k=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1))),q=Math.hypot(ax+ex*k-x,az+ez*k-z)
    if(q<d){d=q;at=i;t=k}
  }
  return {d,at,t}
}

/** Sandstone as it stands around the Zittau mountains: rounded blocks on each other with deep level joints. */
export const tors=k=>(x,z,a,b,turn,y0,y1)=>{
  const n=10,t=turn/57.3,c=Math.cos(t),s=Math.sin(t),out=[],h=y1-y0,m=Math.max(5,Math.round(h/2)),joint=4+chance(x,z)*.8
  for(let j=0;j<=m;j++){
    const y=h*j/m,top=Math.min(1,(h-y)/Math.min(3.2,h*.3)),q=Math.sqrt(Math.max(0,1-(1-top)**2))*.88+.12,cut=Math.abs((y/joint)%1-.5)>.26?.92:1
    out.push(Array.from({length:n},(_,i)=>{const e=i/n*6.2832,w=q*cut*(1+.13*chance(x+i,z,2)+.05*chance(x+i,z+Math.floor(y/joint),4)),u=Math.sin(e)*a*w,v=Math.cos(e)*b*w;return [x+u*s+v*c,y0+y,z-u*c+v*s]}))
  }
  k.sweep(out)
}

/** kit: the kit of kit.js; ground(x,z) gives the height of the land. */
export function ruins(k,ground){
  const {tri,quad}=k
  /**
   * A wall over a ring with a broken top. top: a height, a function or places with heights; rag: how much the top is broken, in
   * metres; step: length of its pieces; inner: rings of yards and rooms in it; foot: height of its lower edge, else below the ground.
   * cover: false leaves the top open, for a caller who draws it.
   * windows: [[x, z, sill, wide, high, kind, back]]; without `back` they go right through the wall, else see `pierced` in kit.js.
   */
  function wall(ring,top,{rag=.45,step=1.3,inner=[],foot,sink=2.6,windows=[],seed=0,cover=true}={}){
    const tops=between(top),low=foot===undefined?(x,z)=>ground(x,z)-sink:between(foot),high=(x,z)=>tops(x,z)+rag*(.65*chance(x,z,seed)+.35*chance(z,x,seed+3))
    const rings=[ring,...inner].map((r,i)=>area(r)>0===(i===0)?r:[...r].reverse()),edges=[],crown=rings.map(()=>[])
    rings.forEach((r,j)=>{
      let far=0
      r.forEach((p,i)=>{
        const q=r[(i+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])
        if(l<.02)return
        // As seen from outside the wall runs from q on the left to p on the right.
        const e={p,q,l,far,ux:(p[0]-q[0])/l,uz:(p[1]-q[1])/l,nx:(q[1]-p[1])/l,nz:-(q[0]-p[0])/l,cuts:[]};far+=l
        const n=Math.max(1,Math.round(l/step));e.tops=[]
        const on=s=>[q[0]+(p[0]-q[0])*s/n,q[1]+(p[1]-q[1])*s/n]
        for(let s=0;s<=n;s++)e.tops.push([l*s/n,high(...on(s))])
        for(let s=n;s>0;s--)crown[j].push(on(s))
        edges.push(e)
      })
    })
    const point=(e,u,v)=>[e.q[0]+e.ux*u,v,e.q[1]+e.uz*u],over=(e,a,b)=>{let y=Infinity;for(const [u,t] of e.tops)if(u>a-step&&u<b+step)y=Math.min(y,t);return y}
    for(const [x,z,sill,w,h,kind='rect',back,deep=.6] of windows){
      let near=Infinity,e,u=0
      for(const f of edges){if(f.l<w+.3)continue;const t=Math.max(w/2+.12,Math.min(f.l-w/2-.12,(x-f.q[0])*f.ux+(z-f.q[1])*f.uz)),d=Math.hypot(f.q[0]+f.ux*t-x,f.q[1]+f.uz*t-z);if(d<near-1e-6){near=d;e=f;u=t}}
      if(!e||near>2.5)continue
      const tall=Math.min(h,over(e,u-w/2,u+w/2)-.15-sill)
      if(tall<.3)continue
      const mine=outline(kind,w,Math.max(tall,kind==='round'?w/2+.05:kind==='pointed'?w*.87:0)).map(([a,b])=>[a+u,b+sill])
      if(back){e.cuts.push(mine);const lies=mine.map(([a,b])=>{const c=point(e,a,b);return [c[0]-e.nx*deep,b,c[2]-e.nz*deep]});tunnel(mine.map(c=>point(e,...c)),lies);close(lies,back);continue}
      // The face on the other side of the wall.
      const c=point(e,u,0);let f,far=6
      for(const g of edges){if(g===e||g.nx*e.nx+g.nz*e.nz>-.5)continue;const t=((c[0]-g.q[0])*g.nx+(c[2]-g.q[1])*g.nz)/(e.nx*g.nx+e.nz*g.nz),s=(c[0]-e.nx*t-g.q[0])*g.ux+(c[2]-e.nz*t-g.q[1])*g.uz;if(t>.1&&t<far&&s>w/2+.1&&s<g.l-w/2-.1){far=t;f=g}}
      if(!f)continue
      const other=mine.map(([a,b])=>{const c=point(e,a,b),t=((c[0]-f.q[0])*f.nx+(c[2]-f.q[1])*f.nz)/(e.nx*f.nx+e.nz*f.nz);return [(c[0]-e.nx*t-f.q[0])*f.ux+(c[2]-e.nz*t-f.q[1])*f.uz,b]})
      if(Math.max(...other.map(c=>c[1]))>over(f,Math.min(...other.map(c=>c[0])),Math.max(...other.map(c=>c[0])))-.05)continue
      e.cuts.push(mine);f.cuts.push(other);tunnel(mine.map(c=>point(e,...c)),other.map(c=>point(f,...c)))
    }
    for(const e of edges)face(e,point,low)
    if(cover)k.lid(crown[0],high,crown.slice(1))
    // Closed below as well, or a cut through the castle shows its fill where it should not.
    k.lid(rings[0],low,rings.slice(1),true)
  }
  function tunnel(a,b){a.forEach((p,i)=>{const j=(i+1)%a.length;quad(p,a[j],b[j],b[i])})}
  function close(ring,back){
    const paint={dark:['#2a221b',DARK],glass:['#5d6666',GLASS],pane:['#363e45',GLASS],door:['#7a5a3a',WOOD]}[back],n=ring.length,mid=ring.reduce((m,p)=>m.map((v,i)=>v+p[i]/n),[0,0,0]),draw=()=>ring.forEach((p,i)=>tri(p,ring[(i+1)%n],mid,[p,ring[(i+1)%n],mid].map(q=>[q[0]+q[2],q[1]])))
    paint?k.using({ink:paint[0],kind:paint[1]},draw):draw()
  }
  // One face, in upright panels between the windows, each with those that stand above each other.
  function face(e,point,low){
    const y0=low(...e.q),y1=low(...e.p),foot=u=>y0+(y1-y0)*u/e.l,top=u=>{let i=1;while(i<e.tops.length-1&&e.tops[i][0]<u)i++;const [a,b]=[e.tops[i-1],e.tops[i]];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])}
    const panels=[]
    for(const cut of e.cuts.map(r=>[Math.min(...r.map(c=>c[0])),Math.max(...r.map(c=>c[0])),r]).sort((a,b)=>a[0]-b[0])){const last=panels.at(-1);if(last&&cut[0]<last[1]+.04){last[1]=Math.max(last[1],cut[1]);last[2].push(cut[2])}else panels.push([cut[0],cut[1],[cut[2]]])}
    const joints=[0,...panels.slice(1).map((c,i)=>(panels[i][1]+c[0])/2),e.l]
    for(let i=0;i<joints.length-1;i++){
      const a=joints[i],b=joints[i+1],holes=panels[i]?.[2]||[],edge=[[a,foot(a)],[b,foot(b)],[b,top(b)],...e.tops.filter(([u])=>u>a+1e-4&&u<b-1e-4).reverse(),[a,top(a)]],all=[edge,...holes].flat()
      for(const f of ShapeUtils.triangulateShape(flat(edge),holes.map(flat))){
        let [p,q,r]=f.map(i=>all[i])
        if((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0)[q,r]=[r,q]
        tri(point(e,...p),point(e,...q),point(e,...r),[p,q,r].map(c=>[c[0]-e.far-e.l,c[1]]))
      }
    }
  }
  /** A straight wall between two places, `thick` metres wide. */
  function line(a,b,thick,top,more){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*thick/2,z=(b[0]-a[0])/l*thick/2;wall([[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]],top,more)}
  /**
   * What is left of a breastwork along a path, on its outer side: pieces of different height. walk: height of the walk; high: of the
   * pieces above it, wide: their length, gap: length of the gaps, low: height of the wall in them, rag: how much all this varies.
   */
  function breast(path,walk,{thick=.7,high=1.7,low=.9,wide=2.4,gap=.8,rag=.35,left}={}){
    const at=between(walk),line=Object.assign([...path],{left}),total=k.lengthOf(line,false)
    const place=s=>{for(let i=0;i<path.length-1;i++){const l=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);if(s<=l||i===path.length-2)return [path[i][0]+(path[i+1][0]-path[i][0])*s/l,path[i][1]+(path[i+1][1]-path[i][1])*s/l];s-=l}}
    for(let s=0,n=0;s<total-.2;n++){
      const long=Math.min(total-s,(n%2?gap:wide)*(1+.5*chance(s,n)))
      for(let a=0;a<long-.05;a+=1.6){const b=Math.min(long,a+1.6),[x,z]=place(s+(a+b)/2),y=at(x,z);k.band(line,s+a,s+b,-thick,0,y-.6,y+(n%2?low:high)+rag*chance(x,z,5),{closed:false})}
      s+=long
    }
  }
  /** A pile of living rock with sides `long` and `wide`, turned by degrees, from y0 to y1. lean: how much narrower it gets, tip: width of its top. */
  function crag(x,z,long,wide,turn,y0,y1,{lean=.45,n=8,rows=4,tip=.2,shift=[0,0]}={}){
    const c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180),out=[]
    for(let j=0;j<=rows;j++){
      const t=j/rows,r=j===rows?tip:1-lean*t**1.6,ring=[]
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2,w=r*(1+.2*chance(x+i,z+j,1)+.26*chance(x+i,z,2)),u=Math.sin(a)*long*w,v=Math.cos(a)*wide*w;ring.push([x+u*s+v*c+shift[0]*t,y0+(y1-y0)*t*(j&&j<rows?1+.08*chance(x+i,z+j,4):1),z-u*c+v*s+shift[1]*t])}
      out.push(ring)
    }
    k.sweep(out)
  }
  return {wall,line,breast,crag}
}

export const mix=(a,b,t)=>a+(b-a)*t
export const grain=(a,b,s)=>{const i=Math.floor(a),j=Math.floor(b),e=v=>v*v*(3-2*v),t=e(a-i),v=e(b-j);return mix(mix(chance(i,j,s),chance(i+1,j,s),t),mix(chance(i,j+1,s),chance(i+1,j+1,s),t),v)}
/** A line moved d metres to its right side; lines run so that their right side is the outer one. */
export const beside=(line,d,closed)=>line.map((p,i)=>{const n=line.length,a=line[closed?(i+n-1)%n:Math.max(0,i-1)],b=line[closed?(i+1)%n:Math.min(n-1,i+1)],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],e=w=>{const l=Math.hypot(...w);return l>1e-6&&[-w[1]/l,w[0]/l]},s=e(u)||e(v),t=e(v)||s,q=Math.max(.45,1+s[0]*t[0]+s[1]*t[1]);return [p[0]+(s[0]+t[0])/q*d,p[1]+(s[1]+t[1])/q*d]})
/** Points of a round tower from one bearing to another, falling bearings run with the outer side on the right; top: a height or a function of the bearing. */
export const round=(x,z,r,from,to,top,n=Math.ceil(Math.abs(to-from)/360*Math.max(12,r*6.6)))=>Array.from({length:Math.abs(to-from)>=360?n:n+1},(_,i)=>{const b=from+(to-from)*i/n,t=b/57.2958;return [x+Math.sin(t)*r,z-Math.cos(t)*r,typeof top==='function'?top((b+720)%360):top]})
export const on=(x,z,r,b)=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r]

/** Ruined walls of hewn stones, drawn one by one, beds of rock, steps and railings; B: what `builder` of upper.js returns. */
export function masonry(k,ground,B,{red,mix:stock,pale,core,rocks,flag,turf}){
  const {u,loose,block,F}=B,W=ruins(k,ground)
  const stones=new Map(),put=(ink,q)=>{if(!stones.has(ink))stones.set(ink,[]);stones.get(ink).push(q)}
  /** Draws the stones collected so far. */
  const lay=()=>{for(const [ink,list] of stones)loose(ink,PLAIN,()=>{for(const [q,r] of list){k.quad(...r);for(let j=0;j<4;j++){const t=(j+1)%4;k.quad(q[j],q[t],r[t],r[j])}}});stones.clear()}
  /**
   * Hewn stones on one side of a wall along a line, between the foot and a broken top, that leave the openings free.
   * Openings [x, z, sill, wide, high, kind, back, deep, frame]; frame: 0 none, 1 arch stones or a dressed frame.
   */
  function coat(line,top,foot,{ops=[],inks=stock,high=.5,wide=1.05,out=.065,reach=1.2,share=.74,closed}={}){
    const pts=closed?[...line,line[0]]:line,segs=[];let s=0
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.02)continue;segs.push({a,l,s,d:[(b[0]-a[0])/l,(b[1]-a[1])/l]});s+=l}
    if(!segs.length)return
    const seg=v=>{for(const g of segs)if(v<=g.s+g.l)return g;return segs.at(-1)},at=(v,o,y)=>{const g=seg(v),t=v-g.s;return [g.a[0]+g.d[0]*t-g.d[1]*o,y,g.a[1]+g.d[1]*t+g.d[0]*o]}
    const breaks=[0];for(let i=1;i<segs.length;i++)if(segs[i].d[0]*segs[i-1].d[0]+segs[i].d[1]*segs[i-1].d[1]<.9)breaks.push(segs[i].s);breaks.push(s)
    const cuts=[];for(const [x,z,y,w,h,kind='rect',,,rim=1] of ops){
      let best=reach,c;for(const g of segs){const t=Math.max(0,Math.min(g.l,(x-g.a[0])*g.d[0]+(z-g.a[1])*g.d[1])),e=Math.hypot(g.a[0]+g.d[0]*t-x,g.a[1]+g.d[1]*t-z);if(e<best){best=e;c=g.s+t}}
      if(c===undefined)continue
      const e=rim?.24:.02;cuts.push([c-w/2-e,c+w/2+e,y-(rim?.2:.02),y+h+(rim?.3:.05)])
      if(!rim)continue
      const o=out+.03,stone=(q,i)=>put(i%2?pale:red[2],[q.map(([a,b])=>at(c+a,.004,b)),q.map(([a,b])=>at(c+a,o,b))])
      if(kind==='rect'){for(const [i,q] of [[-w/2-.22,-w/2,y,y+h],[w/2,w/2+.22,y,y+h],[-w/2-.22,w/2+.22,y+h,y+h+.26],[-w/2-.22,w/2+.22,y-.18,y]].entries())stone([[q[0],q[2]],[q[1],q[2]],[q[1],q[3]],[q[0],q[3]]],i)}
      else{const l=outline(kind,w,h).slice(2),m=l.length,mid=y+(kind==='segment'?h-w*.75:h-w/2),far=l.map(([a,b])=>{const d=Math.hypot(a,y+b-mid);return [a*(d+.3)/d,mid+(y+b-mid)*(d+.3)/d]});for(let i=1;i<m;i++)stone([[l[i-1][0],y+l[i-1][1]],[far[i-1][0],far[i-1][1]],[far[i][0],far[i][1]],[l[i][0],y+l[i][1]]],i)
        const v=y+l[0][1];for(const q of [[-w/2-.22,-w/2],[w/2,w/2+.22]])for(let b=y,i=0;b<v-.05;b+=.5,i++)stone([[q[0],b],[q[1],b],[q[1],Math.min(v,b+.49)],[q[0],Math.min(v,b+.49)]],i)}
    }
    const X=v=>at(v,0,0),peak=Math.max(...Array.from({length:Math.ceil(s*2)+1},(_,i)=>{const q=at(Math.min(s,i/2),0,0);return top(q[0],q[2])})),low=v=>{const q=X(v);return typeof foot==='function'?foot(q[0],q[2]):foot},base=Math.min(...segs.map(g=>low(g.s)),low(s))
    for(let b=1;b<breaks.length;b++)for(let y=base,i=0;y<peak-.2;y+=high,i++){
      const full=y+high-.03,free=cuts.filter(c=>c[2]<full-.05&&c[3]>y+.05).sort((a,c)=>a[0]-c[0]);let v=breaks[b-1]
      for(const [e,next] of [...free.map(c=>[Math.min(c[0],breaks[b]),c[1]]),[breaks[b],breaks[b]]]){
        for(let q=v,j=0;q<e-.12;j++){let r=q+wide*(1+.5*chance(i+base,j+breaks[b],3));if(e-r<.35)r=e;const c=(q+r)/2,h=X(c),z=chance(q+base,y,1);const A=X(q+.03),E=X(r-.03),y1=Math.min(full,Math.min(top(A[0],A[2]),top(E[0],E[2]),top(h[0],h[2]))-.06);if(y1>y+.16&&y1>low(c)&&chance(q,y,9)*.5+.5<share){const g=grain(c/6+base,y/3.5,4)*.6+z*.42,ink=inks[Math.max(0,Math.min(inks.length-1,Math.floor((g+1)/2*inks.length)))],w=out*(1+.55*chance(q,y,7)),d=.05;put(ink,[[[q+.015,y],[r-.015,y],[r-.015,y1],[q+.015,y1]].map(([a,b])=>at(a,.004,b)),[[q+d,y+d],[r-d,y+d],[r-d,y1-d],[q+d,y1-d]].map(([a,b])=>at(a,w,b))])}q=r}
        v=Math.max(v,next)
      }
    }
  }
  /**
   * A ruined wall along [[x, z, top]] with its outer side on the right. foot: lower edge of the wall; base: where the hewn stones begin outside
   * and inside, false for a side nobody sees; ops: see coat.
   */
  function run(line,{thick=1,foot=-4,base=[foot,foot],ops=[],rag=.2,step=1,ink=core,closed,inks=stock,...o}={}){
    line=line.filter((q,i)=>!i||Math.hypot(q[0]-line[i-1][0],q[1]-line[i-1][1])>.008)
    // Straight pieces become one face, and a wide opening gets one straight piece of a curved wall.
    let body=[];line.forEach((q,i)=>{const a=body.at(-1),b=line[(i+1)%line.length];if(!a||!closed&&i===line.length-1)return body.push(q);const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01||Math.abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))/l>.03)body.push(q)});if(body.length<line.length)step=Math.min(step,.45)
    for(const [x,z,,w,,,back] of ops){
      const n=nearest(body,x,z,closed),L=closed?[...body,body[0]]:body,a=L[n.at],b=L[n.at+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=(w/2+.3)*(back?1:1+thick*.18);if(l>2*e||L.length<9)continue
      const c=a.map((v,i)=>mix(v,b[i],n.t)),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],far=q=>(q[0]-x)*d[0]+(q[1]-z)*d[1],kept=body.filter(q=>Math.hypot(q[0]-x,q[1]-z)>e+.15),i=closed&&!kept.some(q=>far(q)>0)?kept.length:kept.findIndex(q=>Math.hypot(q[0]-x,q[1]-z)<e+4&&far(q)>0)
      kept.splice(i<0?kept.length:i,0,[c[0]-d[0]*e,c[1]-d[1]*e],[c[0]+d[0]*e,c[1]+d[1]*e]);body=kept
    }
    const out=body.map(q=>[q[0],q[1]]),inn=beside(out,-thick,closed),top=(x,z)=>{const n=nearest(line,x,z,closed),a=line[n.at],b=line[(n.at+1)%line.length];return mix(a[2],b[2],n.t)},broken=(x,z)=>top(x,z)+rag*(.65*chance(x,z)+.35*chance(z,x,3))
    u({ink,kind:RUBBLE},()=>{
      W.wall(closed?out:[...out,...[...inn].reverse()],top,{rag,step,foot,windows:ops,inner:closed?[inn]:[],cover:false})
      // The broken top, from the outer edge straight across to the inner one.
      const cut=(a,b)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));return Array.from({length:n+1},(_,i)=>{const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n);return [x,broken(x,z),z]})},t=(...v)=>k.tri(...v,v.map(q=>[q[0]*.9+q[2]*.5,q[2]*.9-q[0]*.5]))
      for(let i=0;i<out.length-(closed?0:1);i++){const j=(i+1)%out.length,A=cut(out[i],out[j]),C=cut(inn[i],inn[j]);let a=0,c=0;while(a<A.length-1||c<C.length-1){if(c===C.length-1||a<A.length-1&&(a+1)/(A.length-1)<=(c+1)/(C.length-1)+1e-6){t(A[a],A[a+1],C[c]);a++}else{t(A[a],C[c+1],C[c]);c++}}}
    })
    const back=ops.filter(w=>!w[6]);if(base[0]!==false)coat(out,broken,base[0],{ops,inks,closed,...o});if(base[1]!==false)coat([...inn].reverse(),broken,base[1],{ops:back,inks,closed,...o});lay()
  }
  const flags=(ring,y,ink=flag,kind=PAVING)=>u({ink,kind},()=>k.lid(ring,y)),grass=(ring,y,ink=turf)=>u({ink,kind:TURF},()=>k.lid(ring,y)),flat=l=>l.map(q=>[q[0],q[1]])
  /** Steps from a to b, wide metres broad, between two heights. */
  const stairs=(a,b,wide,y0,y1,foot=1)=>{const f=F(a,b),n=Math.max(2,Math.round(Math.abs(y1-y0)/.19));u({ink:'#a68d80',kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++)block(f,f.long*i/n,f.long*(i+1)/n+.02,Math.min(y0,y1)-foot,mix(y0,y1,(i+1)/n),wide/2,-wide/2)})}
  const rail=(line,h=1.05)=>loose('#55524f',PLAIN,()=>{for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2)),q=t=>a.map((v,j)=>mix(v,b[j],t));for(const e of [h,h*.55])k.beam([a[0],a[2]+e,a[1]],[b[0],b[2]+e,b[1]],.05);for(let j=0;j<=n;j++){const [x,z,y]=q(j/n);k.cone(x,z,.03,.03,y-.1,y+h,5)}}})
  /** Beds of sandstone below a rim [[x, z, top, foot]] with the lower land on the right. */
  function cliff(rim,{every=1.1,rows=.8,lean=.05,seed=0,ink=rocks,rough=1}={}){
    const cols=[];let s=0;for(let i=1;i<rim.length;i++){const a=rim[i-1],b=rim[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every));for(let j=i>1?1:0;j<=n;j++)cols.push([...a.map((v,q)=>mix(v,b[q],j/n)),s+l*j/n]);s+=l}
    const peak=Math.max(...cols.map(c=>c[2])),m=Math.ceil((peak-Math.min(...cols.map(c=>c[3])))/rows),out=cols.map((c,i)=>{const a=cols[Math.max(0,i-1)],b=cols[Math.min(cols.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;return Array.from({length:m+1},(_,j)=>{const y=j===m?c[3]:Math.max(c[3],Math.min(c[2],peak-j*rows)),d=c[2]-y,bed=y/2.3+.4*grain(c[4]/9,0,seed),e=bed-Math.floor(bed),o=d>.01?.2+d*lean+rough*(.34*chance(Math.floor(bed),seed,2)*Math.min(1,d/1.5)-(e<.18?.3:0)+.7*grain(c[4]/3.4,y/5,seed+1)+.25*grain(c[4]/1.3,y/1.1,seed+2)):.05;return [c[0]+nx*o,y+(d>.01?.09*chance(i,j,seed):0),c[1]+nz*o]})})
    u({ink,kind:ROCK},()=>{for(let i=1;i<cols.length;i++)for(let j=0;j<m;j++){const [a,b,c,d]=[out[i-1][j+1],out[i][j+1],out[i][j],out[i-1][j]],t=v=>k.tri(...v,v.map(q=>[q[0]+q[2],q[1]]));if(a[1]<d[1]-.01){if(b[1]<c[1]-.01)k.quad(a,b,c,d);else t([a,b,d])}else if(b[1]<c[1]-.01)t([a,b,c])}})
  }
  /** A moulding along a line, from y to y + h. */
  const mould=(line,y,h=.22,out=.16,ink=pale)=>loose(ink,PLAIN,()=>{for(let i=1;i<line.length;i++)block(F(line[i-1],line[i]),-.02,F(line[i-1],line[i]).long+.02,y,y+h,out,-.05)})
  /** A row of teeth on a wall between two places, from y0 to y1. */
  const teeth=(a,b,y0,y1,n,{thick=.6,gap=.36,inks=stock}={})=>{for(let i=0;i<n;i++){const q=t=>[mix(a[0],b[0],(i+t)/n),mix(a[1],b[1],(i+t)/n)],h=y1+.3*chance(i,a[0]);run([[...q(gap/2),h],[...q(1-gap/2),h]],{thick,foot:y0-.4,base:[y0,y0],rag:.12,high:.42,wide:.7,inks,share:1})}}
  return {coat,run,lay,flags,grass,flat,stairs,rail,cliff,mould,teeth}
}
