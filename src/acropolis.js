import {ASHLAR,FIGURES,FLUTES,SLABS,TILES,TRIGLYPHS,at2,box,chariot,cornice,drum,frame,hip,horse,inside,limb,lid,pediment,person,pierced,put,random,side,back,skirt,statue} from './cityModel.js'

// The Acropolis of Athens: its rock with walls and terraces, the temples of the fifth century, altars and statues. All
// places are metres east and south of 23.7266, 37.9715 (`origin`), read from the outlines of the city plan, and heights are
// metres above the sea. What is measured and what is an estimate stands in docs/history-of-the-world.md, "Athens in 3D".
export const origin=[23.7266,37.9715]
// Patterns of the walls for this city alone, drawn in cityView.js.
export const PROCESSION=40,ROCK=41
const turned=(x,z,deg)=>({x,z,ux:Math.cos(deg*Math.PI/180),uz:Math.sin(deg*Math.PI/180)})
const moved=(f,[x,z])=>({...f,x:f.x+x,z:f.z+z})
const parthenon=turned(1.5,-.3,-13),old=turned(-23,-46.3,-9),erechtheion=turned(-10.5,-66,-4.1),propylaia=turned(-126.2,-23.6,-12.4),nike=turned(-150,-3.2,5.3)
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const ink=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)
const grey=ink('#b3a792'),bare=ink('#c2b496'),trodden=ink('#d2c3a0'),cliff=ink('#aa9c85'),lime=ink('#cfbf9f'),leafy=ink('#a29a74')
// Pale tints of painted marble.
const robes=['#e3d9c6','#7f9bb8','#b9705a','#d8c79c','#8f7fa0','#dcd2bd'].map(ink)

/* The rock */
// The wall around the top, without the buttresses of later centuries. The south wall is that of Kimon; before it an older one ran further in.
const north=[[-151.5,-48],[-148,-53],[-128,-60],[-116,-66],[-99,-71],[-90,-76],[-88,-84],[-59,-85.5],[-31,-90],[-22,-91],[-12,-82.5],[6,-86],[27,-87],[34,-76],[42,-73],[53,-65],[64,-62],[77,-62.5],[82,-56],[94,-48],[107,-46],[118,-42]]
const kimon=[[126,-38],[152,21.5],[119,28.5],[66,35.5],[30,40.5],[-26,41.5],[-52,33.5],[-84,22.5],[-136,5]],before=[[122,-38],[140,12],[112,19],[64,25],[28,28],[-26,28],[-54,21],[-86,11],[-136,2]]
const gate=[[-155,4],[-155.8,-7.6],[-139.5,-11.4],[-141.6,-20.5],[-143.9,-31],[-148,-32.4]]
export const outline=year=>[...north,...year<-466?before:kimon,...gate]
// Where the ground lies: points between which it passes evenly, then terraces with their edges.
const levels=[[-112,-26,146.3],[-100,-28,147.8],[-83,-36,149.4],[-112,-4,148.4],[-128,-46,146.5],[-62,-77,149.4],[-95,-62,148.4],[-66,-30,150.4],[-66,10,151],[-45,-20,151.5],[-20,-28,153.4],[30,-45,153.4],[54,-41,153.8],[10,-70,152],[90,-30,153.5],[130,0,153],[100,20,153.6],[30,35,154.4],[-40,34,152.6],[-90,14,149.4],[-148,-2,143.8],[-126,-23,144.4]]
const terraces=[[parthenon,-39.5,60,-19.5,26,155,2.2],[old,-20,20.5,-8.4,8.4,153,1.2],[erechtheion,-10,26,-13,8,152,1.5],[erechtheion,-46,13.5,-24,-6.2,148.9,1.2],[erechtheion,-34,-12.4,-7,6.4,148.9,1.2],[propylaia,-13,5,-13,13,144.4,1],[propylaia,5,13,-13,13,146,1],[propylaia,-20,-5,-30,-12,144.4,1.2],[propylaia,-17,-5.5,11,19,144.4,1],[nike,-12,8,-9,9,143.8,1.2]]
const local=(f,x,z)=>[(x-f.x)*f.ux+(z-f.z)*f.uz,(z-f.z)*f.ux-(x-f.x)*f.uz]
function level(x,z){
  let sum=0,all=0
  for(const [a,b,h] of levels){const w=1/((x-a)**2+(z-b)**2+30)**2;sum+=w*h;all+=w}
  let y=sum/all
  for(const [f,a0,a1,b0,b1,h,soft] of terraces){const [a,b]=local(f,x,z),d=Math.min(a-a0,a1-a,b-b0,b1-b);if(d>-soft)y+=(h-y)*smooth(-soft,0,d)}
  return y
}
// How far a point lies within the ring, below 0 outside, with the way outwards.
function edge(ring,x,z){
  let best=Infinity,u=0,v=0
  for(let i=0;i<ring.length;i++){
    const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),px=x-ax-t*dx,pz=z-az-t*dz,d=Math.hypot(px,pz)
    if(d<best){const l=Math.hypot(dx,dz);best=d;u=-dz/l;v=dx/l}
  }
  return [inside(ring,x,z)?best:-best,u,v]
}
// The rings run through north to east, so the outside lies on the right hand: u, v above point inwards.
/**
 * Lowers the coarse ground under the rock, whose top and cliffs are drawn finely below, and gives the west its slope up to
 * the gate. Returns the height of the top for everything that stands on it.
 */
