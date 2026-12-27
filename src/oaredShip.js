import * as T from 'three'

// Ships of oars from Salamis to Myeongnyang, and the galleons that fought beside the last of them. The bow points to +x, starboard is +z, the water lies at y 0.
// Built from published measurements (docs/battles.md, "Ships of oars"), typical ships of each kind and not surveys. src/shipModel.js draws them with its own shader.
// Surface 6 is planked wood in its own colour, 7 planked wood in the colours of the fleet: `hull`, `first`, `second` or `chequer`. Role 12 is an oar, which turns about the point in aHome.
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const mix=(a,b,k)=>a+(b-a)*k
const coat={hull:[0,0,0],first:[.4,0,0],second:[.7,0,0],chequer:[1,0,0]}
const wood=[.42,.27,.12],dark=[.07,.055,.045],iron=[.03,.03,.032],bronze=[.42,.25,.07],gold=[.6,.42,.1],skin=[.45,.28,.18]

/** Pens for one model: they collect triangles and ropes and hand them over in the form that shipModel.js reads. */
function workshop(detail){
  const pos=[],nor=[],uv=[],col=[],id=[],home=[],bill=[],index=[],rope=[],ropeCol=[],ropeId=[]
  let pen={surface:0,mast:0,role:0,slot:0,colour:[1,1,1],home:null}
  const using=(next,draw)=>{const old=pen;pen={...pen,...next};draw();pen=old}
  // The guns with what shipModel.js wants to know of them. Those that point ahead or to the side can run in, by role 15 and 14.
  const guns=[]
  function gun(a,b,r0,r1){
    const [x,y,z]=[0,1,2].map(i=>b[i]-a[i]),long=Math.hypot(x,y,z),role=x/long>.9?15:Math.abs(z)/long>.9?14:0
    using({role,home:a},()=>spar(a,b,r0,r1,6));guns.push({at:b,way:[x/long,y/long,z/long],cal:r1*.9,home:a})
  }
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const unit=a=>{const l=Math.hypot(...a);return l<1e-9?[0,1,0]:a.map(v=>v/l)}
  function vertex(p,n,t=[p[0],p[1]],away=pen.home||[0,0,0],billow=0){
    pos.push(...p);nor.push(...n);uv.push(...t);col.push(...pen.colour);id.push(pen.surface,pen.mast,pen.role,pen.slot);home.push(...away);bill.push(billow)
    return pos.length/3-1
  }
  /** A curved sheet; out is a direction that its front faces. */
  function sheet(nu,nv,at,out){
    const first=pos.length/3
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,e=.01,p=at(u,v)
      let n=p.n||unit(cross(sub(at(Math.min(1,u+e),v).p,at(Math.max(0,u-e),v).p),sub(at(u,Math.min(1,v+e)).p,at(u,Math.max(0,v-e)).p)))
      if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=n.map(q=>-q)
      vertex(p.p,n,p.uv,p.home,p.billow)
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=first+j*(nu+1)+i,b=a+nu+1;index.push(a,b,a+1,a+1,b,b+1)}
  }
  function quad(a,b,d,e,out){
    let n=unit(cross(sub(b,a),sub(e,a)))
    if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=n.map(q=>-q)
    const flat=Math.abs(n[1])>.8,k=[a,b,d,e].map(p=>vertex(p,n,flat?[p[0],p[2]]:Math.abs(n[0])>.8?[p[2],p[1]]:[p[0],p[1]]))
    index.push(k[0],k[1],k[2],k[0],k[2],k[3])
  }
  /** A box with its foot at y; the top may be narrower, and lean by dx. */
  function box([x,y,z],[a,h,b],narrow=1,dx=0){
    const p=(i,j,k)=>[x+i*a/2*(j?narrow:1)+j*dx,y+j*h,z+k*b/2*(j?narrow:1)]
    quad(p(-1,0,1),p(1,0,1),p(1,1,1),p(-1,1,1),[0,0,1]);quad(p(1,0,-1),p(-1,0,-1),p(-1,1,-1),p(1,1,-1),[0,0,-1])
    quad(p(1,0,1),p(1,0,-1),p(1,1,-1),p(1,1,1),[1,0,0]);quad(p(-1,0,-1),p(-1,0,1),p(-1,1,1),p(-1,1,-1),[-1,0,0]);quad(p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1),[0,1,0])
  }
  function spar(a,b,r0,r1,sides=detail>1?7:detail?5:3){
    const axis=unit(sub(b,a)),s=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),t=cross(axis,s),first=pos.length/3
    for(const [p,r] of [[a,r0],[b,r1]])for(let i=0;i<=sides;i++){
      const w=i/sides*Math.PI*2,n=s.map((v,k)=>v*Math.cos(w)+t[k]*Math.sin(w))
      vertex(p.map((v,k)=>v+n[k]*r),n)
    }
    for(let i=0;i<sides;i++){const k=first+i,m=k+sides+1;index.push(k,m,k+1,k+1,m,m+1)}
  }
  /** A bent spar through several points. */
  const bend=(points,r0,r1,sides)=>points.slice(1).forEach((p,i)=>spar(points[i],p,mix(r0,r1,i/(points.length-1)),mix(r0,r1,(i+1)/(points.length-1)),sides))
  function blob([x,y,z],[a,b,d],n=6){
    sheet(n,Math.max(3,n-2),(u,v)=>{const p=u*Math.PI*2,q=(v-.5)*Math.PI,w=[Math.cos(q)*Math.cos(p),Math.sin(q),-Math.cos(q)*Math.sin(p)];return {p:[x+a*w[0],y+b*w[1],z+d*w[2]],n:w}})
  }
  const line=(a,b)=>{for(const p of [a,b]){rope.push(...p);ropeCol.push(...pen.colour);ropeId.push(5,pen.mast,pen.role,pen.slot)}}
  function finish(pivots){
    // Wind every triangle to match its normals, so that front and back faces are told apart.
    for(let i=0;i<index.length;i+=3){
      const at=k=>pos.slice(3*index[i+k],3*index[i+k]+3),face=cross(sub(at(1),at(0)),sub(at(2),at(0)))
      let same=0
      for(let k=0;k<3;k++)for(let j=0;j<3;j++)same+=face[j]*nor[3*index[i+k]+j]
      if(same<0)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    }
    const make=list=>{const g=new T.BufferGeometry();for(const [name,array,size,Kind=Float32Array,norm=false] of list)g.setAttribute(name,new T.BufferAttribute(new Kind(array),size,norm));return g}
    const bytes=list=>list.map(v=>Math.round(Math.max(0,Math.min(1,v))*255))
    const mesh=make([['position',pos,3],['normal',nor,3],['uv',uv,2],['aColour',bytes(col),3,Uint8Array,true],['aId',id,4,Uint8Array],['aHome',home,3],['aBillow',bill,1]])
    mesh.setIndex(index)
    return {mesh,lines:rope.length?make([['position',rope,3],['aColour',bytes(ropeCol),3,Uint8Array,true],['aId',ropeId,4,Uint8Array]]):null,pivots,guns}
  }
  return {using,sheet,quad,box,spar,gun,bend,blob,line,finish}
}

