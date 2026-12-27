import {F,front,spot} from './timber.js'
import {ASHLAR,DARK,GLASS,outline,PLAIN,SLATE,TILES} from './kit.js'

// Parts of churches and monasteries: houses by four corners with their roof, pent roofs, Gothic and round windows with tracery,
// stepped buttresses, pinnacles, half arches, needle spires. A face `f` runs from left to right as seen from outside, rings of walls
// against the clock on the map, heights in metres. Used with mason() of facade.js.
export function abbey(k,ground,{stone='#cdb78d',trim='#d6c39c',tile='#a5684e',slate='#59616b',bar='#4c4a48',tiled=TILES}={}){
  const u=(o,draw)=>k.using(o,draw),loose=(ink,kind,draw)=>u({ink,kind,loose:true},draw),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const item=(name,text,draw)=>u({item:{name,text}},draw),P=([x,z],y)=>[x,y,z],sides=ring=>ring.map((q,i)=>F(q,ring[(i+1)%ring.length]))
  const low=f=>Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.5))))-1.5
  /** A box before a face, as block() of facade.js, with a sloping foot or top. */
  function block(f,a,b,y0,y1,out,back=-.1,foot=out){
    const p=(q,o,y)=>spot(f,q,o,y),A=[p(a,foot,y0),p(b,foot,y0),p(b,out,y1),p(a,out,y1)],B=[p(a,back,y0),p(b,back,y0),p(b,back,y1),p(a,back,y1)]
    k.quad(...A);k.quad(A[3],A[2],B[2],B[3]);k.quad(B[0],B[1],A[1],A[0]);k.quad(B[0],A[0],A[3],B[3]);k.quad(A[1],B[1],B[2],A[2])
  }
  /** A roof face; its first two corners are the eave. It is seen from above and below. */
  function slab(p,{ink=tile,kind=tiled,thick=.22}={}){
    let n=[0,0,0];p.forEach((a,i)=>{const b=p[(i+1)%p.length];n=[n[0]+(a[1]-b[1])*(a[2]+b[2]),n[1]+(a[2]-b[2])*(a[0]+b[0]),n[2]+(a[0]-b[0])*(a[1]+b[1])]})
    const l=Math.hypot(...n)||1,m=n.map(v=>v/l),turn=m[1]<0,e=p[1].map((v,i)=>v-p[0][i]),d=Math.hypot(...e)||1,x=e.map(v=>v/d),y=[m[1]*x[2]-m[2]*x[1],m[2]*x[0]-m[0]*x[2],m[0]*x[1]-m[1]*x[0]],s=y[1]<0?-1:1
    const uv=q=>{const g=q.map((v,i)=>v-p[0][i]);return [g[0]*x[0]+g[1]*x[1]+g[2]*x[2],(g[0]*y[0]+g[1]*y[1]+g[2]*y[2])*s]},high=q=>[q[0],q[1]+thick,q[2]]
    u({ink,kind,loose:'roof'},()=>{
      for(let i=1;i<p.length-1;i++){const t=[p[0],p[i],p[i+1]],[a,b,c]=turn?[t[0],t[2],t[1]]:t;k.tri(high(a),high(b),high(c),[a,b,c].map(uv));k.tri(a,c,b,[a,c,b].map(uv))}
      p.forEach((a,i)=>{const b=p[(i+1)%p.length];turn?k.quad(b,a,high(a),high(b)):k.quad(a,b,high(b),high(a))})
    })
  }
  const ridge=(a,b,ink=tile,w=.3)=>loose(ink,PLAIN,()=>k.beam([a[0],a[1]+.24,a[2]],[b[0],b[1]+.24,b[2]],w,.2))
  /** The wall of a face up to y1, or with the outline `ring` [[u, y]…]. */
  const wall=(f,y0,y1,ops=[],{ink=stone,kind=ASHLAR,ring,o=0}={})=>u({ink,kind},()=>front(k,f,ring||[[0,y0??low(f)],[f.long,y0??low(f)],[f.long,y1],[0,y1]],ops,o))
  /**
   * A house by four corners against the clock, the first side along the ridge. e: height of the eaves, or of both sides; r: ridge.
   * ends: 'gable', 'hip', 'open' (nothing) for the sides 1 and 3, or a number: gable up to that height with a small hip above.
   * ops: openings of each side, a list or f => list. mid: where the ridge lies between side 0 and side 2.
   */
  function house(c,{e,r,y0,ends=['gable','gable'],ops=[],ink=stone,kind=ASHLAR,over=.45,mid=.5,verge=.15,roof={},hip=.9,skip=[],plate}={}){
    const E=Array.isArray(e)?e:[e,e],f=sides(c),n=i=>typeof ops[i]==='function'?ops[i](f[i]):ops[i]||[],R=[mix(c[1],c[2],mid),mix(c[0],c[3],mid)],half=[f[1].long*mid,f[1].long*(1-mid)]
    const bottom=f.map(q=>y0??low(q)),run=F(c[0],c[1]).d,shift=(q,t)=>[q[0]+run[0]*t,q[1]+run[1]*t],end=[]
    for(const i of [0,2])if(!skip.includes(i))wall(f[i],bottom[i],E[i/2],n(i),{ink,kind})
    ;[1,3].forEach((s,j)=>{
      const how=ends[j],g=f[s],L=g.long,left=E[j],right=E[1-j],m=L*(j?1-mid:mid),top=how==='gable'?r:typeof how==='number'?how:null
      if(how==='open'||skip.includes(s)){end.push([how==='hip'?-half[0]*hip:0,r]);if(how==='open')return}
      else end.push([how==='gable'?verge:how==='hip'?-half[0]*hip:-(r-how)*.8,r])
      if(skip.includes(s))return
      const k0=top===null||top>=r-.01?0:(r-top)/(r-Math.min(left,right)),ring=[[0,bottom[s]],[L,bottom[s]],[L,right]]
      if(top!==null)k0?ring.push([m+(L-m)*k0,top],[m-m*k0,top]):ring.push([m,r])
      ring.push([0,left]);wall(g,0,0,n(s),{ink,kind,ring})
    })
    const at=(q,i,y,dy)=>P([q[0]+f[i].n[0]*over,q[1]+f[i].n[1]*over],y-dy),drop=[0,1].map(i=>over*(r-E[i])/half[i]),A=P(shift(R[0],end[0][0]),r),B=P(shift(R[1],-end[1][0]),r)
    const reach=j=>typeof ends[j]==='number'?.15:ends[j]==='gable'?verge:ends[j]==='open'?0:over,p=(q,i,j)=>at(shift(q,j?-reach(j):reach(j)),i,E[i/2],drop[i/2]),a=p(c[0],0,1),b=p(c[1],0,0),d=p(c[2],2,0),g=p(c[3],2,1)
    const clip=(from,to,h)=>{const t=(h-from[1])/(to[1]-from[1]);return mix(from,to,t)}
    const sideOf=(s,t,q,w,j0,j1)=>{
      // A face with cut corners where a small hip begins.
      const l=[s,t],hipped=j=>typeof ends[j]==='number',peak=(j,from)=>hipped(j)?[clip(from,P(shift(R[j],(j?-1:1)*.15),r),ends[j]),q===undefined?0:(j===j1?q:w)]:[j===j1?q:w]
      slab([...l,...peak(j1,t),...peak(j0,s).reverse()],roof)
    }
    sideOf(a,b,A,B,1,0);sideOf(d,g,B,A,0,1);ridge(A,B,roof.ink||tile)
    ends.forEach((how,j)=>{const [s,t]=j?[g,a]:[b,d],q=j?B:A;if(how==='hip')slab([s,t,q],roof);else if(typeof how==='number'){const h=P(shift(R[j],(j?-1:1)*.15),r);slab([clip(s,h,how),clip(t,h,how),q],roof)}})
    if(plate!==null)loose(plate||trim,PLAIN,()=>{for(const i of [0,2])if(!skip.includes(i))block(f[i],0,f[i].long,E[i/2]-.42,E[i/2]-.1,.2)})
    return {f,R:[A,B]}
  }
  /** A sloping roof between a high and a low edge, each [from, to] on the map. */
  const pent=([a,b],y0,[c,d],y1,look={})=>slab([P(a,y0),P(b,y0),P(d,y1),P(c,y1)],look)
  /** A coping along the two slopes of a gable: f the face, [u, y] of foot, top, foot. */
  const cope=(f,[a,ya],[m,ym],[b,yb],{ink=trim,w=.55,h=.3}={})=>loose(ink,PLAIN,()=>{for(const [q,y] of [[a,ya],[b,yb]])k.beam(spot(f,q,-.12,y+.2),spot(f,m,-.12,ym+.25),w,h)})
  /** A cross or flower of stone. */
  const cross=(x,y,z,s=1,ink=trim,turn=[1,0])=>loose(ink,PLAIN,()=>{k.cone(x,z,.2*s,.13*s,y-.2,y+.35*s,6);k.beam([x,y+.2*s,z],[x,y+1.5*s,z],.17*s);k.beam([x-turn[0]*.45*s,y+1*s,z-turn[1]*.45*s],[x+turn[0]*.45*s,y+1*s,z+turn[1]*.45*s],.17*s)})
  /** A pinnacle on a square shaft. */
  const pin=(x,z,y,s,shaft,cap,ink=trim)=>loose(ink,PLAIN,()=>{k.cone(x,z,s*.7,s*.66,y,y+shaft,4);k.cone(x,z,s*.95,s*.8,y+shaft-.1,y+shaft+.08,4);k.cone(x,z,s*.6,.05,y+shaft,y+shaft+cap,4);for(let i=1;i<4;i++){const r=s*.62*(1-i/4.2)+.1;k.cone(x,z,r,r*.7,y+shaft+cap*i/4.4,y+shaft+cap*i/4.4+.16,4)}k.cone(x,z,.06,.2*Math.max(1,s),y+shaft+cap-.1,y+shaft+cap+.18,5);k.cone(x,z,.2*Math.max(1,s),.04,y+shaft+cap+.18,y+shaft+cap+.38,5)})
  /** A buttress in steps [[top, reach]…] from below, each closed by a slope; gabled: a small saddle on top. */
  function pier(f,c,w,steps,{ink=stone,y0=low(f),gabled=false,cap=trim}={}){
    let from=y0;steps.forEach(([y,o],i)=>{
      const next=steps[i+1]?.[1]??0,rise=gabled&&i===steps.length-1?0:Math.min(1.6,(o-next)*1.1)
      u({ink,kind:ASHLAR},()=>block(f,c-w/2,c+w/2,from,y,o,-.1,i?o:o+.12))
      if(rise)loose(cap,PLAIN,()=>{const p=(s,o,y)=>spot(f,c+s*(w/2+.06),o,y);k.quad(p(-1,o+.08,y),p(1,o+.08,y),p(1,next-.04,y+rise),p(-1,next-.04,y+rise));for(const s of [-1,1]){const t=[p(s,o+.08,y),p(s,next-.04,y),p(s,next-.04,y+rise)];k.polygon(s>0?t:t.reverse())}})
      from=y
    })
    if(gabled){const [y,o]=steps.at(-1),h=w*.75,p=(s,o,y)=>spot(f,c+s*(w/2+.1),o,y);loose(cap,PLAIN,()=>{for(const q of [[p(-1,o+.12,y),p(-1,-.05,y),p(0,-.05,y+h),p(0,o+.12,y+h)],[p(1,-.05,y),p(1,o+.12,y),p(0,o+.12,y+h),p(0,-.05,y+h)]])k.quad(...q.reverse());k.polygon([p(-1,o+.12,y),p(1,o+.12,y),p(0,o+.12,y+h)])})}
  }
  /** Half an arch that props a wall: from [o, y] far out to [o, y] at the wall. */
  const flyer=(f,c,[o0,y0],[o1,y1],{w=.55,thick=.55,ink=stone,bow=.9}={})=>loose(ink,PLAIN,()=>{
    const n=5,top=i=>[o0+(o1-o0)*i/n,y0+(y1-y0)*i/n],under=i=>{const [o,y]=top(i);return [o,y-thick-bow*(1-Math.sin(i/n*Math.PI/2))*(1)-(i===0?0:0)]}
    for(let i=0;i<n;i++){const [a,b,c1,d]=[top(i),top(i+1),under(i+1),under(i)],q=(s,[o,y])=>spot(f,c+s*w/2,o,y);k.quad(q(-1,a),q(1,a),q(1,b),q(-1,b));k.quad(q(1,d),q(-1,d),q(-1,c1),q(1,c1));k.quad(q(1,a),q(1,d),q(1,c1),q(1,b));k.quad(q(-1,d),q(-1,a),q(-1,b),q(-1,c1))}
  })
  /** A window with a moulded edge: kind 'pointed', 'round', 'rect', 'segment' or 'ring', n lights, tracery by rule. */
  function light(f,c,y,w,h,{kind='pointed',n=1,deep=.5,ink=trim,back='pane',out=.08,rim=Math.min(.32,.12+w*.09),sill=true,rows=0,tracery=n>1,rays=0}={}){
    const ring=outline(kind,w,h),big=outline(kind,w+2*rim,h+rim*(kind==='pointed'?1.7:kind==='ring'?2:1)),lift=kind==='ring'?-rim:0,q=(r,o,d=0)=>spot(f,c+r[0],o,y+r[1]+d),e=ring.length,spring=kind==='pointed'?y+h-w*.86:kind==='round'?y+h-w/2:y+h,o=.12-deep
    loose(ink,PLAIN,()=>{
      if(rim)for(let i=kind==='ring'?0:1;i<e;i++){const j=(i+1)%e;k.quad(q(big[i],out,lift),q(big[j],out,lift),q(ring[j],out),q(ring[i],out));k.quad(q(big[j],out,lift),q(big[i],out,lift),q(big[i],0,lift),q(big[j],0,lift))}
      if(sill&&kind!=='ring')block(f,c-w/2-rim-.05,c+w/2+rim+.05,y-.18,y,out+.1)
      if(rays)for(let i=0;i<rays;i++){const a=i/rays*2*Math.PI,g=(r)=>spot(f,c+Math.cos(a)*r,o,y+h/2+Math.sin(a)*r);k.beam(g(w*.14),g(w*.5),.09,.1)}
      if(!tracery)return
      const g=w/n,arcs=(x,r,v)=>{const p=i=>{const t=i/3*Math.PI/3;return kind==='pointed'?[r-2*r*(1-Math.cos(t)),v+2*r*Math.sin(t)]:[r*Math.cos(i/3*Math.PI/2),v+r*Math.sin(i/3*Math.PI/2)]};for(const s of [-1,1])for(let i=0;i<3;i++){const [a,b]=[p(i),p(i+1)];k.beam(spot(f,x+s*a[0],o,a[1]),spot(f,x+s*b[0],o,b[1]),.11,.13)}}
      for(let i=1;i<n;i++)block(f,c-w/2+i*g-.06,c-w/2+i*g+.06,y,spring,o+.08,o-.06)
      for(let i=0;i<n;i++)arcs(c-w/2+(i+.5)*g,g/2,spring-.1)
      if(w>1.2&&kind!=='rect'){const r=w*.16,v=spring+w*(kind==='pointed'?.44:.27);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.beam(spot(f,c+Math.cos(a)*r,o,v+Math.sin(a)*r),spot(f,c+Math.cos(a+.785)*r,o,v+Math.sin(a+.785)*r),.11,.13)}}
    })
    if(rows)loose(bar,PLAIN,()=>{for(let i=1;i<rows;i++){const v=y+(spring-y)*i/rows;block(f,c-w/2,c+w/2,v-.03,v+.03,.06-deep,-deep)}})
    return [[f.at(c),y,kind,w,h,deep,back]]
  }
  /** The same window at several places: [[u, y]…] or numbers with one height. */
  const lights=(f,list,y,w,h,look)=>list.flatMap(c=>Array.isArray(c)?light(f,c[0],c[1],w,h,look):light(f,c,y,w,h,look))
  /** n places between a and b, each in the middle of its bay. */
  const bays=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n)
  const ledge=(f,y,a=0,b=f.long,{h=.24,out=.18,ink=trim}={})=>loose(ink,PLAIN,()=>block(f,a,b,y,y+h,out,-.05,out*.5))
  /** Small arches that climb below the slopes of a gable. */
  const climb=(f,[a,ya],[m,ym],n,{ink=trim,r=.38,out=.12}={})=>loose(ink,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<n;i++){const t=(i+.6)/(n+.4),c=m+s*(m-a)*(1-t),y=ya+(ym-ya)*t-1.15;for(let j=0;j<5;j++){const g=v=>[c+Math.cos(v)*r,y+Math.sin(v)*r],[p,q]=[g(j/5*Math.PI),g((j+1)/5*Math.PI)];k.beam(spot(f,p[0],out*.5,p[1]),spot(f,q[0],out*.5,q[1]),.12,out)}}})
  /** A needle of n flat sides through [[radius, height]…]. */
  function needle(x,z,levels,{n=8,turn=0,ink=slate,kind=SLATE,ribs}={}){
    const at=(i,[r,y])=>{const a=(turn+i*360/n)/57.29578;return [x+Math.sin(a)*r,y,z-Math.cos(a)*r]}
    u({ink,kind,loose:'roof'},()=>{for(let l=1;l<levels.length;l++)for(let i=0;i<n;i++){const [p,q]=[levels[l-1],levels[l]];q[0]<.02?k.polygon([at(i+1,p),at(i,p),at(i,q)]):p[0]<.02?0:k.quad(at(i+1,p),at(i,p),at(i,q),at(i+1,q))}})
    if(ribs)loose(ribs,PLAIN,()=>{for(let l=1;l<levels.length;l++)for(let i=0;i<n;i++)k.beam(at(i,levels[l-1]),at(i,levels[l]),.13,.13)})
  }
  /** Ball, rod and cross of metal. */
  const tip=(x,y,z,s=1,ink='#c9a24a')=>loose(ink,PLAIN,()=>{k.cone(x,z,.07*s,.26*s,y-.15*s,y+.1*s,8);k.cone(x,z,.26*s,.07*s,y+.1*s,y+.36*s,8);k.cone(x,z,.045*s,.03*s,y+.3*s,y+2.2*s,5);k.beam([x-.35*s,y+1.6*s,z],[x+.35*s,y+1.6*s,z],.06*s)})
  /** A sloping dormer or one with a small gable: c, y its sill on the face, d(y) how far the roof lies behind the face there. */
  function dormer(f,c,y,d,{w=1.1,h=1.1,ink='#8a6a55',kind='shed',n=1,roof={}}={}){
    const a=c-w/2,b=c+w/2,o=-d(y)+.02,top=y+h+(kind==='shed'?.35:w*.55),back=-d(top),p=(q,o,y)=>spot(f,q,o,y)
    loose(ink,PLAIN,()=>{k.quad(p(a,o,y-.25),p(b,o,y-.25),p(b,o,y+h),p(a,o,y+h));for(const [q,s] of [[a,0],[b,1]]){const t=[p(q,o,y-.25),p(q,o,y+h),p(q,-d(y+h),y+h)];k.polygon(s?t.reverse():t)}if(kind!=='shed')k.polygon([p(a,o,y+h),p(b,o,y+h),p(c,o,top)])})
    loose('#3a4046',GLASS,()=>{const g=(w-.2)/n;for(let i=0;i<n;i++){const l=a+.1+i*g;k.quad(p(l+.05,o+.03,y),p(l+g-.05,o+.03,y),p(l+g-.05,o+.03,y+h-.12),p(l+.05,o+.03,y+h-.12))}})
    kind==='shed'?slab([p(a-.15,o+.22,y+h),p(b+.15,o+.22,y+h),p(b+.15,back,top),p(a-.15,back,top)],{thick:.1,...roof}):[[a-.15,c],[b+.15,c]].forEach(([q,m])=>slab([p(q,o+.2,y+h-.08),p(q,-d(y+h),y+h-.08),p(m,back,top),p(m,o+.2,top)],{thick:.1,...roof}))
  }
  const chimney=(x,z,y0,y1,{w=.8,l=1.1,ink='#b9a488',turn=0}={})=>{const c=Math.cos(turn/57.3),s=Math.sin(turn/57.3),r=q=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+a*l/2*q*c-b*w/2*q*s,z+a*l/2*q*s+b*w/2*q*c]);loose(ink,PLAIN,()=>{k.solid(r(1),y0,y1);k.solid(r(1.2),y1-.3,y1-.1)});loose('#2f2a26',DARK,()=>k.lid(r(.7),y1+.02))}
  return {u,loose,item,P,sides,low,mix,block,slab,ridge,wall,house,pent,cope,cross,pin,pier,flyer,light,lights,bays,ledge,climb,needle,tip,dormer,chimney}
}