export function form({heights,nx,ny,dx,dz,x1,z1,place,year,ground}){
  const [cx,cz]=place(...origin),ring=outline(year),was=heights.slice()
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=i*dx-x1-cx,z=j*dz-z1-cz,n=j*nx+i
    if(x<-290||x>175||z<-115||z>70)continue
    const [d,u,v]=edge(ring,x,z)
    if(d>17)heights[n]=level(x,z)-4
    else if(d>-13){const far=26+d;heights[n]=Math.min(was[n],ground(x-u*far+cx,z-v*far+cz)+2)}
    // The way up, between the bastion and the hall in the north.
    const [a,b]=local(propylaia,x,z),up=-a-15
    if(up>-4&&d<2)heights[n]=Math.max(heights[n],(142.6-.285*up)*(1-smooth(17,52,Math.abs(b)))+(was[n]-6)*smooth(17,52,Math.abs(b)))
  }
  return (x,z)=>inside(ring,x-cx,z-cz)?level(x-cx,z-cz):undefined
}
function ground(m,ring,[cx,cz],year){
  const step=2,xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x0=Math.floor(Math.min(...xs)/step)*step-step,z0=Math.floor(Math.min(...zs)/step)*step-step,nx=Math.ceil((Math.max(...xs)-x0)/step)+2,nz=Math.ceil((Math.max(...zs)-z0)/step)+2,near=Array.from({length:nx*nz},(_,n)=>edge(ring,x0+n%nx*step,z0+Math.floor(n/nx)*step)[0])
  const way=[[-113,-26],[-90,-28],[-60,-31],[-30,-31],[10,-34],[44,-34],[58,-14],[52,2]],on=(x,z)=>{let best=Infinity;for(let i=1;i<way.length;i++){const [ax,az]=way[i-1],[bx,bz]=way[i],t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/((bx-ax)**2+(bz-az)**2)));best=Math.min(best,Math.hypot(x-ax-t*(bx-ax),z-az-t*(bz-az)))}return best}
  const first=m.count,corners=[],corner=n=>corners[n]??=[x0+n%nx*step,z0+Math.floor(n/nx)*step,near[n]]
  const face=(...c)=>{
    // Cut off along the wall.
    const out=[];for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];if(a[2]>=0)out.push(a);if(a[2]>=0!==b[2]>=0){const t=a[2]/(a[2]-b[2]);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),0])}}
    for(let i=2;i<out.length;i++){const p=[out[0],out[i],out[i-1]].map(c=>[c[0]+cx,c[3]??=level(c[0],c[1]),c[1]+cz]);m.tri(...p,grey,ROCK+.1,...p.map(q=>[q[0],q[2]]))}
  }
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=corner(j*nx+i),b=corner(j*nx+i+1),c=corner((j+1)*nx+i),d=corner((j+1)*nx+i+1);if(Math.max(a[2],b[2],c[2],d[2])<=0)continue;face(a,b,c);face(b,d,c)}
  // Light that passes evenly, and the colour of what lies there: trodden earth on the way and terraces, bare rock elsewhere.
  // Up to six triangles share a corner, which is worked out once.
  const known=new Map()
  const look=(x,z)=>{
    const e=.8,u=(level(x-e,z)-level(x+e,z))/(2*e),v=(level(x,z-e)-level(x,z+e))/(2*e),l=Math.hypot(u,1,v),steep=smooth(.25,.8,Math.hypot(u,v))
    const [a,b]=local(parthenon,x,z),built=year<-466?0:smooth(-3,2,Math.min(a+38,58-a,b+19,26-b)),path=Math.max(1-smooth(4,9,on(x,z)),built*.8)*(1-steep)
    return [u/l*127,127/l,v/l*127,...grey.map((g,k)=>{const c=(g*(1-path)+trodden[k]*path)*(1-steep)+cliff[k]*steep;return 255*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)})].map(Math.round)
  }
  for(let i=first;i<m.count;i++){
    const x=m.at[i*3]-cx,z=m.at[i*3+2]-cz,key=Math.round(x*50)*1e5+Math.round(z*50)
    let is=known.get(key);if(!is)known.set(key,is=look(x,z))
    for(let k=0;k<3;k++){m.normal[i*4+k]=is[k];m.colour[i*4+k]=is[k+3]}
  }
}
// The walls stand on cliffs. How deep the masonry goes on each side is an estimate after photographs of today.
function cliffs(m,ring,[cx,cz],ground,year){
  const next=random(41),line=[]
  for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/3.2));for(let k=0;k<n;k++)line.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n])}
  const n=line.length,deep=([x,z])=>x<-134?z<-30?8:9.5:z>0?year<-466?5:15:x>100?9:5.5
  const columns=line.map((p,i)=>{
    const a=line[(i+n-2)%n],b=line[(i+2)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),out=[(b[1]-a[1])/l,-(b[0]-a[0])/l],top=level(p[0]-out[0]*.8,p[1]-out[1]*.8)
    let foot=Infinity;for(const r of [7,11,15])foot=Math.min(foot,ground(p[0]+out[0]*r+cx,p[1]+out[1]*r+cz))
    const wall=Math.max(foot-1,top-deep(p)-1.2*Math.sin(i*.31)),rows=[[p[0]+cx,wall,p[1]+cz]],reach=Math.min(11,2+(wall-foot)*.3)
    for(let k=1;k<=6;k++){const t=k/6,r=.4+reach*t**1.25+(next()-.5)*2.1*Math.min(1,(1.15-t)*3),h=wall+(foot-3-wall)*t+(next()-.5)*(wall-foot)*.09;rows.push([p[0]+out[0]*r+cx+(next()-.5),h,p[1]+out[1]*r+cz+(next()-.5)])}
    return {p,top,out,rows}
  })
  const cut=year<-466?[1.7,1.1]:[1.35,.52]
  for(let i=0;i<n;i++){
    const a=columns[(i+1)%n],b=columns[i],open=b.p[0]<-139&&b.p[1]<-11&&b.p[1]>-31.5,rail=open?-.1:b.p[1]>0||b.p[0]>120?1.1:1.5
    const at=(q,s,y)=>[q.p[0]+cx-q.out[0]*s,y,q.p[1]+cz-q.out[1]*s],l=Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]),mean=(a.top+b.top)/2,low=(a.rows[0][1]+b.rows[0][1])/2,thick=1.1
    // A wall leans back a little. Outside, its top, inside.
    const wide=l/cut[0],from=i*3.2/cut[0]
    m.quad(a.rows[0],b.rows[0],at(b,.35,b.top+rail),at(a,.35,a.top+rail),year<-466?cliff:lime,ASHLAR,wide,(mean+rail-low)/cut[1],0,from)
    if(rail>0){m.quad(at(a,.35,a.top+rail),at(b,.35,b.top+rail),at(b,thick,b.top+rail),at(a,thick,a.top+rail),lime);m.quad(at(b,thick,b.top-.6),at(a,thick,a.top-.6),at(a,thick,a.top+rail),at(b,thick,b.top+rail),lime,ASHLAR,wide,3)}
    for(let k=1;k<a.rows.length;k++){
      const [q,r,s,t]=[a.rows[k],b.rows[k],b.rows[k-1],a.rows[k-1]],tone=k>5?leafy:(i*7+k*3)%5<2?cliff:grey,p=v=>[v[0]*.7+v[2]*.7,v[1]]
      m.tri(q,r,s,tone,ROCK+.1,p(q),p(r),p(s));m.tri(q,s,t,tone,ROCK+.1,p(q),p(s),p(t))
    }
  }
  return columns
}
// Column drums and beams of the temple that the Persians burned, built into the north wall.
function trophies(m,columns,[cx,cz]){
  const north=columns.filter(c=>c.out[1]<-.7)
  let drums=0
  for(const c of north){
    const {p,out,top}=c,f={x:p[0]+cx,z:p[1]+cz,ux:-out[1],uz:out[0]}
    if(p[0]>-30&&p[0]<26&&drums<13){drums++;for(const a of [-.8,1])limb(m,put(f,a*.98,0,top-1.6).map((v,i)=>v-(i===1?0:out[i/2]*.4)),put(f,a*.98,0,top-1.6).map((v,i)=>v+(i===1?0:out[i/2]*.22)),.93,.93,'marble',14),cap(m,put(f,a*.98,0,top-1.6),out,.93)}
    else if(p[0]>-86&&p[0]<-60){const q=(a,y)=>{const [x,,z]=put(f,a,0,0);return [x+out[0]*.12,y,z+out[1]*.12]};m.quad(q(1.65,top-2.4),q(-1.65,top-2.4),q(-1.65,top-.2),q(1.65,top-.2),'relief',TRIGLYPHS,2,1)}
  }
}
function cap(m,[x,y,z],out,r){const q=t=>[x+out[0]*.22-out[1]*r*Math.cos(t),y+r*Math.sin(t),z+out[1]*.22+out[0]*r*Math.cos(t)];for(let i=0;i<14;i++){const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2;m.tri([x+out[0]*.22,y,z+out[1]*.22],q(b),q(a),'marble')}}