/** Lines of a hull: s runs from -.5 at the stern to .5 at the bow, keel and top give heights in metres. */
export function lines({L,B,keel,top,bow=[.1,2,.8],stern=[-.15,2,.1],blunt=0,full=.5,flare=0,rake=0,aft=0}){
  const plan=s=>s>bow[0]?blunt+(1-blunt)*(1-((s-bow[0])/(.5-bow[0]))**bow[1])**bow[2]:s<stern[0]?1-(1-stern[2])*((stern[0]-s)/(.5+stern[0]))**stern[1]:1
  const section=v=>(1-(1-Math.min(1,v/full))**2.2)**.55+Math.max(0,v-full)/(1-full)*flare
  const half=(s,y)=>{const a=keel(s),b=top(s);return B/2*Math.max(0,plan(Math.max(-.5,Math.min(.5,s))))*section(Math.max(0,Math.min(1,(y-a)/(b-a||1))))}
  const x=(s,y)=>s*L+rake*Math.max(0,y)*smooth(.3,.5,s)-aft*Math.max(0,y)*smooth(-.35,-.5,s)
  return {half,x,point:(s,y,side)=>[x(s,y),y,side*half(s,y)]}
}
/** One strake of the side between two lines of height. */
function strake(w,h,n,rows,low,high,from=-.5,to=.5,out=0){
  for(const side of [1,-1])w.sheet(n,rows,(u,v)=>{
    // Finer towards the ends, where the hull curves.
    const k=u-.12*Math.sin(u*2*Math.PI)*-1*(to-from>.8?1:0),s=mix(from,to,Math.max(0,Math.min(1,k-(to-from>.8?.24*Math.sin(u*2*Math.PI):0)))),y=mix(low(s),high(s),v),p=h.point(s,y,side)
    return {p:[p[0],p[1],p[2]+side*out],uv:[p[0],y]}
  },[0,.1,side])
}
/** A deck from side to side, or two strips beside an opening. */
function deck(w,h,n,y,from,to,{wide,open=0,surface=3,colour=[1,1,1],inset=.05}={}){
  w.using({surface,colour},()=>{
    const edge=s=>wide?(typeof wide==='function'?wide(s):wide):Math.max(0,h.half(s,y(s))-inset)
    for(const side of open?[1,-1]:[0])for(let i=0;i<n;i++){
      const a=mix(from,to,i/n),b=mix(from,to,(i+1)/n),p=[h.x(a,y(a)),y(a)],q=[h.x(b,y(b)),y(b)],l=side?side*open:-edge(a),m=side?side*open:-edge(b)
      w.quad([p[0],p[1],l],[q[0],q[1],m],[q[0],q[1],side?side*Math.max(open,edge(b)):edge(b)],[p[0],p[1],side?side*Math.max(open,edge(a)):edge(a)],[0,1,0])
    }
  })
}
/** Oars of one level on both sides. Every oar turns about its thole and hides when the ship has suffered. */
function bank(w,detail,{n,from,to,L,y,z,long,inside=.3,thick=.05,blade=[1,.2],reach=.25,skip=1}){
  for(const side of [1,-1])for(let i=0;i<n;i+=detail?1:skip){
    const x=mix(from,to,n>1?i/(n-1):0)*L,ty=typeof y==='function'?y(x/L):y,tz=typeof z==='function'?z(x/L):z,out=long*(1-inside),drop=ty+reach,run=Math.sqrt(Math.max(1,out*out-drop*drop))
    const tip=[x,-reach,side*(tz+run)],neck=blade[0]/out,at=k=>[x,mix(ty,-reach,k),side*(tz+run*k)],butt=[x,ty+drop/run*Math.min(long*inside,tz*.8),side*(tz-Math.min(long*inside,tz*.8))]
    w.using({role:12,home:[x,ty,side*tz],colour:[.5,.36,.18],surface:0},()=>{
      if(detail>1){w.spar(butt,at(1-neck),thick,thick*.7,3);w.quad(...[[-1,1-neck*1.1],[1,1-neck*1.1],[1.25,1],[-1.25,1]].map(([q,k])=>{const p=at(k);return [p[0]+q*blade[1]/2,p[1],p[2]]}),[0,1,0])}
      else{const wide=detail?thick*1.7:thick*3.2,a=at(0),b=at(1-neck),c=tip;w.quad([a[0]-wide,a[1],a[2]],[a[0]+wide,a[1],a[2]],[b[0]+wide,b[1],b[2]],[b[0]-wide,b[1],b[2]],[0,1,0]);w.quad([b[0]-blade[1]/2,b[1],b[2]],[b[0]+blade[1]/2,b[1],b[2]],[c[0]+blade[1]/2,c[1],c[2]],[c[0]-blade[1]/2,c[1],c[2]],[0,1,0])}
    })
  }
}
let seed=17
const random=()=>(seed=seed*16807%2147483647)/2147483647
/** A man of three boxes; what he carries is up to the caller. */
function man(w,detail,[x,y,z],coatColour,{sit=false,helm}={}){
  const h=sit?.55:.85
  if(detail<2){w.using({surface:0,colour:coatColour},()=>w.box([x,y,z],[.4,sit?.9:1.6,.42],.7));return}
  w.using({surface:0,colour:skin},()=>{if(!sit)w.box([x,y,z],[.24,h,.34]);w.box([x,y+(sit?.6:1.42),z],[.2,.24,.2],.85)})
  w.using({surface:0,colour:coatColour},()=>w.box([x,y+(sit?0:.68),z],[.32,sit?.62:.76,.5],.86))
  if(helm)w.using({surface:0,colour:helm},()=>w.box([x,y+(sit?.78:1.58),z],[.25,.16,.25],.55))
}
/** Soldiers in rows on a deck: arms are 'spear', 'bow', 'gun' or 'sword', shield 'round', 'long' or none. */
function soldiers(w,detail,{n,from,to,L,y,wide,colours,helm,shield,arms='spear',clear=[]}){
  seed=17+n*31
  for(let i=0;i<n*(detail>1?1:.6);i++){
    const s=mix(from,to,random()),z=(random()*2-1)*(typeof wide==='function'?wide(s):wide),x=s*L,level=y(s),c=colours[Math.floor(random()*colours.length)]
    if(clear.some(([a,b])=>s>a&&s<b))continue
    man(w,detail,[x,level,z],c,{helm})
    if(detail<2)continue
    const side=z<0?-1:1
    if(shield==='round')w.using({surface:7,colour:random()<.5?coat.first:coat.second},()=>w.blob([x+.05,level+1.05,z+side*.34],[.42,.42,.07],8))
    if(shield==='long')w.using({surface:7,colour:random()<.6?coat.first:coat.second},()=>w.box([x+.05,level+.45,z+side*.34],[.6,1.05,.08]))
    w.using({surface:0,colour:arms==='gun'?dark:wood},()=>{
      if(arms==='spear'||arms==='mixed'&&i%2)w.spar([x+.22,level+.1,z+side*.2],[x+.3,level+2.5,z+side*.25],.022,.018,3)
      else if(arms==='gun'||arms==='mixed')w.spar([x-.1,level+1.1,z],[x+.15,level+1.35,z+side*1.1],.03,.025,3)
      else if(arms==='bow')w.bend([[x+.1,level+.6,z+side*.35],[x+.1,level+1.15,z+side*.55],[x+.1,level+1.75,z+side*.35]],.02,.02,3)
    })
  }
}
/** A square sail under its yard. shape gives half widths at head and foot. The sail is hauled up to the yard as slot goes to 0. */
function square(w,detail,{x,high,low,head,foot,slot,mast,role,depth=.17,thick=.16,mark=false}){
  const height=high-low,nu=[2,5,9][detail],nv=[2,4,7][detail]
  w.using({mast,role,surface:0,colour:dark},()=>{w.spar([x-.12,high+.12,0],[x-.12,high+.12,head*1.06],thick,thick*.5);w.spar([x-.12,high+.12,-head*1.06],[x-.12,high+.12,0],thick*.5,thick)})
  w.using({surface:4,mast,role,slot,colour:[1,mark?0:1,1]},()=>w.sheet(nu,nv,(u,v)=>{
    const k=1-u*2,y=high-height*v+.08*height*(1-k*k)*v*v,half=head+(foot-head)*v,billow=depth*height*(1-k*k*.8)*Math.sin(Math.PI*(.06+.8*v))
    return {p:[x+billow,y,k*half],uv:[k*half,height*v],home:[-billow,high-y-.2-.25*(1-k*k)*v,0],billow}
  }))
}
/** A lateen sail on its long yard, which hangs beside the mast. at is the point where yard and mast meet. */
function lateen(w,detail,{x,at,long,angle=.72,clew,mast,thick=.16,share=.42,side=.4}){
  const c=Math.cos(angle),s=Math.sin(angle),yard=k=>[x-(k-share)*long*c,at+(k-share)*long*s,side],nu=[3,6,10][detail],nv=[2,4,6][detail]
  w.using({mast,role:1,surface:0,colour:dark},()=>{w.spar(yard(0),yard(.5),thick*.7,thick);w.spar(yard(.5),yard(1),thick,thick*.35)})
  w.using({surface:4,mast,role:1,slot:6,colour:[1,1,1]},()=>w.sheet(nu,nv,(u,v)=>{
    const g=.03+.94*u,a=yard(g),p=[mix(a[0],clew[0],v),mix(a[1],clew[1],v)-.6*Math.sin(Math.PI*u)*v,side]
    return {p,uv:[u*long,v*12],home:[a[0]-p[0],a[1]-p[1]-.2,0],billow:1.3*Math.sin(Math.PI*u*.9)*Math.sin(Math.PI*(.1+.75*v)),n:[0,0,1]}
  }))
}
const steering=(w,x,y,z,long=5)=>w.using({surface:0,colour:[.45,.32,.16]},()=>{for(const side of [1,-1]){w.spar([x+.9,y+1.2,side*(z-.3)],[x-.9,-.2,side*(z+.35)],.08,.08,4);w.quad([x-.7,.3,side*(z+.3)],[x-.1,.1,side*(z+.3)],[x-.8,-long*.3,side*(z+.5)],[x-1.4,-long*.27,side*(z+.5)],[0,0,side])}})
const roofed=(w,[x,y,z],[a,b],high,eave=.5)=>{
  const p=(i,k,q)=>[x+i*(a/2+eave)*(1-q),y+high*q,z+k*(b/2+eave)*(1-q)],r=.55
  for(const [i,k,u,v] of [[1,1,-1,1],[-1,-1,1,-1],[1,-1,1,1],[-1,1,-1,-1]])w.quad(p(i,k,0),p(u,v,0),p(u,v,r),p(i,k,r),[i+u,1,k+v])
  w.quad(p(1,1,r),p(-1,1,r),p(-1,-1,r),p(1,-1,r),[0,1,0])
}

