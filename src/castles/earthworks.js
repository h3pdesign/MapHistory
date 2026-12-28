import {area,at,CLOTH,DARK,frame,grow,IRON,PLAIN,rect,TIMBER,TURF,within,WOOD} from './kit.js'
import {chance} from './viking.js'

// Field works of the 19th century: redoubts with a ditch, trenches, batteries, guns, soldiers and flags. Used by dybbol.js.
const turn=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958,apart=(a,b)=>Math.abs((a-b+540)%360-180)
/** How far a place lies inside a ring, below 0 outside. */
export const inside=(ring,x,z)=>{let d=1e9;ring.forEach(([ax,az],i)=>{const [bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))});return within(ring,x,z)?d:-d}
/** The largest distance from the edge inside a ring. */
export const depth=ring=>{const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);let best=0;for(let x=Math.min(...xs);x<Math.max(...xs);x+=3)for(let z=Math.min(...zs);z<Math.max(...zs);z+=3)best=Math.max(best,inside(ring,x,z));return best}

/**
 * The plan of a redoubt from the outer edge of its ditch. front: bearing of the enemy; open: closed at the back by a palisade only;
 * guns: how many stand behind its parapet. Offsets d are metres outwards from that edge, k is how large its profile can be.
 */
export function redoubt(ring,{front,open=false,guns=0,G}){
  if(area(ring)<0)ring=[...ring].reverse()
  const n=ring.length,mid=ring.reduce(([a,b],p)=>[a+p[0]/n,b+p[1]/n],[0,0]),k=Math.min(1.08,depth(ring)/24.5),level=ring.reduce((s,p)=>s+G(...p)/n,0)
  const crest=grow(ring,-14*k),sides=ring.map((p,i)=>{const q=ring[(i+1)%n],c=crest[i],d=crest[(i+1)%n],a=turn(p,q),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],out=[90,-90].map(e=>a+e).sort((u,v)=>dot(v,m,mid)-dot(u,m,mid))[0];return {out:(out+720)%360,long:Math.hypot(d[0]-c[0],d[1]-c[1])}})
  const back=sides.reduce((b,s,i)=>apart(s.out,front+180)<apart(sides[b].out,front+180)?i:b,0)
  // Guns stand side by side on the faces towards the enemy.
  const faces=sides.map((s,i)=>i!==back&&apart(s.out,front)<112?Math.max(0,s.long-4):0),all=faces.reduce((a,b)=>a+b),places=[]
  for(let j=0;j<guns;j++){let s=(j+.5)*all/guns;for(let i=0;i<n;i++){if(s<=faces[i]&&faces[i]){places.push([i,(s+2)/sides[i].long]);break}s-=faces[i]}}
  const base=(x,z,d)=>{const w=Math.max(0,Math.min(1,(1.2-d)/7))*.75;return G(x,z)*(1-w)+level*w}
  /** A place: side, part of its length, metres outwards. */
  const spot=(i,t,d)=>{const r=grow(ring,d),a=r[i],b=r[(i+1)%n];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
  return {ring,k,n,mid,front,open,sides,back,places,base,spot,G,floor:(x,z)=>base(x,z,-20)+.35}
}
const dot=(a,m,mid)=>Math.sin(a/57.2958)*(m[0]-mid[0])-Math.cos(a/57.2958)*(m[1]-mid[1])