/* Parts of temples */
// The four outer faces of a body on the rectangle l x w, in pieces that follow the curve of the floor.
const flat=()=>0
function band(m,f,l,w,y0,y1,tone,{kind=0,wide=1,narrow=1,from=0,to=1,rise=flat,parts=8,out=0}={}){
  const q=(a,b,y)=>put(f,a,b,y+rise(a,b)),run=(ax,bx,az,bz,bays,n)=>{for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,at=(t,y,o)=>q(ax+(bx-ax)*t+(ax===bx?Math.sign(ax)*o:0),az+(bz-az)*t+(az===bz?Math.sign(az)*o:0),y);m.quad(at(a,y0,0),at(b,y0,0),at(b,y1,out),at(a,y1,out),tone,kind,bays/n,to,from,a*bays)}}
  run(-l/2,l/2,w/2,w/2,wide,parts);run(l/2,-l/2,-w/2,-w/2,wide,parts);run(l/2,l/2,w/2,-w/2,narrow,Math.ceil(parts/2));run(-l/2,-l/2,-w/2,w/2,narrow,Math.ceil(parts/2))
}
// A level ring between two rectangles, seen from above, or from below with `under`.
function ledge(m,f,l,w,l2,w2,y,tone,{rise=flat,under,parts=8,kind=0}={}){
  for(const [s,long] of [[1,true],[-1,true],[1,false],[-1,false]])for(let i=0;i<parts;i++){
    const c=(t,o)=>long?put(f,(t-.5)*(o?l2:l)*s,s*(o?w2:w)/2,y+rise((t-.5)*l*s,s*w/2)):put(f,s*(o?l2:l)/2,(.5-t)*(o?w2:w)*s,y+rise(s*l/2,(.5-t)*w*s)),v=[c(i/parts,0),c((i+1)/parts,0),c((i+1)/parts,1),c(i/parts,1)]
    m.quad(...(under?v.reverse():v),tone,kind,1,1)
  }
}
const floor_=(m,f,l,w,y,tone,rise,parts=8)=>{const n=parts,k=Math.max(2,Math.round(parts*w/l));for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=(a,b)=>{a=(a/n-.5)*l;b=(b/k-.5)*w;return put(f,a,b,y+rise(a,b))};m.quad(q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j),tone,SLABS,l/n/1.4,w/k/1.4,0,0)}}
// Doric: twenty flutes, a slight swelling, a round cushion and a square slab.
function doric(m,f,a,b,r,y0,y1,tone='marble',n=16){
  const p=m.posts||m,[x,,z]=put(f,a,b,0),slab=r*.37,cushion=r*.36,neck=y1-slab-cushion,h=neck-y0,top=r*.78
  let last=r;for(let i=1;i<=3;i++){const t=i/3,q=r+(top-r)*t+r*.02*Math.sin(t*Math.PI);drum(p,x,z,last,q,y0+h*(i-1)/3,y0+h*t,tone,n,FLUTES,10);last=q}
  drum(p,x,z,top,r*1.05,neck,neck+cushion*.7,tone,n);drum(p,x,z,r*1.05,r*1.06,neck+cushion*.7,neck+cushion,tone,n);box(p,{...f,x,z},-r*1.07,r*1.07,-r*1.07,r*1.07,y1-slab,y1,tone)
}
// Ionic: a moulded base and a capital whose scrolls look along the first direction of the frame g.
function ionic(m,f,a,b,r,y0,y1,g=f,n=14){
  const p=m.posts||m,[x,,z]=put(f,a,b,0),c={...g,x,z},base=r*.95,cap_=r*1.15,neck=y1-cap_,k=r*.84
  drum(p,x,z,r*1.42,r*1.38,y0,y0+base*.35,'marble',n);drum(p,x,z,r*1.12,r*1.12,y0+base*.35,y0+base*.6,'marble',n);drum(p,x,z,r*1.3,r*1.05,y0+base*.6,y0+base,'marble',n)
  drum(p,x,z,r,k,y0+base,neck-r*.5,'marble',n,FLUTES,12);drum(p,x,z,k,k*1.02,neck-r*.5,neck,'relief',n);drum(p,x,z,k,r*1.15,neck,neck+cap_*.4,'marble',n)
  for(const s of [-1,1]){limb(p,put(c,-r*1.05,s*r*1.15,neck+cap_*.35),put(c,r*1.05,s*r*1.15,neck+cap_*.35),r*.46,r*.46,'marble',8);for(const e of [-1,1]){const o=put(c,e*r*1.06,s*r*1.15,neck+cap_*.35),q=t=>[o[0]-c.uz*Math.cos(t)*r*.46,o[1]+Math.sin(t)*r*.46,o[2]+c.ux*Math.cos(t)*r*.46];for(let i=0;i<8;i++){const u=i/8*Math.PI*2,v=(i+1)/8*Math.PI*2;e>0?p.tri(o,q(v),q(u),'relief'):p.tri(o,q(u),q(v),'relief')}}}
  box(p,c,-r*1.05,r*1.05,-r*1.3,r*1.3,neck+cap_*.45,y1,'marble')
}
// Three steps and a floor, whose top lies at y+high.
function base(m,f,l,w,y,high,tread,rise=flat,low=skirt){
  const each=high/3
  for(let i=0;i<3;i++){const e=(2-i)*tread*2;band(m,f,l+e,w+e,i?y+i*each:y-low,y+(i+1)*each,'marble',{kind:ASHLAR,wide:(l+e)/1.5,narrow:(w+e)/1.5,to:1,rise,from:0});if(i<2)ledge(m,f,l+e,w+e,l+e-tread*2,w+e-tread*2,y+(i+1)*each,'marble',{rise})}
  floor_(m,f,l,w,y+high,'marble',rise,rise===flat?4:10)
}
// Palmettes on a roof: a fan of leaves on a stem, turned like the front.
function palmette(m,f,a,b,y,t){
  for(const d of [-1,-.66,-.33,0,.33,.66,1]){const u=Math.abs(d),tip=put(f,a,b+d*t*.42,y+t*(1-.42*u));limb(m,put(f,a,b+d*t*.08,y+t*.2),put(f,a,b+d*t*.3,y+t*(.68-.18*u)),t*.045,t*.075,'marble',4);limb(m,put(f,a,b+d*t*.3,y+t*(.68-.18*u)),tip,t*.075,t*.02,'marble',4)}
  limb(m,put(f,a,b,y-.2),put(f,a,b,y+t*.4),t*.12,t*.05,'marble',5)
}
// Seated and lying figures of the gables. s says to which side the head of a lying one looks.
function seated(m,f,y,h,tone,s=1){
  const p=(a,b,q)=>put(f,a*h,b*h,y+q*h),part=(a,b,r0,r1,n=6)=>limb(m,a,b,r0*h,r1*h,tone,n)
  box(m,f,-.18*h,.06*h,-.2*h,.2*h,y,y+.36*h,'marble');part(p(-.05,0,.34),p(-.03,0,.74),.17,.14,7);part(p(-.03,0,.74),p(-.02,0,.84),.14,.05);part(p(-.02,0,.84),p(0,0,1),.075,.05)
  for(const e of [-1,1]){part(p(-.02,e*.08,.4),p(.24,e*.1,.42),.095,.075,5);part(p(.24,e*.1,.42),p(.22,e*.1,0),.075,.07,5);part(p(-.02,e*.15,.74),p(.08,e*.22,.52),.045,.035,4)}
  part(p(.08,s*.22,.52),p(.22,s*.26,.62),.035,.03,4)
}
function lying(m,f,y,h,tone,s=1){
  const p=(a,b,q)=>put(f,a*h,s*b*h,y+q*h),part=(a,b,r0,r1,n=6)=>limb(m,a,b,r0*h,r1*h,tone,n)
  part(p(0,0,.24),p(0,.62,.62),.24,.21,7);part(p(0,.62,.62),p(0,.72,.78),.18,.07);part(p(0,.72,.78),p(0,.8,1),.1,.08);part(p(.05,0,.22),p(.08,-.7,.42),.18,.13);part(p(.08,-.7,.42),p(.06,-1.3,.1),.12,.07);part(p(-.05,0,.2),p(-.04,-1.15,.12),.17,.08);part(p(0,.6,.55),p(.08,.74,.08),.08,.06,4)
}
const upright=(m,f,a,b,y,h,tone,look=0)=>{const [x,,z]=put(f,a,b,0);statue(m,x,z,y,h,tone,{turn:Math.atan2(f.ux,f.uz)+look,fine:h>1.7})}