// Warships of antiquity ---------------------------------------------------------------
function ancient(c,detail){
  const w=workshop(detail),{L,B,deckAt,wide,box:boxed}=c,D=c.D||1.1,n=[12,24,44][detail]
  const keel=s=>-D+(s<-.28?((-.28-s)/.22)**2.1*(D+c.high*.95):0)+(s>.38?((s-.38)/.12)**2*.35:0)
  const top=s=>c.high+(s<-.27?((-.27-s)/.23)**1.7*(c.rise||2.3):0)+(s>.36?((s-.36)/.14)**2*.8:0)
  const h=lines({L,B,keel,top,bow:[.12,2.2,.75],stern:[-.12,2,.12],full:.62}),wale=s=>mix(keel(s),top(s),.72)
  w.using({surface:7,colour:coat.hull},()=>strake(w,h,n,[3,5,8][detail],keel,top))
  if(detail)w.using({surface:7,colour:coat.first},()=>strake(w,h,n,1,s=>wale(s),s=>wale(s)+.24,-.5,.5,.05))
  // Deck, open along the middle on the lighter Greek ships
  const y=s=>deckAt+Math.max(0,top(s)-c.high)*.8
  deck(w,h,[8,14,24][detail],y,-.4,.42,{wide:s=>Math.max(.3,wide*Math.min(1,h.half(s,top(s))/(B/2)*1.25)),open:c.open||0})
  w.using({surface:0,colour:[.05,.035,.025]},()=>deck(w,h,8,()=>Math.min(.4,c.high-.5),-.36,.4,{surface:0,colour:[.05,.035,.025]}))
  if(c.open)w.using({surface:3},()=>{for(const s of [-.4,.36])w.box([(s+.03)*L,deckAt-.08,0],[L*.075,.1,c.open*2.2])})
  const [from,to]=c.span,out=c.out
  if(boxed){
    // The oarbox: a closed side that stands out from the hull and carries the deck.
    w.using({surface:7,colour:coat.hull},()=>{for(const side of [1,-1]){
      const low=c.boxLow
      w.quad([from*L,low,side*out],[to*L,low,side*out],[to*L,deckAt,side*out],[from*L,deckAt,side*out],[0,0,side])
      w.quad([from*L,low,side*out],[to*L,low,side*out],[to*L-.6,low-.35,side*B*.42],[from*L+.6,low-.35,side*B*.42],[0,-1,0])
      w.quad([to*L,low,side*out],[to*L+1.6,low,side*B*.36],[to*L+1.6,deckAt,side*B*.36],[to*L,deckAt,side*out],[1,0,side*.3])
      w.quad([from*L,low,side*out],[from*L-1.2,low,side*B*.36],[from*L-1.2,deckAt,side*B*.36],[from*L,deckAt,side*out],[-1,0,side*.3])
      w.using({surface:3},()=>w.quad([from*L,deckAt,side*out],[to*L,deckAt,side*out],[to*L,deckAt,side*wide*.9],[from*L,deckAt,side*wide*.9],[0,1,0]))
    }})
    if(detail)for(const side of [1,-1]){
      w.using({surface:7,colour:coat.first},()=>{w.box([(from+to)/2*L,deckAt-.35,side*(out+.03)],[(to-from)*L,.3,.1]);w.box([(from+to)/2*L,c.boxLow,side*(out+.03)],[(to-from)*L,.18,.1])})
      // Shields and rail along the deck
      const k=detail>1?Math.round((to-from)*L/1.1):Math.round((to-from)*L/2.2)
      for(let i=0;i<k;i++){const x=mix(from,to,(i+.5)/k)*L;w.using({surface:7,colour:i%2?coat.first:coat.second},()=>c.shields==='round'?w.blob([x,deckAt+.55,side*out],[.5,.5,.09],8):w.box([x,deckAt+.05,side*out],[.8,.95,.09]))}
    }
  }else{
    // The outrigger on its brackets
    w.using({surface:0,colour:wood},()=>{for(const side of [1,-1]){
      w.box([(from+to)/2*L,c.rail-.1,side*out],[(to-from)*L,.2,.16])
      if(detail){w.box([to*L+.35,c.rail-.3,side*(out-.25)],[.7,.6,.8]);w.box([from*L-.2,c.rail-.2,side*(out-.35)],[.4,.4,1])
        const k=detail>1?30:14
        for(let i=0;i<=k;i++){const x=mix(from,to,i/k)*L,b=h.half(x/L,c.high);w.spar([x,c.rail,side*out],[x,deckAt,side*wide],.045,.04,3);if(detail>1)w.spar([x,c.rail-.1,side*out],[x,c.high-.7,side*b],.05,.05,3)}}
    }})
    if(c.shields&&detail){const k=detail>1?26:13;for(const side of [1,-1])for(let i=0;i<k;i++)w.using({surface:7,colour:i%2?coat.first:coat.second},()=>w.blob([mix(from,to,(i+.5)/k)*L,deckAt+.45,side*(wide+.1)],[.5,.5,.09],8))
      w.using({surface:0,colour:wood},()=>{for(const side of [1,-1])w.box([(from+to)/2*L,deckAt+.75,side*wide],[(to-from)*L,.07,.07])})}
    // Rowers of the highest level
    if(detail>1){const q=c.levels.at(-1);for(const side of [1,-1])for(let i=0;i<q.n;i++)man(w,2,[mix(q.from,q.to,i/(q.n-1))*L-.45,c.rail-.35,side*(out-.75)],[[.5,.44,.33],skin,[.36,.26,.17]][i%3],{sit:true})}
  }
  for(const q of c.levels){
    bank(w,detail,{L,thick:.05,blade:[.8,.22],skip:q===c.levels.at(-1)?1:99,...q})
    // Oar ports with their leather sleeves
    if(detail>1&&(boxed||q!==c.levels.at(-1)))w.using({surface:0,colour:[.02,.016,.013]},()=>{for(const side of [1,-1])for(let i=0;i<q.n;i++){const x=mix(q.from,q.to,i/(q.n-1))*L,z=boxed?out:h.half(x/L,q.y);w.blob([x,q.y,side*z],[.17,.17,.07],6)}})
  }
  // Ram with its three fins, the stem that curves up behind it, and the eyes
  const nose=.5*L
  w.using({surface:0,colour:bronze},()=>{
    const r=c.ram||1
    w.sheet(8,3,(u,v)=>{const a=u*Math.PI*2,k=1-.55*v;return {p:[nose-2.4+4.4*v*r,-.12+Math.sin(a)*.5*k*r,Math.cos(a)*.42*k*r]}},[1,0,0])
    for(const k of [-.28,0,.28])w.box([nose+1.75*r,-.17+k*r,0],[1.5*r,.09,.95*r],.8)
    w.box([nose+1.95*r,-.55*r,0],[.9*r,.9*r,.12])
    if(detail)w.blob([nose-.35,c.high*.72,0],[.9,.22,.2])
  })
  w.using({surface:7,colour:coat.hull},()=>w.bend([[nose-.7,-.3,0],[nose-.35,c.high*.6,0],[nose+.05,c.high+.7,0],[nose-.05,c.high+1.6,0],[nose-.7,c.high+2.2,0]],.24,.12,5))
  if(detail){
    w.using({surface:0,colour:gold},()=>w.blob([nose-.85,c.high+2.25,0],[.28,.28,.16]))
    for(const side of [1,-1]){const s=.435,ey=c.high*.72,p=h.point(s,ey,side);w.using({surface:0,colour:[.78,.74,.62]},()=>w.blob([p[0],ey,p[2]],[.62,.32,.09],8));w.using({surface:0,colour:[.03,.05,.09]},()=>w.blob([p[0]+.05,ey,p[2]+side*.05],[.2,.2,.08],8))}
    // Stern ornament of five feathers that curl over the helmsman
    const q=top(-.5),x=h.x(-.5,q)
    for(let i=0;i<5;i++){const r=(1.25+i*.3)*(c.fan||1);w.using({surface:7,colour:i%2?coat.first:coat.second},()=>w.bend(Array.from({length:detail>1?8:5},(_,k,)=>{const a=mix(3.55,1.35-i*.06,k/(detail>1?7:4));return [x+1.15+Math.cos(a)*r,q+.65+Math.sin(a)*r*1.15,0]}),.13,.07,4))}
    man(w,detail,[-.4*L,y(-.4),0],[.6,.56,.45])
    w.using({surface:0,colour:wood},()=>w.box([-.385*L,y(-.385),0],[.7,.55,.7]))
  }
  steering(w,-.41*L,c.high,h.half(-.41,c.high)+.15)
  const clear=(c.towers||[]).map(([s,a])=>[s-a/2/L-.01,s+a/2/L+.01])
  if(detail)soldiers(w,detail,{from:-.34,to:.36,L,y:s=>y(s)+.02,wide:wide*.8,helm:bronze,shield:'round',arms:'spear',colours:[[.5,.46,.36],[.4,.08,.05],[.34,.25,.15]],...c.men,clear})
  for(const [s,a,high] of c.towers||[]){
    const x=s*L,b=Math.min(a,wide*1.7),k=detail>1?4:3
    w.using({surface:7,colour:coat.second},()=>w.box([x,deckAt,0],[a,high,b],.94))
    w.using({surface:7,colour:coat.first},()=>{w.box([x,deckAt+high*.5,0],[a*1.0,.2,b*1.0]);if(detail)for(let i=0;i<k;i++)for(const side of [1,-1]){const u=mix(-.42,.42,i/(k-1));w.box([x+u*a,deckAt+high,side*b*.45],[a/k*.55,.8,.15]);w.box([x+side*a*.45,deckAt+high,u*b],[.15,.8,b/k*.55])}})
    if(detail){w.using({surface:0,colour:[.02,.016,.013]},()=>{for(const side of [1,-1]){w.box([x,deckAt+high*.55,side*b*.475],[.3,.7,.06]);w.box([x+side*a*.475,deckAt+high*.55,0],[.06,.7,.3])}});for(let i=0;i<3;i++)man(w,detail,[x+(i-1)*a*.25,deckAt+high,(i%2-.5)*b*.4],[.45,.1,.06],{helm:bronze})}
  }
  if(detail)for(const s of c.engines||[]){
    // An arrow engine on its stand
    const x=s*L
    w.using({surface:0,colour:wood},()=>{w.box([x,deckAt,0],[.6,1,.6],.5);w.spar([x-1.1,deckAt+1,0],[x+1.3,deckAt+1.3,0],.1,.09,4);for(const side of [1,-1])w.spar([x+.7,deckAt+1.25,side*.3],[x+.2,deckAt+1.25,side*1.3],.06,.04,4);w.box([x+.75,deckAt+.95,0],[.35,.6,.9])})
  }
  const pivots=[[0,0,0],[nose,c.high,0]]
  if(c.mast){
    const x=(c.mastAt??.06)*L,M=c.mast,role=5
    pivots.push([x,deckAt+1.6,M*.9])
    w.using({surface:0,colour:wood},()=>w.spar([x,deckAt-.4,0],[x,deckAt+1.8,0],.24,.24))
    w.using({surface:0,mast:2,role:1,colour:wood},()=>w.spar([x,deckAt+1.7,0],[x,M,0],.24,.13))
    square(w,detail,{x:x+.35,high:M*.9,low:deckAt+3,head:M*.52,foot:M*.5,slot:1,mast:2,role,depth:.15})
    if(detail)w.using({mast:2,role:1,colour:dark},()=>{for(const side of [1,-1])for(const d of [-3,-1.5,1.4])w.line([x+d,deckAt,side*wide*.95],[x,M*.9,0]);w.line([x,M,0],[.43*L,c.high+1,0]);w.line([x,M,0],[-.4*L,c.high+1,0])})
  }
  if(c.corvus){
    // The boarding bridge of the Romans, hoisted against its pole (Polybius 1.22)
    const x=.36*L,f=deckAt
    w.using({surface:0,colour:wood},()=>{w.spar([x,f-.3,0],[x,f+7.3,0],.16,.13);w.box([x,f+.05,0],[.9,.2,1.3])})
    w.using({surface:6,colour:[.36,.24,.12]},()=>{const a=[x-.3,f+.6],b=[x+1.9,f+10.6];for(const side of [1,-1]){w.quad([a[0],a[1],side*.6],[b[0],b[1],side*.6],[b[0]+.7,b[1]-.15,side*.6],[a[0]+.7,a[1]-.15,side*.6],[0,0,side])}w.quad([a[0],a[1],-.6],[a[0],a[1],.6],[b[0],b[1],.6],[b[0],b[1],-.6],[-1,.2,0])})
    w.using({surface:0,colour:iron},()=>w.spar([x+2,f+10.3,0],[x+3.3,f+10.1,0],.1,.02,4))
    if(detail)w.using({colour:dark},()=>w.line([x,f+7.2,0],[x+1.8,f+10.4,0]))
  }
  return w.finish(pivots)
}
// A round ship under one square sail, for horses and stores
function roundShip(c,detail){
  const w=workshop(detail),{L,B}=c,n=[10,18,30][detail]
  const keel=s=>-2+(Math.abs(s)>.3?((Math.abs(s)-.3)/.2)**2*2.3:0),top=s=>2.6+(2*s)**2*1.5,h=lines({L,B,keel,top,bow:[.02,2,.7],stern:[-.05,2.2,.05],full:.55})
  w.using({surface:7,colour:coat.hull},()=>strake(w,h,n,[3,5,8][detail],keel,top))
  w.using({surface:7,colour:coat.first},()=>strake(w,h,n,1,s=>top(s)-.4,s=>top(s)+.02,-.5,.5,.06))
  deck(w,h,[6,10,18][detail],s=>top(s)-.8,-.47,.46)
  w.using({surface:7,colour:coat.hull},()=>{for(const e of [1,-1])w.bend([[e*L*.48,1,0],[e*L*.515,3.6,0],[e*L*.5,e>0?4.6:6.2,0],[e*L*.47,e>0?5:7,0]],.25,.1,5)})
  steering(w,-.42*L,2.8,h.half(-.4,2.6)+.1)
  if(detail){w.using({surface:6,colour:[.3,.19,.09]},()=>w.box([-.36*L,2.2,0],[3.2,2,B*.45]));for(let i=0;i<(c.horses||0);i++)w.using({surface:0,colour:[[.2,.1,.05],[.32,.2,.1],[.1,.08,.07]][i%3]},()=>{const x=(-.2+i*.075)*L,z=i%2?1.2:-1.2;w.box([x,1.9,z],[1.6,1.1,.55],.9);w.box([x+.95,2.7,z],[.5,1,.3],.7,.35)})}
  const x=.05*L,M=c.mast
  w.using({surface:0,colour:wood},()=>w.spar([x,1.4,0],[x,3.6,0],.26,.26))
  w.using({surface:0,mast:2,role:1,colour:wood},()=>w.spar([x,3.5,0],[x,M,0],.26,.14))
  square(w,detail,{x:x+.4,high:M*.9,low:4.6,head:M*.5,foot:M*.48,slot:1,mast:2,role:5})
  if(detail)w.using({mast:2,role:1,colour:dark},()=>{for(const side of [1,-1])for(const d of [-2.4,-1,1.2])w.line([x+d,2.3,side*B*.48],[x,M*.9,0]);w.line([x,M,0],[.48*L,4.4,0]);w.line([x,M,0],[-.48*L,5,0])})
  return w.finish([[0,0,0],[.5*L,3,0],[x,3.5,M*.9]])
}