/** Tools bound to a kit. G(x, z): the height of the land. */
export function earthworks(k,G){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw),both=(...q)=>{k.quad(...q);k.quad(...[...q].reverse())}
  /** A face of the ground, whichever way its corners run; inks: a colour for each corner. */
  const face=(p,inks)=>{
    const up=(a,b,c)=>(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),go=(i,j,l)=>{const s=up(p[i],p[j],p[l]);if(Math.abs(s)<1e-4)return;const o=s>0?[i,j,l]:[i,l,j];k.tri(...o.map(e=>p[e]),o.map(e=>[p[e][0],p[e][2],inks[e]]))}
    if(Math.abs(p[0][1]-p[2][1])<Math.abs(p[1][1]-p[3][1])){go(0,1,2);go(0,2,3)}else{go(0,1,3);go(1,2,3)}
  }
  /**
   * The body of a redoubt. rows: cross-section from far outside to the inner foot of the bank: [d, height, colour, part], part 'bank' is cut by the
   * gate, 'top' also by the embrasures; d below 0 grows with the size of the work. worn(x, z, height): height and colour after shells and rain.
   */
  function body(w,rows,{worn=(x,z,h,ink)=>[h,ink],gate=true,floor='#a08c66',apron=1,grown=r=>rows[r][0]>=0}={}){
    const {ring,n,back}=w,shapes=rows.map(([d])=>grow(ring,d<0?d*w.k:d*apron)),cols=[]
    for(let i=0;i<n;i++){
      const l=w.sides[i].long,m=Math.max(2,Math.ceil((l+16)/6)),open=w.open&&i===back,own=gate?w.places.filter(q=>q[0]===i).map(q=>[q[1],1.8,[[-1.7,0,0],[-1,1,0],[1,1,0],[1.7,0,0]]]):[]
      if(gate&&!w.open&&i===back)own.push([.5,4.5,[[-4.4,0,0],[-2.6,0,1],[2.6,0,1],[4.4,0,0]]])
      const cuts=[[0,0,0]];for(let j=1;j<m;j++)if(!own.some(([t,r])=>Math.abs(t-j/m)*l<r))cuts.push([j/m,0,0])
      for(const [t,,marks] of own)for(const [o,low,gap] of marks)if(t+o/l>.005&&t+o/l<.995)cuts.push([t+o/l,low,gap])
      cols.push(...cuts.sort((p,q)=>p[0]-q[0]).map(([t,low,gap])=>[i,t,low,open?1:gap,open]))
    }
    const points=cols.map(([i,t,low,gap,open])=>rows.map(([d,h,ink,part],r)=>{
      const a=shapes[r][i],b=shapes[r][(i+1)%n],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;let e=h
      if(part&&gap&&part!=='ditch')e=Math.min(h,.35)
      if(part==='top'&&low)e=h-.95
      if(part==='ditch'&&open)e=h*.12
      const [y,tint]=worn(x,z,e,ink,d);return {p:[x,w.base(x,z,d<0?d*w.k:d)+y,z],ink:tint}
    }))
    // Outside and on top it is turf, painted rougher than bare earth.
    for(const turf of [true,false])loose(floor,turf?TURF:CLOTH,()=>points.forEach((c,j)=>{const e=points[(j+1)%points.length];for(let r=1;r<rows.length;r++)if(grown(r)===turf){const q=[c[r-1],c[r],e[r],e[r-1]];face(q.map(s=>s.p),q.map(s=>s.ink))}}))
    loose(floor,CLOTH,()=>{
      const last=points.map(c=>c.at(-1)),m=w.mid,y=w.base(...m,-20)+rows.at(-1)[1]
      last.forEach((s,j)=>{const e=last[(j+1)%last.length];const q=[s.p,e.p,[m[0],y,m[1]]],o=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2])>0?q:[q[0],q[2],q[1]];k.tri(...o,o.map(v=>[v[0],v[2]]))})
    })
  }
  /** Pointed logs along a line of [x, y, z], y the ground at their foot; missing(i): whether a piece is shot away. */
  function palisade(line,{h=2.2,ink='#8d7a5e',every=2.7,missing=()=>false}={}){
    loose(ink,WOOD,()=>{let c=0;for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]),m=Math.max(1,Math.round(l/every)),on=(t,y)=>a.map((v,e)=>v+(b[e]-v)*t+(e===1?y:0))
      for(let j=0;j<m;j++){
        c++;if(missing(c+l))continue
        const [s,t]=[j/m,(j+1)/m],uv=[[-.3,0],[-.3,l/m],[h,l/m],[h,0]];k.quad(on(s,-.3),on(t,-.3),on(t,h-.25),on(s,h-.25),uv);k.quad(on(t,-.3),on(s,-.3),on(s,h-.25),on(t,h-.25),[uv[1],uv[0],uv[3],uv[2]])
        for(let e=0;e<4;e++){const u=s+(t-s)*(e+.5)/4,p=on(u,h-.3);k.cone(p[0],p[2],.14,0,p[1],p[1]+.42,4,{under:false,over:false})}
        bar(on(s,1.35),on(t,1.35),.15)
      }
    }})
  }
  /** Places along a line every `step` metres: [x, z, outward x, outward z, way]; outwards lies towards the bearing `front`. */
  function walk(line,step,front){
    const s=[0];for(let i=1;i<line.length;i++)s.push(s[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
    const L=s.at(-1),fx=Math.sin(front/57.2958),fz=-Math.cos(front/57.2958),on=d=>{const e=Math.max(0,Math.min(L,d));let i=1;while(i<line.length-1&&s[i]<e)i++;const t=(e-s[i-1])/(s[i]-s[i-1]||1),[a,b]=[line[i-1],line[i]];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
    const m=Math.max(1,Math.ceil(L/step)),a=line[0],b=line.at(-1),flip=-(b[1]-a[1])*fx+(b[0]-a[0])*fz<0?-1:1
    return Array.from({length:m+1},(_,i)=>{const d=L*i/m,p=on(d-3),q=on(d+3),c=on(d),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [(c[0]*2+p[0]+q[0])/4,(c[1]*2+p[1]+q[1])/4,-(q[1]-p[1])/l*flip,(q[0]-p[0])/l*flip,d]})
  }
  /** A bank with or without a trench along a line. profile: [metres outwards, height, colour]; skip(x, z): places left out. */
  function strip(line,profile,{step=10,front=270,skip=()=>false}={}){
    const at_=(r,[o,h,ink],e)=>({p:[r[0]+r[2]*o,G(r[0]+r[2]*o,r[1]+r[3]*o)+(h>.2?h*e:h),r[1]+r[3]*o],ink})
    loose('#8a744f',TURF,()=>{const rows=walk(line,step,front);for(let i=1;i<rows.length;i++){const [a,b]=[rows[i-1],rows[i]];if(skip((a[0]+b[0])/2,(a[1]+b[1])/2))continue;const ea=i===1?.1:1,eb=i===rows.length-1?.1:1;for(let j=1;j<profile.length;j++){const q=[at_(a,profile[j-1],ea),at_(a,profile[j],ea),at_(b,profile[j],eb),at_(b,profile[j-1],eb)];face(q.map(s=>s.p),q.map(s=>s.ink))}}})
  }
  /** A ribbon on the ground for a way. */
  function way(line,w,{lift=.2,step=12,skip=()=>false}={}){
    const rows=walk(line,step,0),y=(x,z)=>G(x,z)+lift+Math.max(0,Math.hypot(x,z)-1250)*.0009,p=(r,s)=>{const x=r[0]+r[2]*s*w/2,z=r[1]+r[3]*s*w/2;return [x,y(x,z),z]}
    for(let i=1;i<rows.length;i++){const [a,b]=[rows[i-1],rows[i]];if(skip((a[0]+b[0])/2,(a[1]+b[1])/2))continue;const q=[p(a,1),p(a,-1),p(b,-1),p(b,1)],up=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2])>0;k.quad(...(up?q:q.reverse()),up?[[0,a[4]],[w,a[4]],[w,b[4]],[0,b[4]]]:[[0,b[4]],[w,b[4]],[w,a[4]],[0,a[4]]])}
  }
  /** Earth heaped on a rectangle, with sloping sides. */
  const heap=(f,l,w,y0,y1,{out=1.2,ink='#7c8a4e',sink=.8}={})=>loose(ink,TURF,()=>k.solid(rect(f,l,w),y0-sink,y1,{out:out*(1+sink/Math.max(.5,y1-y0)),under:false}))
  /** A thin bar of three sides, without ends. */
  const bar=(a,b,w)=>{const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d)||1,u=d.map(v=>v/l),h=Math.hypot(u[0],u[2]),s=h>.05?[-u[2]/h,0,u[0]/h]:[1,0,0],t=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]],q=(p,i)=>{const c=Math.cos(i*2.0944)*w*.58,e=Math.sin(i*2.0944)*w*.58;return p.map((v,j)=>v+s[j]*c+t[j]*e)};for(let i=0;i<3;i++)k.quad(q(a,i+1),q(a,i),q(b,i),q(b,i+1),[[0,0],[0,w],[l,w],[l,0]])}
  /** A gun on wheels, its muzzle towards the bearing. */
  function gun(x,z,y,bearing,{ink='#5b6350',iron='#4a4336',size=1}={}){
    const f=frame(x,z,bearing),p=(a,b,h)=>{const [u,v]=at(f,a*size,b*size);return [u,y+h*size,v]},rod=rows=>k.sweep(rows.map(([a,r])=>Array.from({length:6},(_,i)=>{const t=i/6*6.2832;return p(a,Math.cos(t)*r,1.12+a*.09+Math.sin(t)*r)})))
    loose(iron,IRON,()=>rod([[-.75,.06],[-.66,.16],[-.1,.155],[1.15,.1],[1.28,.125]]))
    loose(ink,WOOD,()=>{
      for(const s of [-1,1])k.beam(p(.12,s*.2,1.05),p(-1.1,s*.16,.5),.09*size,.26*size)
      bar(p(-1,0,.55),p(-2.35,0,.12),.28*size);bar(p(0,-.85,.72),p(0,.85,.72),.15*size)
      for(const s of [-1,1]){const n=9,o=s*.78,q=(i,r,b)=>{const t=i/n*6.2832;return p(Math.cos(t)*r,o+b,.72+Math.sin(t)*r)}
        for(let i=0;i<n;i++){both(q(i,.72,0),q(i+1,.72,0),q(i+1,.6,0),q(i,.6,0));k.quad(q(i+1,.72,-.05),q(i,.72,-.05),q(i,.72,.05),q(i+1,.72,.05))}
        for(let i=0;i<4;i++)bar(q(i*n/8,.62,0),q((i+4)*n/8,.62,0),.06*size)}
    })
  }
  /** A mortar on its low bed. */
  function mortar(x,z,y,bearing){
    const f=frame(x,z,bearing),p=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]}
    loose('#6b5a42',WOOD,()=>{for(const s of [-.32,.32])k.beam(p(-.8,s,.22),p(.7,s,.22),.18,.4)})
    loose('#4a4336',IRON,()=>k.sweep([[-.4,.12],[-.3,.26],[.35,.26],[.38,.2]].map(([d,r])=>Array.from({length:8},(_,i)=>{const t=i/8*6.2832,b=Math.cos(t)*r,e=Math.sin(t)*r;return p(d*.62-e*.78,b,.55+d*.78+e*.62)}))))
  }
  /** A soldier with cap and rifle. ready: he aims; pick: a spade in place of the rifle. */
  function soldier(x,z,bearing,{y=G(x,z),coat='#29324a',legs='#5d6b86',cap='#1f2433',band='#8c3030',ready=false,pick=false}={}){
    const f=frame(x,z,bearing),p=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]}
    loose(legs,CLOTH,()=>{for(const s of [-.1,.1])bar(p(s*.6,s,0),p(0,s,.85),.18)})
    loose(coat,CLOTH,()=>{k.cone(x,z,.25,.16,y+.62,y+1.02,5,{under:false,over:false});k.cone(x,z,.17,.2,y+1.02,y+1.46,5,{under:false});bar(p(.02,-.24,1.4),p(.24,-.12,1.08),.12);bar(p(.02,.24,1.4),p(ready?.4:.2,.1,ready?1.34:1),.12)})
    loose('#c9a184',PLAIN,()=>k.cone(x,z,.085,.1,y+1.46,y+1.64,5,{under:false,over:false}))
    loose(cap,CLOTH,()=>k.cone(x,z,.112,.095,y+1.63,y+1.76,5,{under:false}));loose(band,CLOTH,()=>k.cone(x,z,.118,.118,y+1.62,y+1.67,5,{under:false,over:false}))
    loose(pick?'#8a7450':'#4a3524',WOOD,()=>ready?bar(p(-.1,.06,1.4),p(1.25,.02,1.48),.06):bar(p(.24,.16,.05),p(.16,.24,1.75),.055))
  }
  /** A flag; paint(u, v) gives the colour of a square of the cloth, u and v from 0 to 1. */
  function flag(x,z,y,{high=9,wide=3.2,wind=75,paint,cols=[0,1],lines=[0,1],swallow=false}={}){
    loose('#e4e0d4',PLAIN,()=>k.cone(x,z,.09,.05,y-.5,y+high,6))
    const f=frame(x,z,wind),h=wide*.72,top=y+high-.15,p=(u,v)=>{const [a,b]=at(f,.05+u*wide,Math.sin(u*7)*.16*u);return [a,top-h+v*h-u*u*.4,b]},cut=(u,v)=>swallow&&u>.99?[.62+.38*Math.abs(v-.5)*2,v]:[u,v]
    for(let i=1;i<cols.length;i++)for(let j=1;j<lines.length;j++)loose(paint((cols[i-1]+cols[i])/2,(lines[j-1]+lines[j])/2),PLAIN,()=>both(p(...cut(cols[i-1],lines[j-1])),p(...cut(cols[i],lines[j-1])),p(...cut(cols[i],lines[j])),p(...cut(cols[i-1],lines[j]))))
  }
  const dannebrog=(x,z,y,o)=>flag(x,z,y,{swallow:true,cols:[0,.3,.44,.62,.99999],lines:[0,.42,.58,1],paint:(u,v)=>u>.3&&u<.44||v>.42&&v<.58?'#f3f0e8':'#b3202c',...o})
  const prussian=(x,z,y,o)=>flag(x,z,y,{cols:[0,.36,.45,.55,.64,1],lines:[0,.12,.34,.47,.62,.76,.88,1],paint:(u,v)=>v<.12||v>.88||Math.abs(u-.5)<.05&&v>.34&&v<.76||Math.abs(u-.5)<.14&&v>.47&&v<.62?'#24252a':'#efece2',...o})
  /** A shell hole: a low ring of earth around a dark pit. */
  const crater=(x,z,r,i=0,y=G(x,z))=>loose(['#8d7550','#9a8258','#7e6846'][i%3],CLOTH,()=>{const a=chance(i)*60,c=j=>(j/7*360+a)/57.2958,q=(j,s,h)=>[x+Math.sin(c(j))*r*s,y+h,z-Math.cos(c(j))*r*s];for(let j=0;j<7;j++){k.quad(q(j+1,1.7,.02),q(j,1.7,.02),q(j,.95,.3*Math.min(1,r)),q(j+1,.95,.3*Math.min(1,r)));const t=[q(j+1,.95,.3*Math.min(1,r)),q(j,.95,.3*Math.min(1,r)),[x,y+.06,z]];k.tri(...t,[[0,0,'#7a6443'],[0,0,'#7a6443'],[0,0,'#4d3f2c']])}})
  /** A bomb-proof blockhouse: upright timbers under a thick roof of earth. state: 'whole', 'burnt' or 'hit'. */
  function blockhouse(f,l,w,y,{state='whole',ink='#6f5b41',earth='#7c8a4e',high=2.1}={}){
    const c=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]},timber=state==='burnt'?'#2e2822':ink
    loose(timber,TIMBER,()=>{k.box(f,l,w,y-.3,y+high,{under:false});for(const s of [-1,1])for(let a=-l/2;a<=l/2+.01;a+=l/Math.round(l/1.5))k.beam(c(a,s*(w/2+.06),-.2),c(a,s*(w/2+.06),high+.1),.3)})
    loose('#17130f',DARK,()=>{for(const s of [-1,1])for(let a=-l/2+1;a<l/2-1;a+=2.4){const q=[c(a,s*(w/2+.22),1.25),c(a+.8,s*(w/2+.22),1.25),c(a+.8,s*(w/2+.22),1.45),c(a,s*(w/2+.22),1.45)];both(...q)}both(c(l/2+.2,-.6,0),c(l/2+.2,.6,0),c(l/2+.2,.6,1.9),c(l/2+.2,-.6,1.9))})
    if(state==='whole'){heap(f,l+1.4,w+1.4,y+high,y+high+.8,{ink:earth,out:.1,sink:.05});heap(f,l-1,w-2.2,y+high+.8,y+high+1.5,{ink:earth,out:1.1,sink:.02});return}
    if(state==='hit'){for(const s of [-1,1])heap(frame(...at(f,s*l*.3,0),f.turn),l*.4,w+1,y+high,y+high+1.1,{ink:earth,out:.5,sink:.05})}
    loose(timber,TIMBER,()=>{for(let i=0;i<(state==='burnt'?16:9);i++){const a=(chance(i+l)-.5)*l*(state==='burnt'?1:.35),b=(chance(i*3+l)-.5)*w,e=chance(i*7)*2-1;k.beam(c(a,b,high-.4),c(a+e*2.6,b+(chance(i*5)-.5)*4,high+chance(i*2)*1.9),.26)}})
  }
  /** A magazine under earth with a door between slanting timbers. */
  function magazine(f,y,{ink='#7c8a4e',l=6.4,w=5.2,h=2.6}={}){
    const c=(a,b,q)=>{const [u,v]=at(f,a,b);return [u,y+q,v]};heap(f,l-2,w-2,y,y+h,{ink,out:1.5})
    loose('#66543c',WOOD,()=>{for(const s of [-1,1])k.beam(c(l/2+.4,s*1.15,-.1),c(l/2-.1,s*.32,2.3),.24);k.beam(c(l/2-.1,-.5,2.3),c(l/2-.1,.5,2.3),.26);both(c(l/2+.2,-.7,0),c(l/2+.2,.7,0),c(l/2-.05,.42,1.9),c(l/2-.05,-.42,1.9))})
  }
  /** A basket of wicker filled with earth. */
  const gabion=(x,z,y,h=1)=>{loose('#8b7450',WOOD,()=>k.cone(x,z,.3,.33,y-.1,y+h,7,{under:false,over:false}));loose('#6f5c3e',CLOTH,()=>{const n=7,p=j=>[x+Math.sin(j/n*6.2832)*.33,y+h-.04,z-Math.cos(j/n*6.2832)*.33];k.polygon(Array.from({length:n},(_,j)=>p(n-j)))})}
  /** A battery: earth between embrasures, guns or mortars behind it. */
  function battery(x,z,bearing,{guns=4,mortars=false,ink='#927b54',green=false,men,rolled}={}){
    const f=frame(x,z,bearing+90),step=5.6,wide=guns*step,y=(a,b)=>G(...at(f,a,b)),earth=green?'#7a8a4c':ink
    // In this frame a runs along the bank and b away from the enemy.
    if(mortars)heap(frame(...at(f,0,-2.6),f.turn),wide+2,2.6,y(0,-2.6),y(0,-2.6)+2,{ink:earth,out:1.6})
    else for(let i=0;i<=guns;i++){const end=i===0||i===guns,a=-wide/2+i*step,g=frame(...at(f,a,-3),f.turn);heap(g,end?2.4:3,3,y(a,-3),y(a,-3)+1.95,{ink:earth,out:.95});if(i<guns){const m=frame(...at(f,a+step/2,-3),f.turn);heap(m,2.2,3.4,y(a+step/2,-3),y(a+step/2,-3)+.72,{ink:earth,out:.5})}}
    for(const s of [-1,1])heap(frame(...at(f,s*(wide/2+1.4),1.2),f.turn),2.2,6.5,y(s*wide/2,1),y(s*wide/2,1)+1.8,{ink:earth,out:1})
    for(let i=0;i<guns;i++){const a=-wide/2+(i+.5)*step,q=at(f,a,1),h=y(a,1)
      loose('#8a7453',WOOD,()=>k.box(frame(...at(f,a,1.4),f.turn),2.6,4.4,h-.3,h+.12,{under:false}))
      if(mortars)mortar(...q,h+.12,bearing);else{gun(...q,h+.12,bearing,{ink:green?'#7d3a2c':'#56606a',...rolled});for(const s of [-1,1])gabion(...at(f,a+s*1.45,-1),y(a,-1),1.5)}
      if(men){soldier(...at(f,a-1.1,1.6),bearing+90,{y:h+.1,...men});soldier(...at(f,a+1.1,2.4),bearing-70,{y:h+.1,...men})}
    }
    if(guns>2)magazine(frame(...at(f,wide*.2,10),bearing+180),y(wide*.2,10),{ink:earth,h:1.9,l:5,w:4.4})
  }
  return {loose,both,bar,face,body,palisade,walk,strip,way,heap,gun,mortar,soldier,flag,dannebrog,prussian,crater,blockhouse,magazine,gabion,battery}
}