/* The Parthenon after its measured plan: floor 30.88 x 69.50 m, columns 10.43 m high and 1.905 m thick, the corner ones 1.947 m. */
function drawParthenon(m,f,y,h){
  const l=69.5,w=30.88,rise=(a,b)=>.07*(1-(b/(w/2))**2)+.1*(1-(a/(l/2))**2)-.03,up=(a,b)=>Math.max(-.03,rise(a,b))
  base(m,f,l,w,y,1.6,.7,up)
  const fl=y+1.6,top=fl+10.43,beam=3.3,e=1.02,along=i=>i===0?-l/2+e:i===16?l/2-e:-l/2+e+3.69+(i-1)*4.292,across=i=>i===0?-w/2+e:i===7?w/2-e:-w/2+e+3.69+(i-1)*4.292
  const set=(a,b,corner)=>doric(m,f,a,b,corner?.973:.952,fl+up(a,b),top+up(a,b))
  for(let i=0;i<17;i++)for(const s of [0,7])set(along(i),across(s),i===0||i===16)
  for(let j=1;j<7;j++)for(const i of [0,16])set(along(i),across(j))
  // The house of the goddess: two rooms, a porch of six columns at each end, two steps higher.
  const cl=59,cw=21.7,in_=fl+.7,wall=cl-11.5
  for(const [d,q] of [[.4,.35],[0,.7]]){band(m,f,cl+d,cw+d,fl-.1,fl+q,'marble',{rise:up});}
  floor_(m,f,cl,cw,in_,'marble',up)
  box(m,f,-wall/2,wall/2,-cw/2,cw/2,in_-.3,top+1.4,'marble',null,ASHLAR,2.44,.52)
  for(const s of [1,-1]){
    for(let j=0;j<6;j++)doric(m,f,s*(cl/2-1),-cw/2+1+(cw-2)*j/5,.84,in_,top-.1,'marble',14)
    for(const r of [-1,1])box(m,f,Math.min(s*wall/2,s*(cl/2-4.2)),Math.max(s*wall/2,s*(cl/2-4.2)),r>0?cw/2-1.2:-cw/2,r>0?cw/2:-cw/2+1.2,in_,top,'marble',null,ASHLAR,2.44,.52)
    // The doors, near 10 m high, with their frame.
    const g=s>0?f:back(f),q=(b,t)=>put(g,wall/2+.09,b,in_+t);box(m,g,wall/2,wall/2+.3,-3,3,in_,in_+10.2,'marble');m.quad(put(g,wall/2+.33,2.45,in_),put(g,wall/2+.33,-2.45,in_),put(g,wall/2+.33,-2.45,in_+9.6),put(g,wall/2+.33,2.45,in_+9.6),'bronze',ASHLAR,2,5)
    if(s>0)for(const r of [-1,1])m.quad(q(r*7.2+1.25,4.2),q(r*7.2-1.25,4.2),q(r*7.2-1.25,7),q(r*7.2+1.25,7),'shade')
  }
  // The procession of the Panathenaia runs around the top of the house, 1 m high.
  band(m,f,cl-.1,cw-.1,top-.1,top+1.15,'marble');band(m,f,cl,cw,top+.15,top+1.15,'relief',{kind:PROCESSION,wide:cl/1.1,narrow:cw/1.1});ledge(m,f,l-2,w-2,cl-.3,cw-.3,top+2.6,'blue',{under:true})
  // Beams: 33 grooved blocks on each long side and 15 on the short ones, with painted reliefs between them.
  const bl=l-.62,bw=w-.62,g0=top+beam-.6
  band(m,f,bl,bw,top,g0,'marble',{kind:TRIGLYPHS,wide:32.39,narrow:14.39,from:.06,to:.87,rise:up});band(m,f,bl-1.8,bw-1.8,top,g0,'marble',{rise:up});ledge(m,f,bl,bw,bl-1.8,bw-1.8,top,'marble',{rise:up,under:true})
  // The cornice stands out, its lower side painted blue with red edges.
  const gl=bl+1.5,gw=bw+1.5
  ledge(m,f,gl,gw,bl,bw,g0+.05,'blue',{under:true,rise:up});band(m,f,gl,gw,g0+.05,g0+.18,'red',{rise:up});band(m,f,gl+.06,gw+.06,g0+.18,top+beam,'marble',{rise:up});ledge(m,f,gl+.06,gw+.06,bl-1.6,bw-1.6,top+beam,'marble',{rise:up})
  const eave=top+beam+.05,high=y+h-eave
  pediment(m,f,-gl/2-.05,gl/2+.05,-gw/2-.15,gw/2+.15,eave,high,'marble','marble','blue',1.15)
  sculptures(m,f,gl/2-.62,gw/2-1.6,eave+.05,high-.75)
  for(const s of [1,-1]){palmette(m,s>0?f:back(f),gl/2-.3,0,y+h-.1,2.7);for(const r of [-1,1])victory(m,{...(s>0?f:back(f)),...at2(s>0?f:back(f),gl/2-.4,r*(gw/2-.5))},eave+.75,1.9)}
  // Palmettes along the eaves, one above every joint of the tiles.
  for(const s of [-1,1])for(let i=1;i<32;i++){const [x,,z]=put(f,-gl/2+gl*i/32,s*(gw/2+.1),0);box(m,{...f,x,z},-.16,.16,-.05,.05,eave+.6,eave+1.05,i%2?'marble':'relief')}
}
// The gables: in the east the birth of Athena, in the west her quarrel with Poseidon. Who stands where follows the usual restorations.
function sculptures(m,f,a,half,y,high){
  const room=b=>high*(1-Math.abs(b)/half)-.12
  for(const s of [1,-1]){
    const g=s>0?f:back(f),tone=i=>robes[(i*5+(s>0?0:2))%robes.length],spot=b=>({...g,...at2(g,a,b)}),one=(kind,b,size,i,e=1)=>{const h=Math.min(size,room(b));if(h>.35)kind==='s'?upright(m,g,a,b,y,h,tone(i),e*.5):(kind==='t'?seated:lying)(m,spot(b),y,h,tone(i),e)}
    const steed=(b,h,e)=>{const c={...spot(b),ux:g.ux*e,uz:g.uz*e};horse(m,c,y-.05,h,robes[0],1)}
    if(s>0){
      one('t',0,3.05,3);one('s',2,2.75,0,-1);one('s',-2,2.75,2,1);one('s',3.5,2.45,4,1);one('s',-3.5,2.45,1,-1);one('t',5,2.25,5,-1);one('t',-5,2.25,0);one('s',-6.4,1.95,4);one('t',7.4,1.75,1,-1);one('t',-7.8,1.6,5);one('t',8.7,1.4,2,-1);one('l',10.5,.95,5,-1);one('l',-10.2,1,3,1)
      for(const e of [-1,1])for(const d of [0,.5]){const b=e*(12.2+d);limb(m,put(g,a-.2+d*.5,b,y-.1),put(g,a+.1+d*.5,b+e*.1,y+.42),.2,.12,robes[0],5);limb(m,put(g,a+.1+d*.5,b+e*.1,y+.42),put(g,a+.35+d*.5,b+e*.5,y+.25),.12,.06,robes[0],5)}
    }else{
      one('s',.95,2.95,1,1);one('s',-.95,2.95,3,-1)
      // Between them the olive tree of Athena.
      limb(m,put(g,a-.1,0,y),put(g,a-.1,.1,y+2.3),.1,.07,'wood',5);for(const [b,q] of [[0,2.6],[.4,2.3],[-.35,2.35]])drum(m,...put(g,a-.1,b,0).filter((_,i)=>i!==1),.38,.05,y+q-.3,y+q+.3,leafy,6)
      for(const e of [-1,1]){steed(e*3.4,2.05,e);steed(e*4.05,1.95,e);one('s',e*5.5,2.05,4+e,e);one('s',e*6.5,1.85,2+e,-e);one('t',e*7.9,1.6,3-e,-e);one('t',e*9.3,1.25,5,e);one('l',e*11.1,.8,1+e,-e)}
    }
  }
}
// Nike with spread wings.
function victory(m,f,y,h,tone='marble'){
  upright(m,f,0,0,y,h,tone)
  for(const s of [-1,1]){const a=put(f,-.08*h,s*.1*h,y+.7*h),b=put(f,-.2*h,s*.42*h,y+1.02*h),c=put(f,-.2*h,s*.34*h,y+.4*h);m.tri(a,b,c,tone);m.tri(a,c,b,tone)}
}