// Galleys and galleasses of the sixteenth century ---------------------------------------
function galley(c,detail){
  const w=workshop(detail),{L,B,high,frame}=c,n=[12,24,44][detail]
  const keel=s=>-1.3+(s<-.36?((-.36-s)/.14)**2*(1.2+high):0)+(s>.36?((s-.36)/.14)**2*.8:0),top=s=>high+(s<-.3?((-.3-s)/.2)**2*1.1:0)+(s>.3?((s-.3)/.2)**2*.5:0)
  const h=lines({L,B,keel,top,bow:[.1,2.4,.85],stern:[-.16,2,.28],full:.5,flare:.06,rake:.35}),[from,to]=c.span
  w.using({surface:7,colour:coat.hull},()=>strake(w,h,n,[3,5,8][detail],keel,top))
  if(detail)w.using({surface:7,colour:coat.first},()=>strake(w,h,n,1,s=>top(s)-.3,s=>top(s),-.5,.5,.05))
  w.using({surface:7,colour:coat.first},()=>w.quad(...[[-1,top(-.5)],[1,top(-.5)],[.7,keel(-.5)],[-.7,keel(-.5)]].map(([k,y])=>[h.x(-.5,y),y,k*h.half(-.5,top(-.5))]),[-1,0,0]))
  const y=()=>high-.05,f=c.frameAt
  deck(w,h,[8,14,24][detail],s=>Math.min(top(s)-.05,high+Math.max(0,top(s)-high)*.5),-.42,.46)
  // The rectangular frame that carries the oars, its brackets and the catwalk down the middle
  w.using({surface:6,colour:[.33,.21,.1]},()=>{
    for(const side of [1,-1]){w.box([(from+to)/2*L,f-.12,side*frame],[(to-from)*L,.26,.24]);w.quad([from*L,f,side*frame],[to*L,f,side*frame],[to*L,high+.02,side*B*.48],[from*L,high+.02,side*B*.48],[0,1,0])}
    for(const s of [from,to])w.box([s*L,f-.15,0],[.4,.3,frame*2])
    w.box([(from+to)/2*L,high,0],[(to-from)*L,.75,.95])
    if(detail>1)for(const side of [1,-1])for(let i=0;i<=c.oars;i+=2){const x=mix(from,to,i/c.oars)*L;w.spar([x,f-.15,side*frame],[x,high-.5,side*B*.47],.06,.06,3)}
  })
  // Shields or a painted board along the frame
  if(detail)for(const side of [1,-1]){
    if(c.board)w.using({surface:7,colour:coat.second},()=>w.box([(from+to)/2*L,f+.12,side*(frame+.05)],[(to-from)*L,c.board,.08]))
    else{const k=detail>1?c.oars:c.oars/2|0;for(let i=0;i<k;i++)w.using({surface:7,colour:i%2?coat.first:coat.second},()=>w.box([mix(from,to,(i+.5)/k)*L,f+.1,side*(frame+.05)],[(to-from)*L/k*.86,.7,.07],.8))}
  }
  bank(w,detail,{n:c.oars,from:from+.012,to:to-.012,L,y:f+.16,z:frame,long:c.oar,inside:.31,thick:.085,blade:[2.1,.3],reach:.3})
  if(detail)for(const side of [1,-1])for(let i=0;i<c.oars;i++){
    const x=mix(from+.012,to-.012,i/(c.oars-1))*L
    w.using({surface:6,colour:wood},()=>w.quad([x-.55,high+.45,side*.5],[x-.25,high+.45,side*.5],[x+.05,high+.45,side*B*.52],[x-.25,high+.45,side*B*.52],[0,1,0]))
    if(detail>1)for(let k=0;k<c.crew;k++)man(w,2,[x-.45+k*.14,high+.42,side*(.85+k*.72)],[[.36,.07,.045],skin,[.42,.33,.22],[.3,.22,.16]][(i*3+k*5)%4],{sit:true})
  }
  // Spur and forecastle with the guns that fire over the bow
  const nose=.5*L,fy=high+c.fore
  w.using({surface:7,colour:coat.hull},()=>{w.bend([[nose-1.5,high+.25,0],[nose+c.spur,high+.95,0]],.34,.12,5)})
  w.using({surface:0,colour:gold},()=>w.blob([nose+c.spur,high+.97,0],[.4,.17,.17]))
  const bow0=(to+.012)*L,bow1=c.foreTo*L,fw=c.foreWide
  if(c.round){
    // The round bastion of a galleass, with guns to every side
    w.using({surface:7,colour:coat.hull},()=>w.sheet(detail>1?18:10,1,(u,v)=>{const a=(u-.5)*Math.PI;return {p:[bow0+Math.cos(a)*(bow1-bow0),mix(high-.2,fy+1.1,v),Math.sin(a)*fw]}},[1,0,0]))
    w.using({surface:7,colour:coat.first},()=>w.sheet(detail>1?18:10,1,(u,v)=>{const a=(u-.5)*Math.PI;return {p:[bow0+Math.cos(a)*(bow1-bow0+.08),mix(fy+.75,fy+1.15,v),Math.sin(a)*(fw+.08)]}},[1,0,0]))
    w.using({surface:3},()=>w.sheet(detail>1?18:10,2,(u,v)=>{const a=(u-.5)*Math.PI;return {p:[bow0+Math.cos(a)*(bow1-bow0)*v,fy,Math.sin(a)*fw*v],uv:[Math.cos(a)*v*6,Math.sin(a)*v*fw],n:[0,1,0]}}))
    w.using({surface:7,colour:coat.hull},()=>w.quad([bow0,high,-fw],[bow0,high,fw],[bow0,fy+1.1,fw],[bow0,fy+1.1,-fw],[-1,0,0]))
  }else w.using({surface:6,colour:[.36,.23,.11]},()=>{
    w.box([(bow0+bow1)/2,fy-.12,0],[bow1-bow0,.18,fw*2])
    for(const side of [1,-1])for(const x of [bow0+.2,bow1-.2])w.spar([x,high-.2,side*(fw-.3)],[x,fy,side*(fw-.2)],.13,.13,4)
    w.using({surface:7,colour:coat.first},()=>{for(const side of [1,-1])w.box([(bow0+bow1)/2,fy,side*fw],[bow1-bow0,.8,.1]);w.box([bow1,fy,0],[.1,.8,fw*2])})
  })
  w.using({surface:0,colour:bronze},()=>{
    if(c.round)for(let i=0;i<c.guns;i++){const a=mix(-1.45,1.45,i/(c.guns-1)),r=bow1-bow0,q=[bow0+Math.cos(a)*r,high+1.1,Math.sin(a)*fw];w.gun([q[0]-Math.cos(a),q[1],q[2]-Math.sin(a)],[q[0]+Math.cos(a)*1.3,q[1]+.08,q[2]+Math.sin(a)*1.3],.24,.17)}
    else for(let i=0;i<c.guns;i++){const k=i?(i+1>>1)*(i%2?1:-1):0,long=i?2.6:5.2;w.gun([bow1+.6-long,high+.75,k*.85],[bow1+.6+(i?0:.8),high+.85,k*.85],i?.17:.3,i?.13:.22)}
  })
  // Poop with its canopy, and a ladder on either side
  const p0=-.485*L,p1=(from-.012)*L,py=high+c.poop,pw=c.poopWide
  deck(w,h,2,()=>py,-.485,from-.012,{wide:pw})
  w.using({surface:7,colour:coat.hull},()=>{for(const side of [1,-1])w.quad([p0,high-.1,side*pw*.8],[p1,high-.1,side*pw],[p1,py+.75,side*pw],[p0,py+1.3,side*pw],[0,0,side]);w.quad([p1,high-.1,-pw],[p1,high-.1,pw],[p1,py,pw],[p1,py,-pw],[1,0,0]);w.quad([p0,high-.1,-pw*.8],[p0,high-.1,pw*.8],[p0,py+1.3,pw],[p0,py+1.3,-pw],[-1,0,0])})
  if(detail)w.using({surface:0,colour:gold},()=>{for(const side of [1,-1])w.bend([[p1,py+.78,side*(pw+.05)],[mix(p0,p1,.4),py+.95,side*(pw+.05)],[p0,py+1.35,side*(pw+.05)],[p0-1,py+2.1,side*pw*.8]],.09,.06,4)})
  w.using({surface:7,colour:c.tent||coat.chequer},()=>w.sheet(detail?8:4,detail?10:5,(u,v)=>{const a=(v-.5)*2.6;return {p:[mix(p0-.6,p1-.3,u),py+1.35+Math.cos(a)*1.25-.25*Math.sin(Math.PI*u)+.45*(1-u),Math.sin(a)*pw*1.06],uv:[u*(p1-p0),v*7]}},[0,1,0]))
  for(let i=0;i<(c.lanterns??1);i++)if(detail){const z=(i-((c.lanterns??1)-1)/2)*1.4;w.using({surface:0,colour:gold},()=>{w.spar([p0,py+1.2,z],[p0-1.1,py+2.9,z],.07,.06,4);w.box([p0-1.1,py+2.9,z],[.6,.95,.6],1.25);w.blob([p0-1.1,py+4,z],[.2,.3,.2])})}
  if(detail)w.using({surface:0,colour:[.1,.07,.045]},()=>w.box([-.5*L-.55,-1.1,0],[.9,high+1.6,.18],1,-.35))
  if(detail){
    soldiers(w,detail,{L,from:-.46,to:from-.03,y:()=>py,wide:pw*.65,n:8,...c.men})
    soldiers(w,detail,{L,from:to+.02,to:c.foreTo-.012,y:()=>c.round?fy:fy+.06,wide:fw*.75,n:18,...c.men})
    soldiers(w,detail,{L,from,to,y:()=>high+.75,wide:.35,n:16,...c.men})
  }
  const pivots=[[0,0,0],[nose,high,0]]
  c.masts.forEach(([s,M,long,clew],m)=>{
    const x=s*L,mast=m+2
    pivots.push([x,high+2,M*.86])
    w.using({surface:0,colour:wood},()=>w.spar([x,high-.2,0],[x,high+2.2,0],.3,.3))
    w.using({surface:0,mast,role:1,colour:wood},()=>{w.spar([x,high+2.1,0],[x,M,0],.3,.15);if(detail&&c.top!==false&&!m)w.sheet(8,1,(u,v)=>{const a=u*Math.PI*2,r=.45+.3*v;return {p:[x+Math.cos(a)*r,M*.92+.9*v,Math.sin(a)*r]}})})
    lateen(w,detail,{x,at:M*.86,long,clew:[x-clew,high+2.6],mast,side:.45*(m%2?-1:1)})
    if(detail)w.using({mast,role:1,colour:dark},()=>{for(const side of [1,-1])for(let i=0;i<(detail>1?5:3);i++)w.line([x+1.2-i*1.1,high+.4,side*frame*.92],[x,M*.88,0])})
  })
  return w.finish(pivots)
}