/* The Propylaia after its measures: fronts 21.16 m wide, Doric columns 8.81 m, Ionic ones 10.29 m, wings with columns of 5.85 m. */
function drawPropylaia(m,f,y,h){
  const west=y,east=y+1.43,p=(a,b,q)=>put(f,a,b,q),rows=[-9.985,-6.355,-2.725,2.725,6.355,9.985],hall=9.06
  box(m,f,-12.4,4.5,-11.3,11.3,y-skirt,west,'marble','marble',ASHLAR,1.5,.5);for(let i=1;i<4;i++)box(m,f,-12.4-i*.42,-12.3,-11.3-.1,11.4,y-skirt,west-i*.32,'marble','marble')
  box(m,f,4.4,12.6,-11.3,11.3,y-skirt,east,'marble','marble',ASHLAR,1.5,.5);for(let i=1;i<3;i++)box(m,f,12.5,12.6+i*.4,-11.3,11.3,y-skirt,east-i*.3,'marble','marble')
  for(const b of rows){doric(m,f,-11.3,b,.78,west,west+8.81);doric(m,f,11.4,b,.76,east,east+8.6)}
  for(const s of [-1,1]){box(m,f,-9.4,10,s>0?hall:-hall-1.3,s>0?hall+1.3:-hall,west,west+8.9,'marble',null,ASHLAR,1.7,.5);for(const a of [-7.2,-3.4,.4])ionic(m,f,a,s*2.6,.52,west,west+10.29,side(f))}
  // Five steps, the middle way for animals left open, and the wall with five gates.
  for(let i=0;i<5;i++)for(const s of [-1,1])box(m,f,2.6+i*.36,4.6,s>0?2.1:-hall,s>0?hall:-2.1,west-.1,west+(i+1)*.27,i===4?'slate':'marble')
  const g={...side(f),...at2(f,4.7,0)},holes=[[0,2.06,east+7.38],[-4.35,1.45,east+5.4],[4.35,1.45,east+5.4],[-7.3,.73,east+3.44],[7.3,.73,east+3.44]]
  box(m,f,4.1,5.3,-hall,hall,east+7.9,west+11.2,'marble',null,ASHLAR,1.7,.5)
  const parts=[-hall,...holes.toSorted((a,b)=>a[0]-b[0]).flatMap(([c,r])=>[c-r,c+r]),hall]
  for(let i=0;i<parts.length;i+=2)box(m,f,4.1,5.3,-parts[i+1],-parts[i],west,east+7.9,'marble',null,ASHLAR,1.7,.5)
  for(const [c,r,t] of holes){box(m,f,4.1,5.3,-c-r,-c+r,t,east+7.9,'marble');for(const s of [-1,1])box(m,f,4.4,4.55,s>0?-c+r*.12:-c-r,s>0?-c+r:-c-r*.12,east,t,c?'wood':'bronze',null,ASHLAR,1,4)}
  // Both halves have beams and gables of their own, the eastern one higher.
  for(const [a0,a1,t] of [[-12.2,4.7,west+8.81],[4.7,12.3,east+8.6]]){
    const c={...f,...at2(f,(a0+a1)/2,0)},l=a1-a0,w=21.5,b0=t+2.9
    band(m,c,l,w,t,b0-.55,'marble',{kind:TRIGLYPHS,wide:l/1.82,narrow:12.39,from:.06,to:.87});ledge(m,c,l,w,l-3,w-3,t,'marble',{under:true})
    ledge(m,c,l+1.2,w+1.2,l,w,b0-.55,'blue',{under:true});band(m,c,l+1.2,w+1.2,b0-.55,b0,'marble');box(m,c,-l/2+1.5,l/2-1.5,-w/2+1.5,w/2-1.5,t+1.7,t+1.8,'blue')
    pediment(m,c,-l/2-.6,l/2+.6,-w/2-.7,w/2+.7,b0,a0<0?h*.19:y+h-b0,'marble','marble','marble',.8)
  }
  // The hall of pictures in the north, a shallow porch in the south. Both open to the way up, their roofs slope to all sides.
  const wing=(a0,a1,b0,b1,face,room)=>{
    const c={...f,...at2(f,(a0+a1)/2,(b0+b1)/2)},l=a1-a0,w=b1-b0,t=west+5.85,line=face*(w/2-.8)
    for(let i=0;i<4;i++)box(m,c,-l/2-(3-i)*.32,l/2,-w/2-(face<0?(3-i)*.36:0),w/2+(face>0?(3-i)*.36:0),i?west-(4-i)*.3:west-1.25,west-(3-i)*.3,i?'marble':'slate','marble')
    box(m,c,-l/2-.9,l/2,-w/2,w/2,y-skirt,west-1.2,'stone','stone',ASHLAR,1.35,.5)
    for(const e of [-1,0,1])doric(m,c,e*2.51,line,.53,west,t,'marble',12)
    for(const e of [-1,1])box(m,c,e>0?l/2-1:-l/2,e>0?l/2:-l/2+1,Math.min(line-face*.5,line+face*.5),Math.max(line-face*.5,line+face*.5),west,t,'marble',null,ASHLAR,1,.5)
    if(room){
      const d=line-face*5.2,lo=Math.min(d,-face*w/2),hi=Math.max(d,-face*w/2);box(m,c,-l/2,l/2,lo,hi,west,t,'marble',null,ASHLAR,1.7,.5);for(const e of [-1,1])box(m,c,e>0?l/2-.8:-l/2,e>0?l/2:-l/2+.8,Math.min(d,line),Math.max(d,line),west,t,'marble',null,ASHLAR,1.7,.5)
      const q=(a,s,r)=>put(c,a,d+face*.06,west+r),open=(a,r,r0,r1)=>m.quad(...(face>0?[q(a-r,0,r0),q(a+r,0,r0),q(a+r,0,r1),q(a-r,0,r1)]:[q(a+r,0,r0),q(a-r,0,r0),q(a-r,0,r1),q(a+r,0,r1)]),'shade');open(-.6,1.15,0,4.4);open(-3.2,.6,1.7,4.1);open(2.1,.6,1.7,4.1)
    }else{box(m,c,-l/2+2.6,l/2,-face*w/2-.45,-face*w/2+.45,west,t,'marble',null,ASHLAR,1.7,.5);box(m,c,l/2-.9,l/2,-w/2,w/2,west,t,'marble',null,ASHLAR,1.7,.5);box(m,c,-l/2,-l/2+.9,-face*w/2-.45,-face*w/2+.45,west,t,'marble')}
    band(m,c,l,w,t,t+1.45,'marble',{kind:TRIGLYPHS,wide:l/1.25,narrow:w/1.25,from:.06,to:.87});ledge(m,c,l,w,l-2,w-2,t,'marble',{under:true});box(m,c,-l/2-.4,l/2+.4,-w/2-.4,w/2+.4,t+1.45,t+1.75,'marble')
    const s=w>l?side(c):c;hip(m,s,-Math.max(l,w)/2-.4,Math.max(l,w)/2+.4,-Math.min(l,w)/2-.4,Math.min(l,w)/2+.4,t+1.75,Math.min(l,w)*.17,'marble')
  }
  wing(-18.5,-6.5,-28.4,-12.7,1,true);wing(-16.1,-6.2,11.4,18.4,-1,false)
}

/* The Erechtheion: a house of 22.22 x 11.16 m on two levels, eastern columns 6.58 m, those of the north porch 7.63 m high. */
function drawErechtheion(m,f,y,h,[cx,cz],year){
  const low=y-3.15,fl=y+.75,top=fl+6.58,l=22.22,w=11.16,a0=-12,a1=a0+l,east=a1+2.6,q=(a,b,t)=>put(f,a,b,t),frieze=(c,l,w,t,s)=>{band(m,c,l,w,t,t+s*.95,'marble',{kind:ASHLAR,wide:l/1.6,narrow:w/1.6,to:3});band(m,c,l+.02,w+.02,t+s*.95,t+s*1.6,'slate',{kind:PROCESSION,wide:l/.75,narrow:w/.75});cornice(m,c,-l/2,l/2,-w/2,w/2,t+s*1.6,s*.42,s*.34);ledge(m,c,l,w,l-1.2,w-1.2,t,'marble',{under:true})}
  // Floors and walls, the western half three metres deeper.
  box(m,f,a0,east+.1,-w/2-.1,w/2+.1,low-6,fl,'marble','marble',ASHLAR,1.3,.5);for(let i=0;i<2;i++)box(m,f,a1-2,east+.4*(2-i),-w/2-.4*(2-i),w/2+.4*(2-i),y-4,y+.25*(i+1),'marble')
  box(m,f,a0,a1,-w/2,w/2,low-1,top,'marble',null,ASHLAR,1.3,.49)
  const door=(g,a,b,r,y0,y1)=>{box(m,g,a,a+.16,b-r-.4,b+r+.4,y0,y1+.5,'relief');m.quad(put(g,a+.18,b+r,y0),put(g,a+.18,b-r,y0),put(g,a+.18,b-r*.93,y1),put(g,a+.18,b+r*.93,y1),'shade')}
  door(f,a1,0,1.3,fl,fl+4.9);for(const b of [-3.4,3.4])door(f,a1,b,.42,fl+1.9,fl+4.2)
  for(let i=0;i<6;i++)ionic(m,f,a1+2.1,-w/2+.55+(w-1.1)*i/5,.36,fl,top,side(f))
  const all={...f,...at2(f,(a0+east)/2,0)},long=east-a0
  frieze(all,long,w,top,1);pediment(m,all,-long/2-.5,long/2+.5,-w/2-.55,w/2+.55,top+1.94,y+h-top-1.94,'marble','marble','marble',.5)
  // The west: four half columns between thin walls and grilles of wood, high above the court of Pandrosos.
  box(m,f,a0-.12,a0+.02,-w/2,w/2,low+3.7,low+4.1,'marble');for(let i=0;i<4;i++)ionic(m,f,a0-.05,-3.35+i*2.23,.31,low+4.1,top,side(f),10)
  const w_=back(f);for(let i=0;i<5;i++){const b=-4.5+i*2.25;m.quad(put(w_,-a0+.04,b+.72,low+5.5),put(w_,-a0+.04,b-.72,low+5.5),put(w_,-a0+.04,b-.72,top-.5),put(w_,-a0+.04,b+.72,top-.5),'wood',ASHLAR,5,7)}
  door(w_,-a0,-2.6,.65,low,low+2.45)
  // The north porch: four columns and one behind each corner, a rich door, coffers in blue.
  const n={...f,...at2(f,-10,-9.5)},nl=10.9,nw=6.7,nf=low+.75,nt=nf+7.63
  for(let i=0;i<3;i++)box(m,n,-nl/2-.36*(2-i),nl/2+.36*(2-i),-nw/2-.36*(2-i),nw/2,i?low+.25*i:low-6,low+.25*(i+1),'marble')
  for(const e of [-1.5,-.5,.5,1.5])ionic(m,n,e*3.1,-nw/2+.6,.41,nf,nt,f);for(const e of [-1,1])ionic(m,n,e*4.65,-nw/2+3.7,.41,nf,nt,side(f))
  door(turnedTo(f,-9.3),w/2,0,1.21,nf,nf+4.88)
  frieze(n,nl,nw,nt,1.05);m.quad(put(n,-nl/2+.6,-nw/2+.6,nt+.6),put(n,nl/2-.6,-nw/2+.6,nt+.6),put(n,nl/2-.6,nw/2,nt+.6),put(n,-nl/2+.6,nw/2,nt+.6),'blue',ASHLAR,8,5)
  const end=side(n);pediment(m,end,-nw/2-.45,nw/2+.4,-nl/2-.45,nl/2+.45,nt+2.05,1.45,'marble','marble','marble',.4)
  // The porch of the maidens: a wall of 1.8 m, six figures of 2.31 m, a flat roof.
  const s={...f,...at2(f,-9.05,7.5)},sl=5.6,sw=3.9,sy=y+1.85
  box(m,s,-sl/2-.2,sl/2+.2,-sw/2,sw/2+.2,y-4,y+.3,'marble');box(m,s,-sl/2,sl/2,-sw/2,sw/2,y+.3,sy,'marble','marble',ASHLAR,1.3,.75);cornice(m,s,-sl/2,sl/2,-sw/2,sw/2,sy-.16,.1,.16)
  for(const [a,b,e] of [[-2.35,1.55,1],[-.8,1.55,1],[.8,1.55,-1],[2.35,1.55,-1],[-2.35,-.1,1],[2.35,-.1,-1]])maiden(m,s,a,b,sy,2.31,e)
  box(m,s,-sl/2-.05,sl/2+.05,-sw/2,sw/2+.05,sy+2.31,sy+2.85,'marble',null,ASHLAR,1.8,.18);box(m,s,-sl/2-.3,sl/2+.3,-sw/2,sw/2+.3,sy+2.85,sy+3.2,'marble')
  // The court of Pandrosos with the sacred olive, the altar of Zeus below it and a low hall.
  const court={...f,...at2(f,-23.2,-.3)}
  for(const [c0,c1,d0,d1] of [[-10.6,10.6,6.3,7],[-10.6,-9.9,-6.6,6.3],[-10.6,3,-6.6,-6]])box(m,court,c0,c1,d0,d1,low-6,low+2.6,'stone','stone',ASHLAR,1.4,.5)
  box(m,court,-9.8,-6.6,-6,6.3,low+3,low+3.15,'wood',null);hip(m,side({...court,...at2(court,-8.2,.1)}),-6.5,6.5,-1.9,1.9,low+3.1,.75,'tile');for(let i=0;i<5;i++)doric(m,court,-6.8,-5+i*2.55,.2,low,low+3.05,'marble',8)
  olive(m,put(court,8.1,1.6,low),4.6);box(m,court,5.6,7,.9,2.2,low-.5,low+1,'marble');cornice(m,court,5.6,7,.9,2.2,low+1,.12,.18)
}
const turnedTo=(f,a)=>({...at2(f,a,0),ux:f.uz,uz:-f.ux})
function olive(m,[x,y,z],h){
  limb(m,[x,y-.4,z],[x+.25,y+h*.3,z-.1],.42,.28,'wood',7);const ends=[[1.1,.62,.3],[-1,.66,-.5],[.2,.78,-1],[-.1,.7,1.05]]
  for(const [u,v,w] of ends){limb(m,[x+.25,y+h*.28,z-.1],[x+u*h*.2,y+h*v,z+w*h*.2],.2,.08,'wood',5);const first=m.count,[px,py,pz]=[x+u*h*.24,y+h*v,z+w*h*.24],r=h*.27;for(const [a,b,c,d] of [[-.7,.35,-.25,.95],[-.25,.95,.35,.85],[.35,.85,.8,.1]])drum(m,px,pz,r*b,r*d,py+r*a,py+r*c,leafy,8);for(let i=first;i<m.count;i++){const a=m.at[i*3]-px,b=m.at[i*3+1]-py+r*.3,c=m.at[i*3+2]-pz,k=Math.hypot(a,b,c)||1;m.normal[i*4]=a/k*127;m.normal[i*4+1]=b/k*127;m.normal[i*4+2]=c/k*127}}
}
// A maiden: one knee forward, the robe in deep folds, plaits at the neck, a cushion on the head.
function maiden(m,f,a,b,y,h,lean){
  const [x,,z]=put(f,a,b,0),n=14,rows=[[0,.15,.125],[.03,.14,.12],[.3,.132,.115],[.46,.138,.12],[.5,.145,.125],[.52,.125,.108],[.6,.112,.1],[.66,.13,.112],[.74,.148,.112],[.79,.13,.09],[.815,.062,.062],[.84,.056,.06],[.87,.066,.074],[.905,.064,.07],[.925,.075,.08],[.95,.1,.1],[1,.118,.118]],first=m.count
  const at=([q,r,d],i)=>{const t=i/n*Math.PI*2,fold=q<.5?1+.07*Math.cos(t*7):1,c=Math.cos(t)*r*fold,s=Math.sin(t)*d*fold,knee=q>.1&&q<.42?.035*Math.max(0,Math.cos(t-(Math.PI/2+lean*.45)))*Math.sin((q-.1)/.32*Math.PI):0;return put(f,a+(c+lean*.012*Math.sin(q*3))*h,b+(s+knee)*h,y+q*h)}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)m.quad(at(rows[j-1],i+1),at(rows[j-1],i),at(rows[j],i),at(rows[j],i+1),'marble',j<5?FLUTES:0,1,1,0,i)
  m.round(first,x,z)
  for(const s of [-1,1]){limb(m,put(f,a+s*.13*h,b,y+.755*h),put(f,a+s*.155*h,b,y+.6*h),.036*h,.03*h,'marble',6);limb(m,put(f,a+s*.155*h,b,y+.6*h),put(f,a+s*.15*h,b+.02*h,y+.45*h),.03*h,.022*h,'marble',6)}
}