// Galleons, great merchantmen and the Neapolitan galleasses of 1588 -------------------------
function galleon(c,detail){
  const w=workshop(detail),{L,B,waist}=c,n=[12,24,44][detail],D=c.D||4
  const sheer=s=>(s<0?(2*s)**2*c.sheer:(2*s)**2*c.sheer*.45)
  const keel=s=>-D+(s>.36?((s-.36)/.14)**2.2*D*.8:0),top=s=>waist+sheer(s)
  const h=lines({L,B,keel,top,bow:[.16,2.1,.62],stern:[-.1,2,c.transom||.5],full:c.full||.5,flare:c.flare??-.07,rake:.35,aft:.12}),step=[8,16,30][detail]
  const low=s=>mix(1.2,1.6,Math.abs(s)*2)+sheer(s)*.55
  w.using({surface:7,colour:coat.hull},()=>strake(w,h,n,[3,5,9][detail],keel,top))
  if(detail)w.using({surface:6,colour:[.09,.06,.04]},()=>{for(const k of [.05,.5,.97])strake(w,h,n,1,s=>mix(low(s),top(s),k)-.13,s=>mix(low(s),top(s),k)+.13,-.5,.5,.1)})
  // Castles: walls above the sheer line, set back at the stern, each with its deck and a bulkhead
  const walls=(from,to,base,high,colour)=>{
    const narrow=y=>1-(y-waist)*.022,edge=(s,y)=>h.half(s,top(s))*narrow(y)
    w.using({surface:7,colour},()=>{
      for(const side of [1,-1])w.sheet(Math.max(2,Math.round(step*(to-from)*1.6)),detail?2:1,(u,v)=>{const s=mix(from,to,u),y=mix(top(s)+base-.02,top(s)+high,v);return {p:[h.x(s,y),y,side*edge(s,y)],uv:[s*L,y]}},[0,0,side])
      for(const [s,e] of [[from,-1],[to,1]])if(s>-.49)w.quad(...[[-1,base],[1,base],[1,high],[-1,high]].map(([k,b])=>{const y=top(s)+b;return [h.x(s,y),y,k*edge(s,y)]}),[e,0,0])
    })
    deck(w,h,Math.max(2,step*(to-from)|0),s=>top(s)+high-.95,from,to,{wide:s=>edge(s,top(s)+high)-.05})
    if(detail)w.using({surface:0,colour:gold},()=>{for(const side of [1,-1])w.bend(Array.from({length:6},(_,i)=>{const s=mix(from,to,i/5),y=top(s)+high;return [h.x(s,y),y,side*edge(s,y)]}),.09,.09,4)})
    return edge
  }
  deck(w,h,step,s=>top(s)-1.15,-.49,.47)
  for(const [from,to,base,high,colour] of c.castles)walls(from,to,base,high,coat[colour||'chequer'])
  const last=c.castles.filter(q=>q[0]<=-.5).reduce((a,q)=>Math.max(a,q[3]),0),sy=top(-.5)
  // The flat stern, with windows and an open gallery on the larger ships
  w.using({surface:7,colour:coat.first},()=>w.sheet(6,8,(u,v)=>{const y=mix(-.6,sy+last,v),b=y<sy?h.half(-.5,y):h.half(-.5,sy)*(1-(y-waist)*.022);return {p:[h.x(-.5,y),y,(1-2*u)*b],uv:[(1-2*u)*b,y]}},[-1,0,0]))
  w.using({surface:7,colour:coat.hull},()=>w.sheet(4,3,(u,v)=>{const y=mix(-D,-.6,v);return {p:[h.x(-.5,y),y,(1-2*u)*h.half(-.5,y)]}},[-1,0,0]))
  if(detail){
    const z=h.half(-.5,sy),x=y=>h.x(-.5,y)-.05
    w.using({surface:0,colour:[.02,.03,.035]},()=>{for(const y of [sy-1.2,sy+last*.42])for(const k of [-.55,-.18,.18,.55])w.box([x(y),y,k*z],[.08,.9,z*.22])})
    w.using({surface:7,colour:coat.second},()=>{for(const y of [sy-1.6,sy+last*.3,sy+last*.8])w.box([x(y)-.05,y,0],[.2,.22,z*1.9])})
    if(c.gallery)w.using({surface:7,colour:coat.second},()=>{w.box([x(sy)-.9,sy-1.7,0],[1.9,.15,z*2.1]);for(let i=0;i<=10;i++)w.box([x(sy)-1.8,sy-1.6,(i/5-1)*z*1.02],[.1,.9,.1]);w.box([x(sy)-1.8,sy-.75,0],[.14,.12,z*2.1])})
    w.using({surface:0,colour:gold},()=>{const y=sy+last;w.spar([x(y),y-.1,0],[x(y)-1.1,y+1.3,0],.08,.07,4);w.box([x(y)-1.1,y+1.3,0],[.7,1.1,.7],1.25);w.blob([x(y)-1.1,y+2.6,0],[.2,.35,.2])})
    w.using({surface:0,colour:[.1,.07,.045]},()=>w.box([-.5*L-.5,-D+.4,0],[1.1,D+2.4,.3],1,-.3))
  }
  // Beakhead
  const nose=h.x(.5,waist),beak=c.beak
  w.using({surface:7,colour:coat.hull},()=>{const a=[nose-1.2,waist-1.4+sheer(.5)],b=[nose+beak,waist-.1+sheer(.5)];for(const side of [1,-1])w.quad([a[0],a[1]+1.3,side*1.3],[b[0],b[1]+.35,side*.18],[b[0],b[1]-.35,side*.18],[a[0],a[1]-.3,side*.7],[0,0,side]);w.using({surface:3},()=>w.quad([a[0],a[1]+1.1,1.25],[b[0],b[1]+.2,.18],[b[0],b[1]+.2,-.18],[a[0],a[1]+1.1,-1.25],[0,1,0]))})
  if(detail&&beak>2)w.using({surface:0,colour:gold},()=>{w.blob([nose+beak+.3,waist+.15+sheer(.5),0],[.7,.4,.28]);w.blob([nose+beak+.75,waist+.55+sheer(.5),0],[.3,.35,.24])})
  // Guns
  for(const [y,count,from,to,size=1] of c.guns)for(const side of [1,-1])for(let i=0;i<count;i++){
    const s=mix(from,to,count>1?i/(count-1):0),gy=y+sheer(s)*.55,z=gy<top(s)?h.half(s,gy):h.half(s,top(s))*(1-(gy-waist)*.022),x=h.x(s,gy)
    w.using({surface:0,colour:[.006,.006,.006]},()=>w.box([x,gy-.42,side*(z-.08)],[.92,.86,.24]))
    if(detail>1){
      w.using({surface:0,colour:iron},()=>w.gun([x,gy,side*(z-.2)],[x,gy+.05,side*(z+1.15)],.19*size,.14*size))
      if(size>.7)w.using({surface:7,colour:coat.first},()=>w.quad([x-.5,gy+.48,side*(z+.05)],[x+.5,gy+.48,side*(z+.05)],[x+.5,gy+.85,side*(z+.8)],[x-.5,gy+.85,side*(z+.8)],[0,1,0]))
    }
  }
  if(c.oars)bank(w,detail,{n:c.oars,from:-.3,to:.24,L,y:s=>1.75+sheer(s)*.3,z:s=>h.half(s,1.8)+.35,long:11.5,inside:.3,thick:.09,blade:[2,.3],reach:.3})
  if(detail)soldiers(w,detail,{L,from:-.45,to:.36,y:s=>{const q=c.castles.filter(([a,b])=>s>a&&s<b).reduce((m,e)=>Math.max(m,e[3]),0);return top(s)+(q?q-.95:-1.15)},wide:s=>h.half(s,top(s))*.72,n:L*1.1|0,...c.men,clear:c.castles.flatMap(([a,b])=>[[a-.012,a+.012],[b-.012,b+.012]])})
  if(detail)w.using({surface:6,colour:[.2,.13,.07]},()=>{w.box([.06*L,waist-1.1,0],[4,.35,2.4]);w.sheet(8,4,(u,v)=>{const a=(v-.5)*Math.PI,b=Math.sin(Math.PI*Math.min(1,.08+u*.98))**.6;return {p:[(.0+.15*u)*L,waist+.9-Math.cos(a)*1*b,Math.sin(a)*1.15*b]}},[0,1,0])})
  // Masts: fore and main with course and topsail, one or two mizens with lateen sails, and a spritsail
  const bs=[h.x(.47,waist),waist+(c.castles.at(-1)[1]>.3?1:.4)+sheer(.47)],pivots=[[0,0,0],[...bs,0]],angle=.5,reach=L*.42,out=k=>[bs[0]+Math.cos(angle)*reach*k,bs[1]+Math.sin(angle)*reach*k,0]
  w.using({surface:0,mast:1,role:1,colour:wood},()=>w.spar(out(-.08),out(1),B*.026,B*.012))
  square(w,detail,{x:out(.78)[0],high:out(.78)[1]-.7,low:out(.78)[1]-.7-B*.42,head:B*.5,foot:B*.52,slot:1,mast:1,role:1,depth:.1,thick:.11})
  c.masts.forEach(([s,M],m)=>{
    const x=s*L,foot=top(s)-1.2,mast=Math.min(4,m+2),lower=M*(m<2?.56:.66)
    if(m<3)pivots.push([x,foot+2.4,lower])
    const r=B*(m<2?.034:.022)
    w.using({surface:0,colour:wood},()=>w.spar([x,foot,0],[x,foot+2.6,0],r,r))
    if(m>1){
      w.using({surface:0,mast,role:1,colour:wood},()=>{w.spar([x,foot+2.5,0],[x,M,0],r,r*.5);if(detail)w.sheet(8,1,(u,v)=>{const a=u*Math.PI*2,q=.4+.3*v;return {p:[x+Math.cos(a)*q,lower+1+.6*v,Math.sin(a)*q]}})})
      lateen(w,detail,{x,at:lower,long:M*.86,angle:.86,share:.45,clew:[x-M*.36,top(s)+last*(s<-.3?1:.7)+1.2],mast,thick:.13,side:.35})
      if(detail)w.using({mast,role:1,colour:dark},()=>{for(const side of [1,-1])for(let i=0;i<3;i++)w.line([x+.5-i*.8,top(s)+last*.5,side*h.half(s,top(s))],[x,lower,0])})
      return
    }
    w.using({surface:0,mast,role:1,colour:wood},()=>w.spar([x,foot+2.5,0],[x,lower+1.6,0],r,r*.8))
    // The round top, wide like a basket
    w.using({surface:7,mast,role:1,colour:coat.first},()=>detail?w.sheet(10,1,(u,v)=>{const a=u*Math.PI*2,q=B*(.06+.055*v);return {p:[x+Math.cos(a)*q,lower+1.1*v,Math.sin(a)*q]}}):0)
    w.using({surface:0,mast,role:2,colour:wood},()=>w.spar([x+r,lower-.3,0],[x+r,M,0],r*.62,r*.25))
    const yard=lower-1.4,wide=B*(m?1.12:.94)
    square(w,detail,{x:x+r*2+.3,high:yard,low:Math.max(top(s)+1.6,waist+3),head:wide,foot:wide*.97,slot:1,mast,role:5,depth:.15,thick:.2,mark:c.mark})
    square(w,detail,{x:x+r*2+.35,high:M*.93,low:yard+1.1,head:wide*.42,foot:wide*.86,slot:2,mast,role:6,thick:.13})
    if(detail){
      const steps=detail>1?7:3,b=h.half(s,top(s))+.5
      w.using({mast,role:1,colour:dark},()=>{for(const side of [1,-1]){const a=i=>[x+.8-i*(4.6/steps),top(s)-.3,side*b],t=i=>[x+.2-i*.1,lower,side*.45];for(let i=0;i<=steps;i++)w.line(a(i),t(i));if(detail>1)for(let q=1;q<17;q++){const at=i=>a(i).map((v,j)=>mix(v,t(i)[j],q/17));w.line(at(0),at(steps))}w.using({role:2},()=>{for(let i=0;i<3;i++)w.line([x-.4+i*.4,lower+1,side*B*.11],[x+r,M*.93,0])})}})
      w.using({mast:m?mast:2,role:1,slot:7,colour:dark},()=>w.line([x,lower,0],m?[c.masts[0][0]*L,top(c.masts[0][0])+1.5,0]:out(.7)))
    }
  })
  return w.finish(pivots)
}