/* The temple of Athena Nike on its bastion: four columns at each end, about 8.2 x 5.4 m and 7 m high. */
function drawNike(m,f,y,h,[cx,cz],year){
  const l=8.17,w=5.4,fl=y+.75,top=fl+4.05,p=(a,b,q)=>put(f,a,b,q)
  base(m,f,l,w,y,.75,.32,flat,3);box(m,f,-2.1,2.1,-w/2+.35,w/2-.35,fl,top+.3,'marble',null,ASHLAR,1.2,.45)
  for(const s of [1,-1])for(let j=0;j<4;j++)ionic(m,f,s*(l/2-.38),-w/2+.42+(w-.84)*j/3,.26,fl,top,side(f),12)
  m.quad(p(2.13,.75,fl),p(2.13,-.75,fl),p(2.13,-.75,fl+3.2),p(2.13,.75,fl+3.2),'shade')
  band(m,f,l-.1,w-.1,top,top+.55,'marble',{kind:ASHLAR,wide:4,narrow:3,to:3});band(m,f,l-.08,w-.08,top+.55,top+1,'relief',{kind:PROCESSION,wide:l/.5,narrow:w/.5});ledge(m,f,l-.1,w-.1,l-1,w-1,top,'marble',{under:true})
  cornice(m,f,-l/2+.05,l/2-.05,-w/2+.05,w/2-.05,top+1,.32,.28);pediment(m,f,-l/2-.3,l/2+.3,-w/2-.35,w/2+.35,top+1.28,y+h-top-1.28,'marble','marble','blue',.35)
  for(const s of [1,-1])victory(m,{...(s>0?f:back(f)),...at2(s>0?f:back(f),l/2+.1,0)},y+h-.1,.9,'gold')
  altar(m,side({...f,...at2(f,7.4,0)}),y,2.2)
  // The parapet with its reliefs of Victories, 1 m high.
  if(year>=-415){const c=[[-137.4,3.3],[-153.6,3],[-154.4,-6.6],[-141.5,-9.9]];for(let i=0;i<3;i++){const [ax,az]=c[i],[bx,bz]=c[i+1],k=Math.hypot(bx-ax,bz-az),g={x:(ax+bx)/2+cx,z:(az+bz)/2+cz,ux:(bx-ax)/k,uz:(bz-az)/k};box(m,g,-k/2,k/2,-.75,-.5,y,y+1.35,'marble');box(m,g,-k/2,k/2,.45,.62,y+.1,y+1.3,'relief','marble',PROCESSION,.8,1.2);box(m,g,-k/2,k/2,-.6,.62,y+.05,y+1.38,'marble')}}
}
// The hall for bronzes and armour. The south wall of the citadel cuts off its corner.
function drawStore(m,f,y,h){
  const ring=[[-91,-2.8],[-50,-2.8],[-50,11.2],[-72.8,11.2],[-84,4.2],[-91,-.15]],eave=h*.62,roof=b=>y+eave+(h-eave)*(1-Math.abs(b-4.2)/7.4),p=(a,b,q)=>put(f,a,b,q),fl=y+.4
  for(let i=1;i<ring.length;i++){const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];if(i===ring.length-1){m.quad(p(a,-1.2,y-4),p(a,b,y-4),p(a,b,roof(b)),p(a,-1.2,roof(-1.2)),'marble',ASHLAR,2,h);continue}
    const mid=i===1?[[a,b],[a,4.2],[c,d]]:[[a,b],[c,d]];for(let k=1;k<mid.length;k++){const [u,v]=mid[k-1],[s,t]=mid[k];m.quad(p(s,t,y-5),p(u,v,y-5),p(u,v,roof(v)),p(s,t,roof(t)),'marble',ASHLAR,Math.hypot(s-u,t-v)/1.4,(h+3)/.5);m.quad(p(u,v,y-5),p(s,t,y-5),p(s,t,roof(t)),p(u,v,roof(v)),'marble',ASHLAR,Math.hypot(s-u,t-v)/1.4,(h+3)/.5)}}
  box(m,f,-91,-50,-3.2,-.2,y-4,fl-.2,'marble','marble');box(m,f,-91,-50,-2.8,-.15,y-4,fl,'marble','marble');box(m,f,-88.2,-50,-.15,1.6,y-4,fl,'marble','marble')
  box(m,f,-88.2,-50,1.4,1.8,fl,y+eave+.6,'marble',null,ASHLAR,1.4,.5);for(const a of [-81,-70.5,-60])m.quad(p(a-1.1,1.36,fl),p(a+1.1,1.36,fl),p(a+1.1,1.36,fl+3.4),p(a-1.1,1.36,fl+3.4),'wood',ASHLAR,2,4)
  for(let i=0;i<18;i++)doric(m,f,-90.3+i*39.6/17,-2.3,.3,fl,y+eave-.95,'marble',12)
  box(m,f,-91,-50,-2.75,-1.9,y+eave-.95,y+eave-.05,'marble',null,TRIGLYPHS,1.16,.9)
  const slope=(list,s)=>{const q=([a,b])=>p(a,b,roof(b)+.12),u=([a,b])=>[a,Math.abs(b-4.2)*1.08];for(let i=2;i<list.length;i++)m.tri(q(list[0]),q(list[i-1]),q(list[i]),'tile',TILES+.1,u(list[0]),u(list[i-1]),u(list[i]))}
  slope([[-49.6,4.2],[-84.2,4.2],[-91.4,-.3],[-91.4,-3.3],[-49.6,-3.3]]);slope([[-49.6,4.2],[-49.6,11.6],[-72.4,11.6],[-84.2,4.2]])
}
// The Old Temple of Athena until the Persians burned it in 480. After that only its back room is thought to have stood, without columns.
function drawOld(m,f,y,h,year){
  const l=43.15,w=21.3,fl=y+1,top=fl+7.4,r=.82
  if(year<=-480){
    base(m,f,l,w,y,1,.45);for(let i=0;i<12;i++)for(const s of [-1,1])doric(m,f,-l/2+.95+i*(l-1.9)/11,s*(w/2-.95),r,fl,top,'relief');for(let j=1;j<5;j++)for(const s of [-1,1])doric(m,f,s*(l/2-.95),-w/2+.95+j*(w-1.9)/5,r,fl,top,'relief')
    box(m,f,-16.5,16.5,-6.7,6.7,fl,top+1,'stone',null,ASHLAR,1.5,.6);band(m,f,l-.5,w-.5,top,top+2.1,'relief',{kind:TRIGLYPHS,wide:22.39,narrow:10.39,from:.06,to:.87});box(m,f,-l/2+.5,l/2-.5,-w/2+.5,w/2-.5,top+1,top+1.1,'wood')
    for(const s of [-1,1])m.quad(...(s>0?[1.5,-1.5]:[-1.5,1.5]).map(b=>put(f,s*16.55,b,fl)),...(s>0?[-1.5,1.5]:[1.5,-1.5]).map(b=>put(f,s*16.55,b,fl+5.6)),'wood',ASHLAR,2,4)
    cornice(m,f,-l/2,l/2,-w/2,w/2,top+2.05,.6,.55);pediment(m,f,-l/2-.6,l/2+.6,-w/2-.7,w/2+.7,top+2.6,y+h-top-2.6,'tile','relief','blue',.9)
    for(const s of [1,-1]){const g=s>0?f:back(f);palmette(m,g,l/2+.3,0,y+h-.1,1.6);for(let i=-3;i<=3;i++)upright(m,g,l/2+.1,i*2.1,top+2.65,(y+h-top-3.1)*(1-Math.abs(i)/4.6),robes[(i+9)%6])}
    return
  }
  band(m,f,l,w,y-1,y+.35,'stone',{kind:ASHLAR,wide:l/1.4,narrow:w/1.4,to:2});floor_(m,f,l,w,y+.35,'paving',flat,8)
  const g={...f,...at2(f,-9,0)},t=y+6.6
  box(m,g,-7.5,7.5,-6.7,6.7,y,t,'stone',null,ASHLAR,1.4,.55);m.quad(put(g,-7.55,-1.3,y+.4),put(g,-7.55,1.3,y+.4),put(g,-7.55,1.3,y+4.8),put(g,-7.55,-1.3,y+4.8),'wood',ASHLAR,2,4)
  cornice(m,g,-7.5,7.5,-6.7,6.7,t,.35,.4,'stone');pediment(m,g,-8,8,-7.2,7.2,t+.4,2.3,'tile','stone','stone',.3)
}
const altar=(m,f,y,l=4,w=l*.6)=>{box(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.9,y-2,y+.3,'marble');box(m,f,-l/2,l/2,-w/2,w/2,y+.3,y+1.4,'marble',null,ASHLAR,1.2,.55);cornice(m,f,-l/2,l/2,-w/2,w/2,y+1.4,.15,.22)}

/* The bronze Athena on a base of 5.26 m. Spear, shield and helmet follow coins and texts; her height, about 9 m, is an estimate. */
function drawAthena(m,f,y,h){
  const p=(a,b,q)=>put(f,a,b,y+q),foot=1.9,t=h-foot-.75,b=t,at=q=>foot+q*t
  box(m,f,-2.63,2.63,-2.63,2.63,y-3,y+.4,'marble');box(m,f,-2.35,2.35,-2.35,2.35,y+.4,y+foot-.3,'slate',null,ASHLAR,1.2,.6);cornice(m,f,-2.35,2.35,-2.35,2.35,y+foot-.3,.18,.3)
  // The robe, the breastplate with its snakes, the head.
  const rows=[[0,.17,.14],[.04,.155,.13],[.3,.135,.115],[.47,.14,.12],[.5,.152,.13],[.52,.12,.105],[.62,.105,.09],[.7,.135,.1],[.78,.14,.09],[.815,.1,.07],[.83,.045,.045],[.86,.045,.05],[.885,.06,.07],[.93,.062,.075],[.97,.05,.06],[1,.012,.012]],n=18,first=m.count
  const spot=([q,r,d],i)=>{const u=i/n*Math.PI*2,k=q<.5?1+.08*Math.cos(u*9):1;return p(Math.cos(u)*d*k*t,Math.sin(u)*r*k*t,at(q))}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)m.quad(spot(rows[j-1],i+1),spot(rows[j-1],i),spot(rows[j],i),spot(rows[j],i+1),j>5&&j<10?'gold':'bronze',j<5?FLUTES:0,1,1,0,i)
  const [x,,z]=p(0,0,0);m.round(first,x,z)
  const part=(u,v,r0,r1,tone='bronze',k=8)=>limb(m,p(u[0]*b,u[1]*b,at(u[2])),p(v[0]*b,v[1]*b,at(v[2])),r0*b,r1*b,tone,k)
  // Helmet with its crest.
  part([-.01,0,.925],[-.005,0,1.0],.078,.04);for(let i=0;i<7;i++){const u=i/7*2.5-.6,v=(i+1)/7*2.5-.6;part([.075*Math.cos(u),0,.97+.085*Math.sin(u)],[.075*Math.cos(v),0,.97+.085*Math.sin(v)],.018,.018,'gold',5)}
  // The right hand on the spear, the left on the shield that stands beside her.
  part([0,.135,.775],[.07,.2,.66],.04,.033);part([.07,.2,.66],[.15,.21,.78],.032,.026);part([0,-.135,.775],[.02,-.2,.62],.04,.032);part([.02,-.2,.62],[.07,-.25,.5],.032,.026)
  limb(m,p(.15*b,.215*b,foot),p(.15*b,.215*b,h-.35),.075,.06,'wood',7);limb(m,p(.15*b,.215*b,h-.4),p(.15*b,.215*b,h),.14,.01,'gold',6)
  const r=.235*b,mid=p(.06*b,-.27*b,foot+r),q=(u,k,o)=>[mid[0]+(f.ux*Math.cos(u)*r*k)-f.uz*-o,mid[1]+Math.sin(u)*r*k,mid[2]+(f.uz*Math.cos(u)*r*k)+f.ux*-o]
  for(let i=0;i<24;i++){const u=i/24*Math.PI*2,v=(i+1)/24*Math.PI*2;for(const [k0,k1,o0,o1,tone] of [[1,.86,.02,.1,'gold'],[.86,.45,.1,.3,'bronze'],[.45,.02,.3,.36,'gold']])m.quad(q(u,k0,o0),q(v,k0,o0),q(v,k1,o1),q(u,k1,o1),tone);m.tri(q(v,1,.02),q(u,1,.02),mid,'wood')}
}

/* What stood in the open: altar, stairs, precincts and gifts to the goddess. */
function yard(m,c,year,columns){
  // Statues and visitors are too small to be seen from far away, like the columns.
  const small=m.posts||m,next=random(17),on=(x,z)=>level(x,z),spot=(x,z,deg)=>({...turned(x+c[0],z+c[1],deg)})
  // The great altar of Athena, east of the old temple.
  altar(m,spot(24,-56,81),on(24,-56),9,5)
  if(year>=-440){
    // Stairs cut in the rock and built up before the west front of the Parthenon.
    const f=moved(parthenon,c),y0=on(...[-46,10]),y1=155;for(let i=0;i<12;i++)box(m,f,-44.4+i*.42,-38.6,-16,20,y0-3,y0+(y1-y0)*(i+1)/12,'stone','stone')
    // The precinct of Pandion in the south-east.
    const p=moved(turned(112,4,-13),c),y=on(112,4)
    for(const [a0,a1,b0,b1] of [[-20,20,-9,-8.3],[-20,20,8.3,9],[-20,-19.3,-9,9],[19.3,20,-9,9],[-.35,.35,-9,-1.5]])box(m,p,a0,a1,b0,b1,y-3,y+2.2,'stone','stone',ASHLAR,1.4,.5)
    altar(m,side({...p,...at2(p,-9,0)}),y,2.6)
  }
  // Statues, reliefs and pillars on both sides of the way and north of the Parthenon. Hundreds are known; these places are invented.
  const gift=(x,z,look)=>{
    const y=on(x,z),f=spot(x,z,next()*20-10+look),k=next(),h=.5+next()*.8
    if(k<.16){box(small,f,-.12,.12,-.45,.45,y-.5,y+1.5+next(),'marble');return}
    if(k<.3){const [px,,pz]=put(f,0,0,0);box(small,f,-.45,.45,-.45,.45,y-.5,y+.3,'marble');drum(small,px,pz,.24,.2,y+.3,y+2.6,'marble',9,FLUTES,8);box(small,f,-.34,.34,-.34,.34,y+2.6,y+2.8,'marble');statue(small,px,pz,y+2.8,1.1,k<.24?'bronze':'marble');return}
    if(k<.36){box(small,f,-1.1,1.1,-.45,.45,y-.5,y+h+.5,'marble');horse(small,side(f),y+h+.5,2,'bronze',1);statue(small,...put(f,0,0,0).filter((_,i)=>i!==1),y+h+1.5,1.2,'bronze');return}
    box(small,f,-.42,.42,-.42,.42,y-.5,y+h,'marble');cornice(small,f,-.42,.42,-.42,.42,y+h-.12,.07,.12);statue(small,...put(f,0,0,0).filter((_,i)=>i!==1),y+h,1.75+next()*.35,k<.72?'bronze':robes[Math.floor(next()*6)],{turn:next()*6.28,fine:true})
  }
  const many=year<-479?.35:year<-440?.5:year<=267?1:.45
  const taken=year<-440?[]:[[parthenon,-46,38,-18.6,20],[erechtheion,-34,16,-13,12]]
  taken.push([old,-22,22,-9.5,9.5])
  const free=(x,z)=>!taken.some(([f,a0,a1,b0,b1])=>{const [a,b]=local(f,x,z);return a>a0&&a<a1&&b>b0&&b<b1})&&Math.hypot(x+82.4,z+35.6)>5
  const beside=(a,b,n)=>{for(let i=0;i<n;i++){const t=(i+.3+next()*.5)/n,s=i%2?1:-1,d=5.2+next()*2.4,l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=a[0]+t*(b[0]-a[0])-(b[1]-a[1])/l*s*d,z=a[1]+t*(b[1]-a[1])+(b[0]-a[0])/l*s*d;if(next()<many&&free(x,z))gift(x,z,0)}}
  beside([-107,-27],[-60,-31],20);beside([-60,-31],[-30,-31],12);beside([-28,-31],[42,-34],24);beside([46,-32],[58,-14],6)
  // The chariot for the victory over Boeotians and Chalkidians, and the bronze horse of Troy in the precinct of Artemis.
  if(year>=-506&&year<=300){const f=spot(-96,-41,60),y=on(-96,-41);box(m,f,-2.1,2.1,-2.3,2.3,y-1,y+1.1,'slate',null,ASHLAR,1.2,.55);cornice(m,f,-2.1,2.1,-2.3,2.3,y+1,.1,.18);chariot(m,f,y+1.18,2.3)}
  if(year>=-420&&year<=300){const f=spot(-104,-14,-60),y=on(-104,-14);box(m,f,-1.1,1.1,-2.2,2.2,y-1,y+.7,'marble');horse(m,f,y+.7,4.2,'bronze');for(const b of [-.5,.3])statue(m,...put(f,0,b,0).filter((_,i)=>i!==1),y+2.9,1.2,'bronze')}
  // Visitors.
  for(let i=0;i<120;i++){const t=next(),k=next(),x=-108+t*150+(k-.5)*4,z=-28-t*6+(next()-.5)*(k<.3?26:9);if(free(x,z)&&z<-14)person(small,x+c[0],on(x,z),z+c[1],next(),'town')}
  if(year>=-479)trophies(m,columns,c)
}
// The straight ramp up to the gate, in Roman times a broad flight of steps.
function ascent(m,c,ground,year){
  const f=moved(propylaia,c),half=year<-437?6:9.6,a0=-14,a1=-58,n=14,y=a=>a>-15?142.9:Math.max(142.9+(a+15)*.285,ground(...put(f,a,0,0).filter((_,i)=>i!==1))+.25)
  for(let i=0;i<n;i++){
    const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,q=(u,s,d=0)=>put(f,u,s*half,y(u)-d)
    m.quad(q(b,1),q(a,1),q(a,-1),q(b,-1),'paving',SLABS,2,half);for(const s of [-1,1])m.quad(...(s>0?[q(b,1,9),q(a,1,9),q(a,1),q(b,1)]:[q(a,-1,9),q(b,-1,9),q(b,-1),q(a,-1)]),'stone',ASHLAR,2,14)
    if(year>=42)for(let k=0;k<5;k++)for(const s of [-1,1]){const u=a+(b-a)*(k+.5)/5;box(m,f,u-.33,u+.33,s>0?1.6:-half+.3,s>0?half-.3:-1.6,y(u)-1,y(u)+.18,'marble')}
  }
}

export const acropolis={
  acropolis:(m,parts,h,y,o)=>{const c=o.centre,ring=outline(o.year);ground(m,ring,c,o.year);const columns=cliffs(m,ring,c,o.ground,o.year);ascent(m,c,o.ground,o.year);yard(m,c,o.year,columns)},
  parthenon:(m,parts,h,y,o)=>drawParthenon(m,moved(parthenon,o.centre),y,h),
  propylaia:(m,parts,h,y,o)=>drawPropylaia(m,moved(propylaia,o.centre),y,h),
  erechtheion:(m,parts,h,y,o)=>drawErechtheion(m,moved(erechtheion,o.centre),y,h,o.centre,o.year),
  opisthodomos:(m,parts,h,y,o)=>drawOld(m,moved(old,o.centre),y,h,o.year),
  store:(m,parts,h,y,o)=>drawStore(m,moved(parthenon,o.centre),y,h),
  nike:(m,parts,h,y,o)=>drawNike(m,moved(nike,o.centre),y,h,o.centre,o.year),
  promachos:(m,parts,h,y)=>{const f=frame(parts[0].ring);drawAthena(m,{x:f.x,z:f.z,ux:-propylaia.ux,uz:-propylaia.uz},y,h)}
}