// Korea and Japan, 1597 ---------------------------------------------------------------
function eastern(c,detail){
  const w=workshop(detail),{L,B,low,floor,high,wide}=c,n=[10,18,30][detail],[from,to]=c.span
  const keel=s=>-1.4+Math.max(0,Math.abs(s)-.3)**2*(c.blunt?34:28),top=s=>low+(2*s)**4*(c.rise||1)
  const h=lines({L,B,keel,top,bow:c.blunt?[.1,2,1]:[.0,1.9,.8],blunt:c.blunt||0,stern:[-.2,2,.72],full:.6,flare:.12,rake:c.blunt?.3:.9})
  w.using({surface:6,colour:c.timber},()=>{
    strake(w,h,n,[3,4,7][detail],keel,top)
    for(const [s,e] of [[-.5,-1],...(c.blunt?[[.5,1]]:[])])w.sheet(2,4,(u,v)=>{const y=mix(keel(s),top(s),v);return {p:[h.x(s,y),y,(1-2*u)*h.half(s,y)],uv:[(1-2*u)*3,y]}},[e,0,0])
  })
  if(detail)w.using({surface:6,colour:dark},()=>strake(w,h,n,1,s=>top(s)-.22,top,-.5,.5,.07))
  deck(w,h,10,s=>top(s)-.3,-.48,.46)
  // The house that shelters the oarsmen, and the fighting deck on it behind its own breastwork
  const x0=from*L,x1=to*L,mid=(x0+x1)/2,long=x1-x0,k=Math.round(long/(detail>1?1.25:2.5))
  w.using({surface:6,colour:c.timber},()=>{
    for(const side of [1,-1])w.quad([x0,low-.35,side*wide],[x1,low-.35,side*wide],[x1,floor,side*wide],[x0,floor,side*wide],[0,0,side])
    for(const [x,e] of [[x0,-1],[x1,1]])w.quad([x,low-.35,-wide],[x,low-.35,wide],[x,floor,wide],[x,floor,-wide],[e,0,0])
    for(const side of [1,-1])w.quad([x0,low-.35,side*wide],[x1,low-.35,side*wide],[x1,low-.8,side*B*.46],[x0,low-.8,side*B*.46],[0,-1,side])
  })
  w.using({surface:3},()=>w.quad([x0,floor,-wide],[x1,floor,-wide],[x1,floor,wide],[x0,floor,wide],[0,1,0]))
  for(const side of [1,-1])for(let i=0;i<k;i++)w.using({surface:7,colour:c.panels[i%c.panels.length]},()=>w.box([mix(x0,x1,(i+.5)/k),floor-.05,side*(wide+.03)],[long/k*.94,high,.1]))
  for(const x of [x0,x1])for(let i=0;i<6;i++)w.using({surface:7,colour:c.panels[i%c.panels.length]},()=>w.box([x,floor-.05,((i+.5)/3-1)*wide],[.1,high,wide/3*.94]))
  if(detail)w.using({surface:0,colour:[.012,.01,.01]},()=>{for(const side of [1,-1])for(let i=0;i<k;i++){const x=mix(x0,x1,(i+.5)/k);w.box([x,mix(low,floor,.45),side*(wide+.03)],[.35,.3,.08]);if(c.loops)w.box([x,floor+high*.5,side*(wide+.09)],[.16,.22,.06])}})
  bank(w,detail,{n:c.oars,from:from+.03,to:to-.03,L,y:low+.1,z:wide,long:c.oar,inside:.25,thick:.08,blade:[1.8,.26],reach:.45})
  if(c.guns)for(const side of [1,-1])for(let i=0;i<c.guns;i++){const x=mix(x0+1.6,x1-1.6,i/(c.guns-1));w.using({surface:0,colour:bronze},()=>w.gun([x,floor+.75,side*(wide-1)],[x,floor+.8,side*(wide+.75)],.17,.15))}
  if(c.curtain&&detail)w.using({surface:7,colour:coat.chequer},()=>{for(const side of [1,-1])w.box([mix(x0,x1,.5),floor+high*.1,side*(wide+.12)],[long*.5,high*.7,.05])})
  // Tower for the commander
  const [ts,ta,tb,th]=c.tower,tx=ts*L
  w.using({surface:7,colour:coat.second},()=>{for(const i of [1,-1])for(const j of [1,-1])w.box([tx+i*ta*.45,floor,j*tb*.45],[.24,th+2.1,.24])})
  w.using({surface:6,colour:c.timber},()=>w.box([tx,floor+th-.15,0],[ta,.2,tb]))
  w.using({surface:7,colour:coat.first},()=>{for(const i of [1,-1]){w.box([tx+i*ta*.5,floor+th,0],[.08,.75,tb]);w.box([tx,floor+th,i*tb*.5],[ta,.75,.08])}if(c.walled)w.box([tx,floor,0],[ta*.94,th,tb*.94])})
  w.using({surface:0,colour:c.roof},()=>{roofed(w,[tx,floor+th+2.05,0],[ta,tb],1.7,.8);if(detail)w.spar([tx-ta*.25,floor+th+3.05,0],[tx+ta*.25,floor+th+3.05,0],.16,.16,5)})
  if(detail)man(w,detail,[tx,floor+th+.05,0],c.lord||[.4,.05,.04],{helm:gold})
  if(detail)soldiers(w,detail,{L,from:from+.02,to:to-.02,y:()=>floor+.02,wide:wide*.82,n:c.fighters,...c.men,clear:[[ts-ta/2/L,ts+ta/2/L]]})
  // Anchor beam and stem
  if(c.blunt){w.using({surface:7,colour:coat.first},()=>w.box([h.x(.5,low*.6)+.1,low*.25,0],[.14,low*.75,h.half(.5,low)*1.5]));if(detail)w.using({surface:6,colour:wood},()=>w.box([.47*L,top(.47)+.1,0],[.5,.5,B*.95]))}
  else w.using({surface:6,colour:dark},()=>w.bend([[.47*L,.2,0],[h.x(.5,top(.5)),top(.5),0],[h.x(.5,top(.5))+1.2,top(.5)+.8,0]],.25,.17,4))
  w.using({surface:0,colour:[.2,.13,.07]},()=>w.box([-.5*L-.5,-1,0],[1,low+1.6,.18],1,-.5))
  const pivots=[[0,0,0],[.5*L,low,0]]
  c.masts.forEach(([s,M],m)=>{
    const x=s*L,mast=m+2
    pivots.push([x,floor+2,M*.92])
    w.using({surface:0,colour:wood},()=>w.spar([x,floor-.2,0],[x,floor+2.2,0],.22,.22))
    w.using({surface:0,mast,role:1,colour:wood},()=>w.spar([x,floor+2.1,0],[x,M,0],.22,.13))
    square(w,detail,{x:x+.35,high:M*.92,low:floor+3,head:c.sail,foot:c.sail,slot:1,mast,role:5,depth:.1,thick:.11})
    if(detail)w.using({mast,role:1,colour:dark},()=>{for(const side of [1,-1])w.line([x-1.5,floor,side*wide],[x,M*.92,0])})
  })
  return w.finish(pivots)
}

const linen=[[.5,.46,.36],[.4,.08,.05],[.34,.25,.15]],east=[[.36,.09,.05],[.1,.14,.22],[.45,.36,.2],[.2,.3,.2]]
const three=(L,n,from,to,y,z,long)=>[{n:n[0],from,to:to-.02,y:y[0],z:z[0],long:long[0],inside:.27},{n:n[1],from:from+.004,to:to-.012,y:y[1],z:z[1],long:long[1],inside:.27},{n:n[2],from:from-.012,to,y:y[2],z:z[2],long:long[2],inside:.27}]
const classic={build:ancient,ports:[],masts:[]},venice={build:galley,ports:[],high:1.15,frameAt:1.55,fore:1.5,poop:.95,span:[-.345,.3],oar:11.4,crew:3,men:{helm:[.4,.4,.42],arms:'mixed',colours:[[.42,.07,.045],[.5,.36,.1],[.3,.3,.33]]}}
/** Measurements of every kind, in metres. */
export const oaredClasses={
  // Greek trireme: about 37 m over all, 170 oars in three levels (the ship Olympias and the ship sheds of Zea)
  trireme:{...classic,L:33.5,B:3.7,high:2.05,deckAt:2.75,wide:1.75,open:.55,out:2.65,rail:1.8,span:[-.35,.33],levels:three(33.5,[27,27,31],-.33,.31,[.55,1.15,1.95],[1.72,1.85,2.65],[4.1,4.2,4.3]),men:{n:14}},
  // Trireme of the Phoenicians: higher deck behind a row of shields, more men on it (coins of Sidon, Herodotus 7.184)
  phoenician:{...classic,L:34,B:4.1,high:2.2,deckAt:3.05,wide:2.35,out:2.7,rail:1.85,span:[-.35,.33],shields:'round',rise:2.6,ram:1.05,levels:three(34,[27,27,31],-.33,.31,[.55,1.15,2],[1.9,2,2.7],[4.1,4.2,4.4]),men:{n:34,arms:'mixed',shield:'',colours:[[.32,.12,.2],[.5,.4,.16],[.12,.2,.3],[.5,.46,.36]]}},
  // A five of the wars with Carthage: closed oarbox, 45 oars or more on a side, deck for 120 marines
  quinquereme:{...classic,L:41,B:5.4,D:1.4,high:2.7,deckAt:3.5,wide:3.1,box:true,boxLow:1.25,out:3.6,span:[-.36,.34],ram:1.25,rise:2.7,fan:1.15,shields:'long',mast:15,mastAt:.12,levels:three(41,[30,30,30],-.33,.31,[1.5,2.05,2.6],[3.6,3.6,3.6],[5.6,6,6.4]),men:{n:44,shield:'long',colours:linen}},
  corvus:{...classic,L:41,B:5.4,D:1.4,high:2.7,deckAt:3.5,wide:3.1,box:true,boxLow:1.25,out:3.6,span:[-.36,.34],ram:1.2,rise:2.7,fan:1.15,shields:'long',corvus:true,levels:three(41,[30,30,30],-.33,.31,[1.5,2.05,2.6],[3.6,3.6,3.6],[5.6,6,6.4]),men:{n:70,shield:'long',colours:linen}},
  // Antony's largest ships, eights to tens, with towers and engines
  polyreme:{...classic,L:47,B:8,D:1.9,high:3.3,deckAt:4.5,wide:4.6,box:true,boxLow:1.5,out:5.2,span:[-.36,.34],ram:1.7,rise:3.2,fan:1.4,shields:'long',towers:[[.25,4.2,4.4],[-.24,4.2,4.4]],engines:[.1,-.08],mast:18,mastAt:.02,levels:three(47,[30,30,30],-.33,.31,[1.9,2.6,3.3],[5.2,5.2,5.2],[7.4,7.9,8.4]),men:{n:80,shield:'long',colours:linen}},
  // Light ship with two levels of oars, as Agrippa used
  liburnian:{...classic,L:28.5,B:3.7,high:1.8,deckAt:2.35,wide:1.75,out:2.3,rail:1.55,span:[-.34,.32],rise:2,shields:'round',levels:[{n:22,from:-.32,to:.29,y:.75,z:1.8,long:4,inside:.27},{n:24,from:-.33,to:.31,y:1.65,z:2.3,long:4.3,inside:.27}],men:{n:22,shield:'long',colours:linen}},
  transport:{build:roundShip,L:24,B:7.4,high:2.6,mast:14,horses:7,ports:[],masts:[]},
  // The ordinary galley of 1571: 42 m, 25 oars on a side with three or four men each, one heavy gun and four small ones over the bow
  galley:{...venice,L:41.5,B:5.1,frame:3.65,oars:25,spur:5,foreTo:.415,foreWide:2.9,guns:5,poopWide:2.5,masts:[[.05,19.5,27,10],[.29,13,16,5]]},
  // A flagship: longer, four men to an oar, three lanterns on the stern
  lantern:{...venice,L:47,B:5.8,high:1.3,frameAt:1.75,poop:1.3,frame:4.1,oars:28,spur:5.5,foreTo:.415,foreWide:3.2,guns:5,poopWide:3,lanterns:3,crew:4,masts:[[.05,22,31,12],[.29,14.5,18,6]]},
  // The Réale of Louis XIV, 1694: 57 m with spur and stern, 48 oars, five guns over the bow
  reale:{...venice,L:49.5,B:6.4,high:1.4,frameAt:1.85,poop:1.5,frame:4.6,oars:24,oar:12.5,spur:6,foreTo:.415,foreWide:3.4,guns:5,poopWide:3.3,lanterns:3,crew:5,masts:[[.05,23,33,12],[.29,15.5,20,6]]},
  // Turkish galleys were lower and lighter, with one mast and no raised fighting platform of note
  turk:{...venice,L:40.5,B:4.9,high:1.05,frameAt:1.4,fore:1.05,poop:.8,frame:3.5,oars:25,spur:5.6,foreTo:.405,foreWide:2.6,guns:3,poopWide:2.4,tent:coat.first,masts:[[.07,18.5,27,10]],men:{helm:[.72,.7,.62],arms:'bow',colours:[[.05,.2,.12],[.42,.07,.045],[.5,.42,.2],[.1,.16,.3]]}},
  galliot:{...venice,L:29,B:3.9,high:.95,frameAt:1.25,fore:.8,poop:.65,frame:2.8,oars:18,crew:2,oar:9,spur:4,foreTo:.4,foreWide:2,guns:1,poopWide:1.9,tent:coat.first,masts:[[.07,14.5,20,8]],men:{helm:[.72,.7,.62],arms:'bow',colours:[[.05,.2,.12],[.42,.07,.045],[.5,.42,.2]]}},
  // Venetian galleass, a rebuilt great merchant galley: 49 by 12 m, guns all round and between the oars
  galleass:{...venice,L:47,B:9,high:2.4,frameAt:2.95,fore:2.4,poop:2.3,frame:6,oars:25,oar:14,crew:5,spur:4,foreTo:.45,foreWide:4.4,round:true,guns:9,board:1.15,poopWide:4,span:[-.33,.27],masts:[[.02,26,33,13],[.26,20,24,8],[-.27,17,19,7]],ports:[2.9]},
  // Royal ship of the new English build, after the Revenge of 1577: long, low castles
  racebuilt:{build:galleon,L:33,B:9.8,waist:4.4,sheer:2.4,beak:5,castles:[[-.5,-.06,0,2,'chequer'],[-.5,-.27,2,3.6,'chequer'],[.2,.38,0,2.3,'chequer']],guns:[[2.1,10,-.38,.34],[4.6,5,-.4,-.1,.7],[4.7,3,.22,.34,.7]],masts:[[.29,30],[-.02,36],[-.26,23],[-.42,17]],ports:[2.1,4.6],men:{n:46,helm:[.35,.35,.37],arms:'gun',colours:[[.3,.22,.13],[.42,.38,.28],[.15,.2,.3],[.35,.08,.05]]}},
  // Older English great ship with high castles, after the Triumph and the White Bear
  greatship:{build:galleon,L:37,B:12,waist:5,sheer:2.8,D:4.6,beak:4.6,castles:[[-.5,-.05,0,2.3,'chequer'],[-.5,-.22,2.3,4.4,'chequer'],[-.5,-.36,4.4,6,'chequer'],[.19,.42,0,2.5,'chequer'],[.24,.41,2.5,4.4,'chequer']],guns:[[2.2,10,-.38,.34],[5.1,6,-.4,-.08,.7],[5.2,4,.21,.36,.7]],masts:[[.29,34],[-.02,41],[-.27,27],[-.42,20]],ports:[2.2,5.1],men:{n:70,helm:[.35,.35,.37],arms:'gun',colours:[[.3,.22,.13],[.42,.38,.28],[.15,.2,.3],[.35,.08,.05]]}},
  // Galleon of the crown of Portugal or Castile
  galleon:{build:galleon,L:36,B:11.2,waist:4.9,sheer:3,D:4.4,beak:5,gallery:true,mark:true,castles:[[-.5,-.05,0,2.3,'first'],[-.5,-.22,2.3,4.4,'chequer'],[-.5,-.37,4.4,6,'chequer'],[.19,.41,0,2.4,'first'],[.24,.4,2.4,4.1,'chequer']],guns:[[2.2,8,-.36,.32],[5,6,-.4,-.08,.7],[5.1,3,.22,.35,.7]],masts:[[.29,33],[-.02,40],[-.27,26],[-.42,19]],ports:[2.2,5],men:{n:90,helm:[.42,.42,.45],arms:'gun',colours:[[.42,.07,.045],[.5,.36,.1],[.3,.3,.33],[.14,.12,.12]]}},
  // Large armed merchant ship of the Levant, Biscay or Guipuzcoa squadrons
  nao:{build:galleon,L:35,B:11.6,waist:5.4,sheer:3.2,D:4.4,full:.56,beak:3,mark:true,transom:.56,castles:[[-.5,-.08,0,2.2,'first'],[-.5,-.27,2.2,4,'chequer'],[.2,.44,0,2.6,'first'],[.25,.43,2.6,4.6,'chequer']],guns:[[2.4,6,-.34,.28],[5.5,4,-.4,-.12,.7]],masts:[[.29,31],[-.02,38],[-.3,23]],ports:[2.4,5.5],men:{n:80,helm:[.42,.42,.45],arms:'gun',colours:[[.42,.07,.045],[.5,.36,.1],[.3,.3,.33],[.14,.12,.12]]}},
  // Hulk from the Baltic or the Netherlands, round and roomy
  urca:{build:galleon,L:30,B:10,waist:4.6,sheer:2.4,D:3.9,full:.6,beak:2,transom:.62,castles:[[-.5,-.14,0,2,'first'],[-.5,-.32,2,3.4,'first'],[.24,.44,0,1.9,'first']],guns:[[2.2,5,-.32,.26,.8]],masts:[[.3,27],[-.01,33],[-.31,20]],ports:[2.2],men:{n:40,helm:[.42,.42,.45],arms:'gun',colours:[[.42,.07,.045],[.4,.3,.16],[.3,.3,.33]]}},
  // Armed merchant ship of London or the western ports
  merchant:{build:galleon,L:26,B:7.8,waist:3.8,sheer:2,D:3.4,beak:3.2,castles:[[-.5,-.08,0,1.8,'first'],[-.5,-.31,1.8,3.1,'chequer'],[.22,.4,0,1.9,'first']],guns:[[2,7,-.34,.3,.8]],masts:[[.29,24],[-.02,29],[-.29,18]],ports:[2],men:{n:30,helm:[.35,.3,.25],arms:'gun',colours:[[.3,.22,.13],[.42,.38,.28],[.15,.2,.3]]}},
  pinnace:{build:galleon,L:18,B:4.9,waist:2.3,sheer:1.3,D:2,beak:2.2,castles:[[-.5,-.2,0,1.3,'chequer'],[.26,.42,0,1,'first']],guns:[[1.5,4,-.28,.24,.6]],masts:[[.29,16],[-.02,19],[-.33,12]],ports:[1.5],men:{n:14,helm:[.35,.3,.25],arms:'gun',colours:[[.3,.22,.13],[.42,.38,.28],[.35,.08,.05]]}},
  // Galleass of Naples: square rig on two masts, 28 oars on a side, fifty guns
  galeaza:{build:galleon,L:46,B:9.6,waist:4,sheer:2.6,D:3,beak:6,gallery:true,mark:true,castles:[[-.5,-.31,0,2.3,'chequer'],[-.5,-.39,2.3,4,'chequer'],[.25,.43,0,2.4,'chequer'],[.29,.42,2.4,3.8,'chequer']],guns:[[3,7,-.27,.21,.7],[4.9,3,.28,.39,.9],[4.9,3,-.46,-.35,.9]],oars:28,masts:[[.27,29],[-.03,34],[-.33,21]],ports:[3,4.9],men:{n:80,helm:[.42,.42,.45],arms:'gun',colours:[[.42,.07,.045],[.5,.36,.1],[.3,.3,.33]]}},
  // Korean board-roofed ship: flat bottom, square ends, rowers under cover, guns and archers on the deck above them
  panokseon:{build:eastern,L:28,B:8.4,low:2.1,floor:4,high:1.35,wide:4.9,span:[-.45,.4],blunt:.62,rise:1.4,timber:[.3,.19,.1],panels:[coat.first,coat.second],oars:9,oar:9.5,guns:7,tower:[.0,4,4,2.6],roof:[.1,.12,.13],lord:[.42,.05,.04],sail:4.4,masts:[[.22,15],[-.2,17]],ports:[4.8],fighters:44,men:{helm:[.12,.1,.09],arms:'bow',colours:[[.42,.05,.04],[.1,.16,.3],[.5,.46,.38]]}},
  // Japanese ship of the middle size: sharp bow, a box of planks for the arquebusiers, forty oars
  sekibune:{build:eastern,L:24,B:4.6,low:1.35,floor:2.7,high:1,wide:3.1,span:[-.44,.27],rise:1.2,timber:[.2,.13,.075],panels:[coat.hull,coat.hull,coat.second],loops:true,curtain:true,oars:20,oar:6.4,tower:[-.2,2.8,2.8,1.4],roof:[.16,.1,.06],sail:3.4,masts:[[.06,12]],ports:[2.4],fighters:30,men:{helm:[.05,.05,.055],arms:'mixed',colours:[[.05,.05,.06],[.4,.05,.035],[.1,.12,.2]]}},
  // Japanese great ship with a wooden keep
  atakebune:{build:eastern,L:32,B:8.6,low:2,floor:4.2,high:1.2,wide:5.2,span:[-.46,.36],blunt:.45,rise:1.2,timber:[.17,.11,.065],panels:[coat.hull,coat.hull,coat.second],loops:true,curtain:true,walled:true,oars:28,oar:8.5,guns:3,tower:[-.05,7,5.4,2.6],roof:[.1,.1,.11],sail:5,masts:[[.24,17]],ports:[4],fighters:50,men:{helm:[.05,.05,.055],arms:'mixed',colours:[[.05,.05,.06],[.4,.05,.035],[.1,.12,.2]]}}
}
export const oaredModels={...Object.fromEntries(Object.keys(oaredClasses).map(k=>[k,[k,1]])),fireship:['merchant',.86]}
/** Colours of the fleets, the numbers of `coat` in shipModel.js. */
export const oaredLooks={greek:7,phoenician:8,ionian:9,roman:10,punic:11,antony:12,cleopatra:13,venice:14,spain:15,papal:16,ottoman:17,malta:18,tudor:19,tudorRed:20,armada:21,merchant:22,korea:23,japan:24}
/** What each kind fights with: arrows and rams, guns over the bow, or guns along the side. */
const arms={trireme:'arrows',phoenician:'arrows',quinquereme:'arrows',corvus:'arrows',polyreme:'arrows',liburnian:'arrows',transport:'arrows',galley:'bow',lantern:'bow',reale:'bow',turk:'bow',galliot:'bow',galleass:'all',sekibune:'shot',atakebune:'shot'}
export const isOared=kind=>kind in oaredModels
export const armsOf=kind=>arms[kind]||'side'
/** Points on a ship in its own metres, like pointsOf in shipModel.js. */
export function oaredPoints(kind){
  const [name,k]=oaredModels[kind],c=oaredClasses[name],sail=c.build===galleon,deckAt=sail?c.waist:c.floor??c.deckAt??c.high
  const masts=c.masts.length?c.masts.slice(0,3).map(([s,M])=>[s*c.L*k,M*k]):[[(c.mastAt??.05)*c.L,c.mast||c.high+3]],tall=Math.max(...masts.map(m=>m[1]))
  const back=sail?c.waist+c.sheer+Math.max(...c.castles.map(q=>q[3])):c.build===galley?c.high+c.poop+3.4:deckAt
  while(masts.length<3)masts.push(masts.at(-1))
  return {length:c.L*k,beam:c.B*k,height:(c.build===ancient&&!c.mast?6:tall*(sail||c.masts.length?1:.85))*k,deck:deckAt*k,ports:(c.ports.length?c.ports:[deckAt+1]).map(y=>y*k),masts,
    staff:[-.53*c.L*k,(back+2.6)*k],ensign:[-.53*c.L*k,(back+2.6)*k],jack:[masts[0],masts[1]],bow:[(c.foreTo??.45)*c.L*k,((c.high||2)+.9)*k],oars:!!(c.levels||c.oars),sails:sail,ancient:c.build===ancient||c.build===roundShip,tower:c.tower&&[c.tower[0]*c.L,c.floor+c.tower[3]+3.6]}
}
