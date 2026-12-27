import {onPaving,pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,DARK,frame,GLASS,IRON,LEAVES,outline,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within} from './kit.js'

// The houses keep the walls and roofs of the official survey and get their real windows, battlements and turrets by hand after photographs.
// Round towers, ramparts and the loops of the ramp are drawn by hand after the surface model and aerial pictures. The court lies at 28, the terrace around the castle at 20.4.
const WALL='#bfa673',BASE='#aca189',GREY='#bdb6a5',TRIM='#a27c69',PALE='#c2b48f',SLATES='#7d8184',COPPER='#7d9a88',RED='#a35f50',ROAD='#a19c92',SAND='#c9bb9d',LAWN='#5f7c3c',BRONZE='#56695d'
const TERRACE=20.4,PLAZA=21.2,GARDEN=26,COURT=28.2
// Upper edges of the ramparts, clockwise: [x, z, foot of the wall].
const RING=[[9.8,35.3,6],[-2.5,19.6,9],[-4.5,17.8,9],[-23.6,5.9,11],[-25,8.8,8],[-33.6,10.2,2],[-41,.3,7],[-64.2,-12.8,8],[-65.8,-9,5],[-79.6,-12.8,3],[-76.6,-27.5,8],[-73.4,-28,8.5],[-74.5,-36,9],[-76.8,-49.5,8],[-56,-55.3,14],[-56.5,-59.7,12.5],[-45.3,-69.3,7],[-37,-67.5,8],[-29.3,-64.3,9],[-28.6,-60,11],[-20,-57.3,10.5],[-10,-53.2,9],[0,-50,8],[10,-46.4,7],[26,-40.6,3],[28,-47,0],[43.8,-47.3,-2.5],[50.2,-28,6],[46.3,-25.5,12]]
const EAST=[[46.3,-25.5,12],[53.3,-17,10],[62.8,-4.3,9],[65.5,-5.8,10],[70,-2.6,9],[74,4,7],[62.2,9,7],[60.6,4.6,7],[47.2,9.9,7]],DRIVE=[[47.2,9.9,7],[41.5,12,7],[24.3,18.8,8],[24.5,25,9],[18,31.7,8],[9.8,35.3,6]]
const UPPER=[[41,-2.8,16],[36.5,-6,16],[30,-5.6,16.5],[25,-1.5,17],[18.5,4,18],[14.8,8.3,19],[13.6,12.2,20],[10.3,14.4,20.4],[7.2,12.6,20.4],[6.3,9.6,20.4],[-5.5,4.4,20.4],[-9,3.7,20.4]],WEST=[[-9,3.7,20.4],[-12.5,2,20.4],[-19.6,-.8,20.4],[-20.4,-3,20.4]],NORTH=[[9,-39.3,20.6],[31.5,-34.2,20.8]],EDGE=[[34.8,-29.6,21],[41.3,-22.3,21],[41.8,-16.5,21]]
const strips=(path,top)=>path.slice(1).flatMap((b,i)=>{const a=path[i],f=F(b,a),foot=Math.min(a[2],b[2]);return [[[f.at(-.4,-2.6),f.at(f.long+.4,-2.6),f.at(f.long+.8,3.2),f.at(-.8,3.2)],(x,z,natural)=>Math.min(foot,natural)],[[f.at(-.4,-6.5),f.at(f.long+.4,-6.5),f.at(f.long+.4,-2.6),f.at(-.4,-2.6)],(x,z,natural)=>Math.max(top-.15,natural)]]})
// The three loops of the ramp: [x, z, height] along the middle of the road.
const SNAIL=[[63.8,17.4,2.7],[59.5,16.6,2.8],[55.6,18.4,3.1],[52.4,22.6,3.6],[51.9,27.6,4],[54.6,31.3,4.3],[59.8,32,4.7],[64.6,29.8,5.2],[67.9,25.3,5.7],[69,20.4,6.3],[70.2,16.6,6.6]],SECOND=[[41.5,15.8,7.6],[36,17.6,7.9],[30.6,19.6,8.4],[27.9,23.4,8.9],[29.5,28,9.3],[34,30.3,9.7],[39.5,29.6,10.2],[43.6,25.6,10.8],[45.8,19.5,11.7],[46.6,12,13.3]],THIRD=[[43,.6,15.9],[39.8,-1.7,16.4],[35,-3,16.8],[30,-1.9,17.3],[25.6,1.6,17.9],[21.9,5.8,18.5],[21,9.6,19],[24,12.3,19.5],[30.4,11,19.9],[38,8.3,20.3],[45,5.6,20.9],[51,3,21.25]]
const YARD=[[-52.6,-25.2],[-52.3,-34],[-35.3,-40.8],[-34.7,-33],[-31,-32],[-31,-34],[-13,-28.6],[-13,-9],[-15.6,-5.4],[-20.4,-9.9],[-29,-13.8],[-33.2,-17.8],[-40.6,-20.6]],PIT=[[57.4,19.4],[62.4,18.8],[65.6,20.4],[65.4,24.4],[62.9,28.2],[58.8,29.4],[55.8,27.6],[55,24]],WELL=[[36.6,.6],[33.2,.2],[30,1.2],[25.9,5],[24.8,7.6],[26.6,9.3],[36.4,5.6],[38,3]],GATE=[[58.3,13.5],[62.5,17.3],[71,14.7],[69,9.5],[61.5,9.3]]
const SNAILS=[[49.5,27],[50.5,32],[57,34.6],[62.5,33.8],[67.5,30.2],[70.8,25],[71.6,18],[74,15],[73,8.6],[61.5,9.3],[58,13.5],[50.5,20]],LOOP=[[41.4,-2.8],[36.5,-5.6],[30,-5.2],[25,-1],[18.7,4.4],[17.4,9],[19,13],[24,15],[47,7],[44,1]]
// Faces of measured walls, from left to right as seen from outside.
const f={south:F([-60.4,-16.9],[-44.5,-11.5]),west:F([-61.6,-38.2],[-62.5,-24.9]),yard:F([-40.8,-20.4],[-52.9,-25.3]),nook:F([-54.1,-24.6],[-53.4,-33.9]),blockS:F([-44.5,-11.5],[-36.7,-7.8]),blockN:F([-33.1,-18],[-40.5,-21.1]),blockE:F([-36.7,-7.8],[-33.7,-16.2]),nextS:F([-36.7,-7.8],[-32,-5.5]),nextN:F([-28.8,-14.1],[-33.7,-16.2]),nextE:F([-31.8,-6],[-29,-13.7]),
  chapelS:F([-31.8,-6],[-23.4,-2.5]),chapelN:F([-20.5,-10.2],[-29,-13.7]),hall:F([-53.4,-33.9],[-35.3,-41.1]),hallN:F([-42.4,-52.4],[-55,-46.3]),porch:F([-34.9,-33.2],[-31.5,-32.2]),porchW:F([-33.4,-38.1],[-34.9,-33.2]),porchE:F([-31.5,-32.2],[-31,-34.1]),long:F([-31,-34.1],[-15.9,-29.6]),middle:F([-12.9,-28.7],[-7.9,-27.1]),right:F([-4.9,-26.2],[1.7,-24.3]),northE:F([8.8,-38.3],[-.5,-41.2]),north:F([-3.7,-42.2],[-26.4,-48.9]),corner:F([-26.1,-52.5],[-33.5,-53]),cornerE:F([-26.4,-48.9],[-26.1,-52.5])}
const BAYS=[[[8.4,-25.9],[11.3,-24.9]],[[12,-24.7],[14.7,-23.8]],[[15.5,-23.8],[18.2,-25.1]],[[18.7,-25.7],[19.6,-28.4]],[[19.6,-29.2],[18.2,-31.9]],[[17.7,-32.4],[14.9,-33.4]],[[14.2,-33.6],[11.3,-34.6]],[[10.6,-34.8],[8,-35.7]]].map(([a,b])=>F(a,b))
const CHOIR=[[[-22.7,-4.3],[-19.8,-3.1]],[[-17.4,-3.1],[-16.5,-5.4]],[[-16.5,-5.4],[-17.9,-8]],[[-17.9,-8],[-20.9,-9.2]]].map(([a,b])=>F(a,b))
const MARGRAVE=[-63.33,-20.31],EMPEROR=[-37.97,-53.45],MICHAEL=[-40.75,-8.53],STAIRS=[-54.34,-31.12],BISHOP=[[-57.6,-45.4],[-60.9,-41.4],[-58,-38.4],[-54.5,-42.2]],WATCH=[[40.4,-16],[36.8,-9.3],[42.6,-6.2],[46.2,-12.9]]
const poly=([x,z],r,n,turn=0)=>arc(x,z,r,turn,turn+360,n)

const tools=k=>{
  const m=carpenter(k,{stone:WALL,trim:TRIM,roof:SLATES,bar:'#6f4a40',dark:'#3c3a38'}),{loose,block,pane}=m
  /** A frame that follows the outline of an opening. */
  const rim=(f,u,y,kind,w,h,t=.2,o=.08,ink=TRIM)=>{const r=outline(kind,w+t,h+t/2);loose(ink,PLAIN,()=>{for(let i=1;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];k.beam(spot(f,u+a[0],o/2,y+a[1]),spot(f,u+b[0],o/2,y+b[1]),t,o+.08)}block(f,u-w/2-t,u+w/2+t,y-.2,y,.16)})}
  /** A window with a cross of red sandstone; n lights. */
  const cross=(f,u,y,w=1.3,h=2.1,n=2)=>{loose(TRIM,PLAIN,()=>{for(let i=1;i<n;i++)block(f,u-w/2+w*i/n-.07,u-w/2+w*i/n+.07,y,y+h,-.08,-.3);if(h>1.4)block(f,u-w/2,u+w/2,y+h*.64,y+h*.64+.13,-.08,-.3)});return pane(f,u,y,w,h,{ink:TRIM,bars:null,frame:.15})}
  /** Two or more slim lights under pointed arches. */
  const pair=(f,u,y,h=1.9,n=2,w=.55)=>pane(f,u,y,w,h,{n,gap:.17,kind:'pointed',ink:TRIM,bars:null,frame:0,deep:.28}).concat((loose(TRIM,PLAIN,()=>{const a=(n*(w+.17)-.17)/2;block(f,u-a-.14,u-a,y,y+h,.07);block(f,u+a,u+a+.14,y,y+h,.07);block(f,u-a-.14,u+a+.14,y+h,y+h+.16,.07);block(f,u-a-.22,u+a+.22,y-.18,y,.15)}),[]))
  /** A tall window with tracery. */
  const tracery=(f,u,y,w,h,{ink=TRIM,deep=.42,n=2}={})=>{rim(f,u,y,'pointed',w,h,.22,.1,ink);const s=y+h-w*1.05,o=-.12
    loose(ink,PLAIN,()=>{for(let i=1;i<n;i++)block(f,u-w/2+w*i/n-.05,u-w/2+w*i/n+.05,y,s+.1,o,-.3);for(const t of [.34,.66])block(f,u-w/2,u+w/2,y+(s-y)*t,y+(s-y)*t+.09,o,-.3);const e=w/n/2;for(let i=0;i<n;i++){const c=u-w/2+w*(i+.5)/n;for(const d of [-1,1])k.beam(spot(f,c+d*e,o-.06,s),spot(f,c,o-.06,s+e*1.5),.08,.1)}const r=w*.17;for(let i=0;i<6;i++){const a=i*1.0472,b=a+1.0472;k.beam(spot(f,u+Math.cos(a)*r,o-.06,s+w*.55+Math.sin(a)*r),spot(f,u+Math.cos(b)*r,o-.06,s+w*.55+Math.sin(b)*r),.07,.1)}})
    return [[f.at(u),y,'pointed',w,h,deep,'pane']]}
  /** A breastwork with merlons on a wall, its foot on a small cornice. */
  const teeth=(f,y,{u0=0,u1=f.long,w=1.05,gap=.7,h=.95,breast=.75,o=.2,t=.42,ink=WALL}={})=>{const n=Math.max(1,Math.round((u1-u0-w)/(w+gap))),e=(u1-u0-w)/n;k.using({ink,kind:ASHLAR},()=>{block(f,u0,u1,y-.45,y,o,-.05,0);block(f,u0,u1,y,y+breast,o,-t);for(let i=0;i<=n;i++)block(f,u0+i*e,u0+i*e+w,y+breast-.02,y+breast+h,o,-t)});loose(PALE,PLAIN,()=>{for(let i=0;i<=n;i++)block(f,u0+i*e-.05,u0+i*e+w+.05,y+breast+h,y+breast+h+.12,o+.06,-t-.06)})}
  /** Walls with a sloping top along [x, z, y]: side 1 looks to the left of the way, h above the way, down below it. */
  const facing=(n,...q)=>{const u=q[1].map((v,i)=>v-q[0][i]),v=q[2].map((c,i)=>c-q[0][i]);((u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2])<0?k.quad(...q.reverse()):k.quad(...q)}
  const shift=(path,d)=>path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]+(b[1]-a[1])/l*d,p[1]-(b[0]-a[0])/l*d,p[2]]})
  const fence=(path,side,{h=1,down=3,t=.45,merlons,ink=WALL,kind=ASHLAR,cope=PALE}={})=>{
    const a=shift(path,side*t),v=([x,z,y],c)=>[x,y+c,z]
    for(let i=1;i<path.length;i++){const p=path[i-1],q=path[i],r=a[i-1],s=a[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l*side,0,-(q[0]-p[0])/l*side]
      k.using({ink,kind},()=>{facing(n,v(r,-down),v(s,-down),v(s,h),v(r,h));facing(n.map(c=>-c),v(p,-down*(merlons?.3:1)),v(q,-down*(merlons?.3:1)),v(q,h),v(p,h));facing([0,1,0],v(p,h),v(q,h),v(s,h),v(r,h));for(const [c,d,e] of [[p,r,-1],[q,s,1]])facing([(q[0]-p[0])*e,0,(q[1]-p[1])*e],v(c,-down),v(d,-down),v(d,h),v(c,h))})
      if(merlons){const g=side>0?F([q[0],q[1]],[p[0],p[1]]):F([p[0],p[1]],[q[0],q[1]]),m=Math.max(1,Math.round(l/merlons));for(let j=0;j<m;j++){const c=(j+.5)*l/m,w=l/m*.3,y=(side>0?q[2]+(p[2]-q[2])*c/l:p[2]+(q[2]-p[2])*c/l)+h;k.using({ink,kind},()=>block(g,c-w,c+w,y-.3,y+.85,t,0));loose(cope,PLAIN,()=>block(g,c-w-.05,c+w+.05,y+.85,y+.97,t+.06,-.06))}}
      else loose(cope,PLAIN,()=>k.beam([(p[0]+r[0])/2,p[2]+h+.05,(p[1]+r[1])/2],[(q[0]+s[0])/2,q[2]+h+.05,(q[1]+s[1])/2],t+.16,.14))}
  }
  /** A road that climbs along a path, w metres wide. */
  const road=(path,w,{ink=ROAD,down=.6}={})=>{const a=shift(path,w/2),b=shift(path,-w/2),v=([x,z,y],c=0)=>[x,y+c,z];k.using({ink,kind:PAVING},()=>{for(let i=1;i<path.length;i++){facing([0,1,0],v(a[i-1]),v(a[i]),v(b[i]),v(b[i-1]));const l=path[i],m=path[i-1],n=[l[1]-m[1],0,m[0]-l[0]];facing(n,v(a[i-1]),v(a[i]),v(a[i],-down),v(a[i-1],-down));facing(n.map(c=>-c),v(b[i-1]),v(b[i]),v(b[i],-down),v(b[i-1],-down))}});return [a,b]}
  return {...m,rim,cross,pair,tracery,teeth,fence,road,facing}
}

function openings(k){
  const {loose,block,cross,pair,tracery,slit,pane,arch}=tools(k),list=[],put=(...a)=>a.forEach(q=>list.push(...q)),string=(f,y,u0=0,u1=f.long)=>loose(TRIM,PLAIN,()=>block(f,u0,u1,y,y+.2,.14))
  // Southern wing: state rooms of the king and the queen.
  let g=f.south;for(const u of [2.2,4.6,7,10.4,13.2])put(cross(g,u,25.2,.75,.8));for(const u of [2.2,4.7,7.1])put(cross(g,u,29.6,1.25,1.9));put(pair(g,10.6,29.6,2.1),pair(g,13.5,29.6,2.1,3));for(const u of [2.4,5])put(cross(g,u,33.2,1.25,2));put(cross(g,7.4,33.2,.9,1.6),cross(g,10.8,33.2,1.2,2.2),tracery(g,13.9,32.9,1.9,3.3,{n:3}));for(const u of [3,5.6,10.9,12.9,14.9])put(cross(g,u,37.7,.75,1.1));put(pair(g,7.8,36.7,2.5,2,.65));string(g,28.95)
  loose(RED,PLAIN,()=>block(g,6.7,8.9,35.8,36.5,.5));loose(TRIM,PLAIN,()=>{block(g,6.6,9,36.5,36.62,.6);block(g,7,7.3,35.3,35.8,.35,-.1,0);block(g,8.3,8.6,35.3,35.8,.35,-.1,0)})
  g=f.west;for(const u of [2.6,5.6,8.6]){put(cross(g,u,25.3,.75,.8),cross(g,u,29.6,1.3,1.9),pair(g,u,33.3,2.2),pair(g,u,37,1.9,3,.5))}string(g,28.95)
  g=f.yard;for(const [i,u] of [2,4.8,7.6,10.4].entries())put(cross(g,u,37.6,.9,1.4),cross(g,u,33.4,1.2,2.1),i%2?cross(g,u,29.2,1.2,1.9):pair(g,u,29.2,2.2))
  g=f.nook;put(pane(g,1.9,28.3,1.3,2.5,{back:'door',ink:TRIM,bars:null}),cross(g,1.9,32.3,1.7,2.1,3),cross(g,1.9,36.7,1.3,2))
  loose(TRIM,PLAIN,()=>{block(g,.7,3.1,31.5,31.65,.8);block(g,.7,3.1,32.3,32.42,.8,.62);for(let i=0;i<7;i++)block(g,.75+i*.36,.87+i*.36,31.6,32.35,.76,.66)})
  // House beside the great block, with a tall window to both sides.
  put(tracery(f.nextS,2.9,31.6,1.45,5.2),cross(f.nextS,2.9,25.3,.8,1),pair(f.nextS,2.9,38,1.5),tracery(f.nextN,2.4,29.4,1.6,5.4),pair(f.nextN,2.4,37,1.9));string(f.nextS,29.2)
  put(slit(f.blockE,2,43.5,1.6,.6),slit(f.blockE,5.4,44.4,1.6,.6))
  // Chapel of Saint Michael.
  for(const u of [3,6.6])put(tracery(f.chapelS,u,31.8,.85,2.8,{ink:GREY,n:1}),tracery(f.chapelN,u-.3,30.6,.9,3.8,{ink:GREY,n:2}));put(pane(f.chapelN,1.5,28.4,1,2,{back:'door',ink:GREY,bars:null}))
  for(const c of CHOIR)put(tracery(c,c.long/2,29.3,1.05,4.6,{ink:'#a59d8c'}))
  // Counts' Hall.
  for(const u of [4.4,7.7,11,14.3])put(tracery(f.hall,u,31.7,1.5,6.5),cross(f.hall,u,28.8,1.4,1.2,3));string(f.hall,31.05,3)
  for(const u of [2.4,5.3,8.2,11.1])put(tracery(f.hallN,u,31.2,1.7,6.9),cross(f.hallN,u,26.6,1.45,2.3));string(f.hallN,30.4)
  // Porch: a door, and above it the open landing of the great stairs.
  put([[f.porch.at(1.75),28.25,'pointed',1.5,2.6,.5,'door'],[f.porch.at(1.75),32,'pointed',2,3.9,1.6,'dark'],[f.porchW.at(2.6),32,'pointed',1.9,3.9,1.6,'dark'],[f.porchW.at(2.6),28.25,'pointed',1.4,2.5,1,'dark']])
  // Long northern wing, court side and outside.
  for(const u of [2.6,6,9.4,12.8])put(cross(f.long,u,29.3,1.25,2.3),cross(f.long,u,33.3,1.6,2.4),cross(f.long,u,37.4,1.2,2));put([[f.middle.at(2.62),28,'pointed',1.9,3.5,.7,'dark']],cross(f.middle,2.62,33.1,2,2.4,3),pair(f.middle,2.62,37.2,2.2,3));for(const u of [1.6,4.9])put(cross(f.right,u,29.1,1.4,2.4),cross(f.right,u,33.2,1.8,2.5,3),cross(f.right,u,37.4,1.5,2.1))
  string(f.long,32.5);string(f.right,32.5)
  for(const u of [3.4,7,10.6,14.2,17.8,21])put(cross(f.north,u,23.4,.8,.9),cross(f.north,u,27.4,2,2,3),pair(f.north,u,32,2.1),pair(f.north,u,36.8,1.7,3,.5));for(const u of [2.6,6.2])put(cross(f.northE,u,27.4,1.4,2),pair(f.northE,u,32,2.1),pair(f.northE,u,36.8,1.7));string(f.north,26.4);string(f.north,35.6)
  for(const u of [2,5])put(cross(f.corner,u,27.4,1.4,2),pair(f.corner,u,32,2.1),pair(f.corner,u,37,1.7));put(pair(f.cornerE,1.8,33,2.1))
  // Christ Chapel.
  for(const g of BAYS)put(tracery(g,g.long/2,28.6,1.5,7.6))
  // Stair turrets of the long wing.
  for(const [a,b,c,d] of [[[-16.1,-28.9],[-15.6,-28],[-14.1,-27.5],[-13.2,-28]],[[-8.1,-26.4],[-7.6,-25.5],[-6,-25.1],[-5.1,-25.6]]])for(const [i,g] of [F(a,b),F(b,c),F(c,d)].entries())for(const y of [29.6,33.2,36.8,40.2])put(pane(g,g.long/2,y+(i-1)*.0,.55,1.8,{ink:TRIM,bars:null,frame:.1}))
  // Bishop's Tower, measured but without a footprint in the survey.
  for(const g of BISHOP.map((a,i)=>F(a,BISHOP[(i+1)%4])).map(q=>F(q.at(q.long),q.at(0))).concat(BISHOP.map((a,i)=>F(a,BISHOP[(i+1)%4]))))if((g.at(g.long/2,1)[0]+57.75)*g.n[0]+(g.at(g.long/2,1)[1]+41.87)*g.n[1]>1)put(pair(g,g.long/2,56.2,1.8,3,.55),pair(g,g.long/2,50.8,1.5,1,.7))
  return list
}

function more(k,ground,p,data){
  const m=tools(k),{loose,block,cross,pair,tracery,teeth,fence,road,rim,spire,turret,steps,figure,finial,crown,chimney,ledge,quoins,pane}=m
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),lid=(ring,y,ink,kind=PAVING)=>k.using({ink,kind},()=>k.lid(ring,y)),flat=path=>path.map(q=>[q[0],q[1]])
  const sides=(ring,y0,y1,ink,kind,open=()=>[],o)=>{const g=ring.map((a,i)=>F(ring[(i+1)%ring.length],a));const list=g.flatMap((q,i)=>open(q,i));k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings:list,under:false,...o}));return g}
  /** A sentry box on a corner of the ramparts, on a stem of red stone. */
  const guard=(x,z,y,r=1.35)=>{const R=poly([x,z],r,8,22.5);k.using({ink:WALL,kind:ASHLAR},()=>k.solid(R,y-.6,y+3.1,{openings:[0,90,180,270].map(a=>[a+45,y+1,'pointed',.42,1,.4,'dark'])}));loose(TRIM,PLAIN,()=>{k.cone(x,z,.3,r*.75,y-2.9,y-1.5,8);k.cone(x,z,r*.8,r*1.14,y-1.5,y-.6,8);k.cone(x,z,r*1.2,r*1.2,y-.62,y-.35,8);k.cone(x,z,r*1.1,r*1.28,y+2.5,y+2.8,8)});k.using({ink:WALL,kind:ASHLAR},()=>k.parapet(poly([x,z],r+.18,8,22.5),y+3,{thick:.3,breast:.25,high:.5,merlon:.55,gap:.45,loops:false}))}
  const rampart=(path,top,{breast=1,toothed}={})=>{
    const way=flat(path),l=k.lengthOf(way,false),foot=Math.min(...path.map(q=>q[2]))-2,o={closed:false}
    k.using({ink:WALL,kind:ASHLAR},()=>{k.band(way,0,l,-3.4,0,foot,top,{...o,top:[SAND,PAVING],taper:-(top-foot)*.045});if(!toothed)k.band(way,0,l,-.55,0,top-.05,top+breast,o);else k.parapet(way,top,{closed:false,thick:.5,breast:.7,high:.9,merlon:1.15,gap:.8,loops:false})})
    loose(PALE,PLAIN,()=>{k.band(way,0,l,-.05,.2,top-.5,top-.22,o);if(!toothed)k.band(way,0,l,-.62,.08,top+breast,top+breast+.14,o)})
  }

  item(['Ramparts','Bastionen'],['Bastions of the 17th century, when the castle was a fortress, renewed by the engineer Moritz von Prittwitz from 1850. Sentry boxes stand on their corners.','Bastionen aus dem 17. Jahrhundert, als die Burg Festung war, ab 1850 vom Ingenieuroffizier Moritz von Prittwitz erneuert. Auf ihren Ecken stehen Wachttürmchen.'],()=>{
    rampart(RING,TERRACE);rampart(EAST,PLAZA);rampart(DRIVE,TERRACE,{toothed:true})
    for(const [x,z] of [[9.6,35],[-79.2,-12.9],[-76.4,-49.1],[43.3,-46.8]])guard(x,z,TERRACE+.4);guard(73.4,3.9,PLAZA+.4)
    // Pale stones on the high corners.
    loose('#cbc4b2',PLAIN,()=>{for(const [x,z,y0,dx,dz] of [[-79.6,-12.8,3,-.72,.62],[9.8,35.3,6,.2,.95],[43.8,-47.3,-2,.5,-.8],[-76.8,-49.5,8,-.8,-.5]])for(let y=y0,i=0;y<TERRACE-2.6;y+=.62,i++){const o=(TERRACE-y)*.045,w=i%2?1.5:1;k.box(frame(x+dx*o,z+dz*o,45),w*.62,w*.62,y,y+.58)}})
    // Square stair house on the northern bastion, and the low way out in the west.
    k.using({ink:WALL,kind:ASHLAR},()=>{k.box(frame(-30.9,-62.3,17),3.4,3.6,14,23.4);k.parapet([[-33.1,-60.9],[-29.7,-59.9],[-28.7,-63.7],[-32.1,-64.7]],23.3,{thick:.35,breast:.3,high:.6,merlon:.8,gap:.55,loops:false})
      const c=[-71.2,-24.8];k.cone(...c,1.75,1.7,19,23.4,12);k.parapet(poly(c,1.85,12),23.3,{thick:.35,breast:.3,high:.6,merlon:.7,gap:.45,loops:false})})
    fence([[9.4,35.6,17],[18,32.2,15],[29.4,34.2,12],[29.8,37.3,11.6],[43.6,39.4,9],[48.6,32.8,7.6],[50.6,32.6,6.4]].reverse(),1,{h:.9,down:9,merlons:1.9,t:.7})
    // Walls below the court, with the round bastion of the garden.
    rampart(UPPER,GARDEN);rampart(WEST,COURT-.1);rampart(NORTH,23.5);rampart(EDGE,23.5)
    k.using({ink:WALL,kind:ASHLAR},()=>{const c=[33.3,-31.6];k.cone(...c,2.35,2.3,18,25.6,18);k.parapet(poly(c,2.35,18),25.5,{thick:.45,breast:.4,high:.55,merlon:.8,gap:.6,loops:false})})
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid([[33.2,-23.6],[38.8,-26.2],[41.4,-22.4],[41.3,-17],[35.6,-16.6]],20,26.4,{top:[SLATES,SLATE],openings:[[[34,-20.8],23.8,'rect',1,1.5,.3,'pane'],[[34.8,-18],23.6,'rect',1.1,2,.3,'door']]}))
  })

  item(['Ramp','Rampenturm'],['The way up, built by Prittwitz until 1853: three loops on little ground, one above the other, through tunnels and over bridges. The first one winds like a snail around a sunken yard with rooms for the garrison.','Der Aufweg, bis 1853 von Prittwitz gebaut: drei Schleifen auf engstem Raum, übereinander, durch Tunnel und über Brücken. Die erste windet sich wie eine Schnecke um einen tiefen Hof mit Räumen für die Besatzung.'],()=>{
    lid([[55,18],[67,18],[67.5,25],[62,31],[54,29]],-.3,'#5d5140',LEAVES);loose(LAWN,LEAVES,()=>{for(let i=0;i<14;i++){const a=i*2.4,r=2.6+(i%3)*.5;k.cone(60.4+Math.cos(a)*r,24+Math.sin(a)*r,.7,.3,-.3,.25+(i%4)*.12,6)}});k.using({ink:GREY,kind:RUBBLE},()=>k.band(poly([60.4,24],1.7,16),0,10.6,-.4,0,-.3,.5));loose('#2c2a26',PLAIN,()=>k.cone(60.4,24,1.3,1.3,-.3,-.2,16))
    const [low,rim1]=road(SNAIL,4.6,{down:4});fence(low,1,{h:.85,down:8});fence(rim1,-1,{h:.55,down:9,merlons:1.75})
    // Windows of the rooms around the sunken yard.
    for(let i=2;i<low.length-1;i++){const a=low[i],b=low[i-1],g=F([a[0],a[1]],[b[0],b[1]]).part(0,F([a[0],a[1]],[b[0],b[1]]).long,.47),y=.9;if(g.long<2.4)continue;m.dress(g,[[y,[g.long/2],{n:1,w:1.5,h:1.4,kind:'rect',over:false,sill:true,ink:TRIM}]]);loose(TRIM,PLAIN,()=>{const u=g.long/2;for(const d of [-.75,-.25,.25,.75])block(g,u+d-.05,u+d+.05,y,y+1.4,.08);block(g,u-.8,u+.8,y+.85,y+.95,.08);block(g,u-.85,u+.85,y+1.4,y+1.55,.1)})}
    const [,edge2]=road(SECOND,4.4,{down:3});fence(edge2.slice(0,8),-1,{h:.35,down:2});fence(edge2.slice(6),-1,{h:.7,down:7,merlons:1.8})
    const [in3]=road(THIRD,4.4,{down:5});fence(in3.slice(0,9),1,{h:.9,down:9})
    lid([[48.6,10.8],[50.2,20],[58.3,13.5],[61.5,9.3],[60.6,4.8]],7.15,ROAD);fence([[50.4,19.6,7.2],[58.2,13.7,7.2]],-1,{h:.8,down:6,merlons:1.8});lid([[43.8,.4],[46.4,-6.6],[50,-10],[56,-10],[61,-5],[70,-2.6],[73,3.6],[62.2,8.4],[60.4,4],[52,5]],PLAZA+.02,SAND)
    // Mouths of the tunnels.
    const mouth=(g,u,y,w,h,o=0)=>{loose('#26221d',DARK,()=>k.polygon(outline('pointed',w,h).map(([a,b])=>spot(g,u+a,o+.04,y+b))));rim(g,u,y,'pointed',w,h,.45,o+.12,PALE)}
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid([[41.1,-3.2],[43.5,3.4],[44.3,3.2],[42,-3.4]],10,PLAZA+1));mouth(F([41.1,-3.2],[43.5,3.4]),3.6,16,3.4,3.9)
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid([[43,12.6],[43.4,18.6],[44.2,18.6],[44,12.6]],5,12.6));mouth(F([43,12.6],[43.4,18.6]),3,7.65,3.4,3.8);mouth(F([41.5,12],[47.2,9.9]).part(0,8,.36),5,13.3,3.6,4.6);mouth(F([41.1,-3.2],[43.5,3.4]),3.6,16,3.4,3.9)
    k.using({ink:'#cdc7b4',kind:ASHLAR},()=>k.box(frame(38.2,3.4,0),1.3,1.3,12,20.6))
  })
  item(['Eagle Gate','Adlertor'],['The outer gate. A rider in relief above the pointed arch, over him the eagle. The gate bears the motto of the house order: from rock to sea.','Das äußere Tor. Über dem Spitzbogen ein Reiter als Relief, darüber der Adler. Das Tor trägt den Wahlspruch des Hausordens: Vom Fels zum Meer.'],()=>{
    const g=F([74.3,15.4],[73.2,8.6]);k.using({ink:WALL,kind:ASHLAR},()=>k.solid([[74.3,15.4],[73.2,8.6],[71.8,8.8],[72.9,15.6]],-2,10.6,{openings:[[g.at(3.45),1.5,'pointed',3,4.1,1.3,'dark']]}));teeth(g,10.6,{w:1.15,gap:.75,h:1})
    loose(PALE,PLAIN,()=>{m.arch(g,3.45,1.5,6.2,2.2,.4,.3,12);block(g,2.3,4.6,10.7,12.9,.34)});rim(g,3.45,1.5,'pointed',3,4.1,.4,.16,PALE)
    // The rider, and the coat of arms.
    loose('#b7aa8a',PLAIN,()=>{const q=(u,y,o=.25)=>spot(g,3.45+u,o,y);k.beam(q(-.7,6.7),q(.7,6.8),.4,.55);k.beam(q(.6,6.9),q(1.05,7.5),.3,.35);k.beam(q(1,7.55),q(1.4,7.25),.22,.26);for(const [a,b,c] of [[-.7,-1.1,5.95],[-.5,-.3,5.95],[.6,1.1,6.2],[.5,.8,5.95]])k.beam(q(a,6.6),q(b,c),.16);k.beam(q(-.05,6.9),q(0,7.7),.3,.34);k.beam(q(.02,7.7),q(.05,8.05),.2);k.beam(q(0,7.5),q(.6,7.75),.12);k.beam(q(-.75,6.8),q(-1.2,6.3),.12)})
    loose('#8f8468',PLAIN,()=>{const q=(u,y)=>spot(g,3.45+u,.4,y);k.beam(q(0,11.1),q(0,12.3),.3);for(const s of [-1,1]){k.beam(q(0,12),q(s*.75,12.45),.3,.12);k.beam(q(0,11.8),q(s*.75,11.9),.3,.1)}k.beam(q(0,12.3),q(.2,12.6),.18)})
    lid([[69.2,9.4],[73,9],[73.6,15.5],[71,15.4]],6.7,ROAD);k.using({ink:WALL,kind:ASHLAR},()=>k.solid([[71,8.4],[73.3,8.2],[73.3,9.2],[69.4,9.7]],-2,7.8))
  })
  item(['Upper gate of the ramp','Torbau der Rampe'],['The road passes this building twice: first below through its vault, then one loop higher through a second gate.','Die Straße durchquert diesen Bau zweimal: erst unten durch das Gewölbe, eine Schleife höher durch ein zweites Tor.'],()=>{
    const [a,b,c,d,e]=GATE,S=F(b,c),E=F(c,d),W=F(a,b),o=[[S.at(2.1),2.75,'pointed',3.2,3.7,3,'dark'],[S.at(5),9.2,'rect',2,1.5,.35,'pane'],[S.at(3.3),7.2,'rect',.5,.8,.4,'dark'],[S.at(7),7.2,'rect',.5,.8,.4,'dark'],[E.at(2.7),6.65,'pointed',2.9,4,2.5,'dark'],[W.at(2.7),7.2,'pointed',2.9,4,2.5,'dark']]
    k.using({ink:'#b39f7f',kind:ASHLAR},()=>k.solid(GATE,-3,12.3,{openings:o,top:[SLATES,SLATE]}));for(const [g,u,y] of [[S,2.1,2.75],[E,2.7,6.65],[W,2.7,7.2]])rim(g,u,y,'pointed',2.95,3.8,.42,.14,PALE)
    rim(S,5,9.2,'rect',2,1.5,.2,.1,PALE);rim(S,5,9.2,'rect',.55,2.05,.2,.12,PALE);loose('#363e45',GLASS,()=>block(S,4.75,5.25,10.7,11.2,.04));for(const g of [S,E,W])teeth(g,12.3,{w:1.25,gap:.75,h:1.15,breast:.5,ink:'#c9c1ab'})
  })
  item(['Gate tower','Torturm'],['Once with a drawbridge. Four small turrets stand at the corners of its steep roof.','Einst mit Zugbrücke. An den Ecken seines steilen Dachs stehen vier Scharwachttürmchen.'],()=>{
    const g=sides(WATCH,17,41,WALL,ASHLAR,(q,i)=>{const c=q.long/2;return [...pair(q,c,28.6,1.9),...[-1.7,0,1.7].flatMap(d=>pane(q,c+d,36.6,.7,1.5,{kind:'round',ink:TRIM,bars:null,frame:0})),...i===2||i===0?[[q.at(c),21.3,'pointed',2.9,4.2,2.4,'dark']]:[],...m.slit(q,c-1.9,33,1.1),...m.slit(q,c+1.9,33,1.1)]})
    for(const [i,q] of g.entries()){loose(TRIM,PLAIN,()=>{block(q,-.1,q.long+.1,27.4,27.65,.14);block(q,-.1,q.long+.1,35.6,35.85,.14)});teeth(q,41,{u0:1.2,u1:q.long-1.2,w:.95,gap:.6,h:.75,breast:.4});if(i===2||i===0)rim(q,q.long/2,21.3,'pointed',2.9,4.2,.4,.12,PALE);if(i===2||i===1)loose(PALE,PLAIN,()=>{for(const u of [q.long/2-1.7,q.long/2,q.long/2+1.7])block(q,u-.5,u+.5,36.35,36.55,.3)})}
    const c=WATCH.reduce((a,[x,z])=>[a[0]+x/4,a[1]+z/4],[0,0]);m.hood(WATCH,[[.15,41],[1.35,43.2],[2.1,46],[2.75,50]],{ink:SLATES,kind:SLATE,seams:0});finial(c[0]-.7,49.8,c[1]-.3,1.8);finial(c[0]+.7,49.8,c[1]+.3,1.8)
    for(const [x,z] of WATCH)turret(x,z,1,[36.2,38,44,49.4],{n:8,crenel:false,ink:WALL,openings:[45,135,225,315].map(a=>[a,41.4,'round',.42,1.1,.3,'dark'])})
    // Battlements of the outwork below it.
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid([[36.6,-9],[42.4,-6.4],[41.4,-3],[36.4,-5.8]],16,25.4));k.using({ink:WALL,kind:ASHLAR},()=>k.parapet([[36.5,-8.4],[36.3,-5.8],[41.4,-2.9],[42.6,-5.8]],25.3,{closed:false,thick:.4,breast:.5,high:.8,merlon:1.1,gap:.7,loops:false}))
    const t=[59.6,2];k.using({ink:WALL,kind:ASHLAR},()=>k.solid(poly(t,1.3,8,22.5),20,24.4,{openings:[[200,PLAZA+.1,'pointed',.8,2,.4,'door'],[110,23,'round',.4,.8,.3,'dark'],[290,23,'round',.4,.8,.3,'dark']]}));spire(...t,1.3,24.4,28.2,{n:8,lip:.3,turn:22.5})
  })

  item(['Margrave\'s Tower','Markgrafenturm'],['The king\'s drawing room lies in this tower at the end of the southern wing.','Im Turm am Ende des Südflügels liegt der Salon des Königs.'],()=>{
    const [x,z]=MARGRAVE,R=poly(MARGRAVE,4.75,10,18);k.using({ink:BASE,kind:ASHLAR},()=>k.solid(poly(MARGRAVE,4.85,20),16,28.8,{openings:Array.from({length:8},(_,i)=>[i*36+108,25.2,'rect',.55,.65,.4,'dark']),under:false}))
    const g=sides(R,28.8,46.6,WALL,ASHLAR,(q,i)=>{const c=q.long/2;return [...cross(q,c,29.6,1.3,1.9),...pair(q,c,33.1,2.6,2,.62),...pair(q,c,37.9,2.1),...pair(q,c,42.3,1.6,3,.5)]})
    for(const q of g)loose(TRIM,PLAIN,()=>{for(const [y,h,o] of [[28.8,.22,.16],[32.3,.16,.08],[36.9,.16,.08],[41.3,.16,.08],[46.1,.5,.32]])block(q,-.05,q.long+.05,y,y+h,o)})
    for(const q of g)loose(PALE,PLAIN,()=>{const c=q.long/2;k.polygon(Array.from({length:8},(_,j)=>spot(q,c+Math.cos(j*.785)*.4,.08,45.1+Math.sin(j*.785)*.4)))})
    spire(x,z,4.95,46.6,59.6,{n:10,lip:.35,turn:18})
  })
  item(['Emperor\'s Tower','Kaiserturm'],['Ten sides. Tall windows light a room of its own beside the Counts\' Hall.','Zehn Ecken. Hohe Fenster erhellen einen eigenen Raum neben dem Grafensaal.'],()=>{
    const [x,z]=EMPEROR,out=q=>{const [a,b]=q.at(q.long/2,1);return b<-53.6||a<-41||a>-35&&b<-51},R=poly(EMPEROR,4.7,10,18);k.using({ink:BASE,kind:ASHLAR},()=>k.solid(poly(EMPEROR,4.8,20),16,29.8,{openings:[250,290,330,10,50].map(a=>[a,25.4,'rect',1,1.2,.4,'pane']),under:false}))
    const g=sides(R,29.8,52.3,WALL,ASHLAR,q=>{const c=q.long/2;return [...out(q)?tracery(q,c,30.9,1.8,6.4):[],...pair(q,c,40.3,2,1,.8),...m.slit(q,c,45,.8,.5)]})
    for(const q of g){const c=q.long/2;loose(TRIM,PLAIN,()=>{for(const [y,h,o] of [[29.8,.25,.2],[39.2,.18,.1],[51.9,.45,.5]])block(q,-.05,q.long+.05,y,y+h,o)})
      // Blind arches on corbels under the roof.
      k.using({ink:WALL,kind:ASHLAR},()=>block(q,-.1,q.long+.1,49.6,51.9,.42,-.1));loose(WALL,PLAIN,()=>{for(let i=0;i<4;i++){const u=q.long*(i+.5)/4;m.arch(q,u,47.9,48.9,q.long/8-.12,.13,.4,6);block(q,u-q.long/8-.02,u-q.long/8+.14,47.6,49.7,.4,-.1,.1)}});loose('#3a322a',DARK,()=>{for(const u of [.27,.73])block(q,q.long*u-.16,q.long*u+.16,50.3,51.1,.44)})
      if(out(q))loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(q,c+s*q.long*.5,.12,36.4),spot(q,c,.16,38.9),.2,.16);block(q,-.12,.2,29.8,37.4,.24);block(q,q.long-.2,q.long+.12,29.8,37.4,.24)})}
    spire(x,z,5.1,52.3,64.5,{n:10,lip:.4,turn:18})
  })
  item(['Bishop\'s Tower','Bischofsturm'],['Slender and square, the highest of all. On the side of the hall it is one tall niche with statues.','Schlank und viereckig, der höchste von allen. Zur Halle hin ist er eine einzige hohe Nische mit Standbildern.'],()=>{
    for(const q of BISHOP.map((a,i)=>F(a,BISHOP[(i+1)%4]))){const c=q.long/2;loose(TRIM,PLAIN,()=>{block(q,-.1,q.long+.1,58.6,58.8,.1);block(q,-.2,q.long+.2,61,61.3,.28)});k.using({ink:WALL,kind:ASHLAR},()=>block(q,-.25,q.long+.25,61.3,62.8,.3,-.1));loose('#2f2b28',DARK,()=>{for(const d of [-1.35,0,1.35])block(q,c+d-.35,c+d+.35,61.7,62.3,.33)});loose(SLATES,PLAIN,()=>block(q,-.5,q.long+.5,62.7,63,.62,-.2,.62))}
    finial(-57.7,75.4,-41.85,2)
    const T=[[-61.4,-38.6],[-57.6,-36.6],[-60.6,-42.4]];for(const [x,z] of T)turret(x,z,1.05,[41.2,43,47.6,53],{n:8,crenel:false,ink:WALL,openings:[45,135,225,315].map(a=>[a,45.6,'round',.35,.9,.3,'dark'])})
    k.using({ink:WALL,kind:ASHLAR},()=>{k.solid([[-61.8,-41.6],[-61.8,-37.9],[-57.2,-35.6],[-56,-38.4]],17,46);k.parapet([[-62,-41.6],[-62,-37.7],[-57.2,-35.4]],45.9,{closed:false,thick:.4,breast:.5,high:.7,merlon:.8,gap:.5,loops:false})})
    // The round body at its foot.
    const c=[-59.3,-43.1],r=5.3;loose(TRIM,PLAIN,()=>k.band(poly(c,r,28),0,33,-.2,.2,31.9,32.6));for(const a of [225,265,305,345]){const t=a/57.3,g=F([c[0]+Math.sin(t)*r+Math.cos(t)*-1,c[1]-Math.cos(t)*r+Math.sin(t)*-1],[c[0]+Math.sin(t)*r+Math.cos(t),c[1]-Math.cos(t)*r+Math.sin(t)]),h=g.n[0]*Math.sin(t)-g.n[1]*Math.cos(t)>0?g:F(g.at(g.long),g.at(0));m.dress(h.part(0,h.long,.03),[[28.6,[1],{n:2,w:.75,h:1.7,gap:.14,kind:'rect',over:false,ink:TRIM}]]);loose(TRIM,PLAIN,()=>{for(const [u,v] of [[.05,.22],[.93,1.07],[1.78,1.95]])block(h,u,v,28.6,30.45,.14);block(h,.05,1.95,29.7,29.82,.14);block(h,.05,1.95,30.3,30.48,.16)})}
  })
  item(['Michael\'s Tower','Michaelsturm'],['A bay with tall red windows at the southern front, named after the chapel beside it.','Ein Erker mit hohen roten Fenstern an der Südfront, benannt nach der Kapelle nebenan.'],()=>{
    k.using({ink:BASE,kind:ASHLAR},()=>k.solid(poly(MICHAEL,4.4,20),16,29,{openings:[150,180,215,245].map(a=>[a,25.2,'rect',.8,.8,.4,'pane']),under:false}));k.using({ink:WALL,kind:ASHLAR},()=>k.solid(poly(MICHAEL,4.35,20),29,32.3,{under:false}))
    for(const a of [135,162,190,218,246]){const t=a/57.3,q=[MICHAEL[0]+Math.sin(t)*4.36,MICHAEL[1]-Math.cos(t)*4.36],d=[-Math.cos(t),-Math.sin(t)],g=F([q[0]+d[0]*-1,q[1]+d[1]*-1],[q[0]+d[0],q[1]+d[1]]),h=g.n[0]*Math.sin(t)-g.n[1]*Math.cos(t)>0?g:F(g.at(2),g.at(0));loose(TRIM,PLAIN,()=>{for(const u of [.18,.95,1.72])block(h,u,u+.12,29.7,31.5,.12,-.2);block(h,.1,1.92,31.45,31.65,.14,-.2);block(h,0,2,29.5,29.7,.2,-.2)});loose('#363e45',GLASS,()=>block(h,.28,1.75,29.7,31.45,.05,-.2))}
    loose(TRIM,PLAIN,()=>{const R=poly(MICHAEL,4.35,20),l=k.lengthOf(R);k.corbels(R,31.9,{out:.55,high:.6,wide:.24,every:.8});k.band(R,0,l,-.1,.62,32.45,32.75);k.band(R,0,l,.5,.62,32.75,33.05)})
    const R=poly(MICHAEL,4.05,8,22.5+10),g=sides(R,32.4,41.4,WALL,ASHLAR,q=>{const c=q.long/2;return [...tracery(q,c,33.2,1.6,4.1),...pane(q,c,38.7,1.5,1.7,{ink:TRIM,bars:null,frame:.18})]})
    for(const q of g){const c=q.long/2;loose(TRIM,PLAIN,()=>{block(q,c-.06,c+.06,38.7,40.4,-.05,-.3);block(q,c-.75,c+.75,39.7,39.82,-.05,-.3);block(q,-.05,q.long+.05,37.8,38.05,.12);block(q,-.05,q.long+.05,40.9,41.4,.25);for(const u of [.02,q.long-.02])block(q,u-.16,u+.16,32.7,41,.12)})}
    m.cupola(...MICHAEL,[[4.4,41.4],[.02,46]],{n:8,turn:32.5,ink:COPPER,kind:PLAIN,ribs:'#93ab9b'});finial(MICHAEL[0],46,MICHAEL[1],1.6)
  })
  item(['Great block','Hoher Bau'],['Stepped gables to both sides, with a clock over the court. Its bay of red stone climbs three storeys under a point of copper.','Nach beiden Seiten Treppengiebel, zum Hof hin mit einer Uhr. Der Erker aus rotem Stein steigt über drei Geschosse zu einer kupfernen Spitze auf.'],()=>{
    for(const g of [f.blockS,f.blockN]){steps(g,48.3,55.2,{n:4,ink:PALE,thick:.7,out:.15});loose(TRIM,PLAIN,()=>block(g,0,g.long,48.1,48.35,.12))}
    const S=f.blockS,c=S.long/2;loose('#4b4035',DARK,()=>k.polygon(outline('pointed',1.1,3.2).map(([a,b])=>spot(S,c+a,.2,48.6+b))));rim(S,c,48.6,'pointed',1.1,3.2,.25,.25);figure(...spot(S,c,.3,48.7),2,{ink:PALE,turn:205});for(const u of [2,S.long-2]){loose('#363e45',GLASS,()=>block(S,u-.25,u+.25,44.6,46,.03));rim(S,u,44.6,'rect',.5,1.4,.14,.08)}
    const N=f.blockN,n=N.long/2;loose('#4d4a45',PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>spot(N,n+Math.cos(i/18*6.283)*1.05,.2,50.9+Math.sin(i/18*6.283)*1.05))));loose('#d7c58a',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236;k.beam(spot(N,n+Math.cos(a)*.78,.24,50.9+Math.sin(a)*.78),spot(N,n+Math.cos(a)*.98,.24,50.9+Math.sin(a)*.98),.09)}k.beam(spot(N,n,.26,50.9),spot(N,n+.35,.26,51.4),.09);k.beam(spot(N,n,.26,50.9),spot(N,n-.75,.26,51.1),.07)});for(let i=0;i<18;i++){const p=t=>spot(N,n+Math.cos(t)*1.12,.2,50.9+Math.sin(t)*1.12);loose(TRIM,PLAIN,()=>k.beam(p(i/18*6.283),p((i+1)/18*6.283),.18,.16))}
    for(const u of [1.7,N.long-1.7]){loose('#363e45',GLASS,()=>block(N,u-.3,u+.3,44,46,.03));rim(N,u,44,'pointed',.6,2.2,.16,.1)}
    for(const [x,z] of [S.at(.1),S.at(S.long-.1),N.at(.1),N.at(N.long-.1)])turret(x,z,.95,[44.6,46.4,50.6,55.4],{n:8,crenel:false,ink:WALL,openings:[45,135,225,315].map(a=>[a,48.5,'round',.35,.9,.3,'dark'])})
    // The bay over the court.
    const B=[N.at(n-1.75,-.2),N.at(n-.95,1.35),N.at(n+.95,1.35),N.at(n+1.75,-.2)],g=B.slice(1).map((b,i)=>F(B[i],b)),open=g.flatMap(q=>[32.4,36.4,40.3].flatMap(y=>[[q.at(q.long/2),y,'pointed',q.long>1.8?1.35:.95,2.1,.3,'pane']]))
    k.using({ink:'#94705f',kind:ASHLAR},()=>k.solid(B,31.4,43.4,{openings:open}));loose(TRIM,PLAIN,()=>{const [x,z]=N.at(n,.5);k.cone(x,z,.25,.8,28.9,30.2,8);k.cone(x,z,.8,1.7,30.2,31.4,8);for(const q of g){for(const y of [31.4,35,38.9,43])block(q,-.08,q.long+.08,y,y+.35,.16);for(const y of [35.4,39.3])for(let i=0;i<4;i++){const u=q.long*(i+.5)/4;block(q,u-.08,u+.08,y,y+.75,.08)}if(q.long>1.8)for(const y of [32.4,36.4,40.3])block(q,q.long/2-.05,q.long/2+.05,y,y+1.7,-.06,-.25)}})
    {const [x,z]=N.at(n,.35);loose(COPPER,PLAIN,()=>k.cone(x,z,1.75,0,43.4,49.4,8));finial(x,49.3,z,1.1)}
    // The house beside it.
    teeth(f.nextS,40.8,{u0:.2,w:.9});teeth(f.nextN,40.8,{w:.9});steps(f.nextE,40.6,46.3,{n:4,ink:PALE,thick:.6})
    const o=f.chapelS;k.using({ink:GREY,kind:ASHLAR},()=>block(o,-.4,4.3,17,29.6,.12,-.1,3.4))
  })
  item(['Stair tower','Treppenturm'],['A round tower over the court, its top storey with red windows on all sides.','Runder Turm über dem Hof, das oberste Geschoss mit roten Fenstern ringsum.'],()=>{
    const [x,z]=STAIRS,R=poly(STAIRS,2.75,16,11.25);k.using({ink:WALL,kind:ASHLAR},()=>k.solid(R,26,46.3,{under:false,openings:[[100,31.4,'pointed',.5,1.3,.4,'pane'],[122,34.8,'pointed',.5,1.3,.4,'pane'],[100,38.2,'pointed',.5,1.3,.4,'pane'],[122,42.4,'pointed',.5,1.3,.4,'pane'],[80,42.4,'pointed',.5,1.3,.4,'pane']]}))
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid(R,46.3,51.6,{openings:Array.from({length:16},(_,i)=>[i*22.5,47.1,'pointed',.7,3,.45,'pane'])}));loose(RED,PLAIN,()=>k.band(R,0,k.lengthOf(R),-.4,-.32,47.1,48.3));loose(TRIM,PLAIN,()=>{const l=k.lengthOf(R);for(const y of [46.2,50.4])k.band(R,0,l,-.05,.14,y,y+.25)})
    crown(x,z,2.75,52.1,{out:.4,drop:1.2,breast:.35,high:.55,merlon:.75,gap:.45});loose(RED,PLAIN,()=>k.cone(x,z,1.3,1.1,52.2,53.9,10));m.flag(x,53.6,z,9,['#1f1f1f','#e9e6dc'],60)
    // Its door in a small gabled porch.
    const g=F([-51.4,-30.2],[-51.9,-32.8]),c=1.3;k.using({ink:WALL,kind:ASHLAR},()=>block(g,.1,2.5,27.8,31,.7,-1));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(g,c+s*1.4,.6,30.8),spot(g,c,.6,32.9),.24,.3)});k.using({ink:WALL,kind:ASHLAR},()=>k.polygon([spot(g,.1,.7,31),spot(g,2.5,.7,31),spot(g,c,.7,32.7)]));loose('#5b3a26',PLAIN,()=>k.polygon(outline('pointed',1.2,2.6).map(([a,b])=>spot(g,c+a,.73,28.2+b))));rim(g,c,28.2,'pointed',1.2,2.6,.24,.78)
  })
  item(['Counts\' Hall','Grafensaal'],['The largest hall, with windows full of tracery on both sides. The porch beside it leads to the great stairs.','Der größte Saal, mit Maßwerkfenstern auf beiden Seiten. Der Vorbau daneben führt zur großen Treppe.'],()=>{
    teeth(f.hall,42.6,{u0:2.4});teeth(f.hallN,42.6);const g=F([-35.3,-41.1],[-29.3,-39.4]);steps(g,42.4,48.6,{n:5,ink:PALE,thick:.6})
    const c=g.long/2;for(let i=0;i<14;i++){const p=t=>spot(g,c+Math.cos(t)*.95,.25,43.9+Math.sin(t)*.95);loose(TRIM,PLAIN,()=>k.beam(p(i/14*6.283),p((i+1)/14*6.283),.2,.2))}loose('#4a443c',DARK,()=>k.polygon(Array.from({length:12},(_,i)=>spot(g,c+Math.cos(i*.5236)*.9,.16,43.9+Math.sin(i*.5236)*.9))))
    for(const [q,u] of [[f.porch,1.75],[f.porchW,2.6]]){rim(q,u,32,'pointed',2,3.9,.26,.14);loose(TRIM,PLAIN,()=>{block(q,u-1.2,u+1.2,31.6,31.9,.3);block(q,u-1.05,u+1.05,32.7,32.85,.1,-.1);for(let i=0;i<6;i++)block(q,u-.95+i*.37,u-.87+i*.37,31.9,32.75,.06,-.06);for(const s of [-1,1])k.beam(spot(q,u+s*1.75,.1,36.4),spot(q,u,.1,40.4),.28,.3)})}
    for(const [x,z] of [[-34.95,-33.2],[-31.5,-32.1]])loose(TRIM,PLAIN,()=>{k.box(frame(x,z,17),.6,.6,27,38.6);k.cone(x,z,.5,.42,38.6,38.9,4);k.cone(x,z,.4,0,38.9,41.2,4)})
    teeth(f.corner,42,{w:.95});teeth(f.cornerE,42,{w:.95});for(const u of [.6,f.corner.long-.6]){const [x,z]=f.corner.at(u,-1);chimney(x,z,90,41,45.6,{l:1.3,w:.9,flues:2,hat:false,ink:WALL})}
  })
  item(['Library wing and southern wing','Bibliothek und Südflügel'],['The library lies in the short western wing, the rooms of king and queen in the southern one.','Die Bibliothek liegt im kurzen Westflügel, die Räume des Königspaars im südlichen.'],()=>{
    teeth(f.south,41,{u0:1.4});teeth(f.yard,41);teeth(f.west,40.6,{u0:3.4,u1:f.west.long-1.6});const g=f.south;loose(WALL,PLAIN,()=>block(g,8.7,9.5,29,45,.35));loose(PALE,PLAIN,()=>{block(g,8.55,9.65,45,45.3,.5,-.3);block(g,8.6,9.6,45.3,46.2,.45,-.25)})
    dormers(f.south,41.1,45.2,4.4,[3.4,6,12,14.4]);dormers(f.yard,41.1,45.2,4.4,[2.5,5,7.5,10])
  })
  function dormers(g,low,high,back,list,y=low+.7){const s=(high-low)/back;for(const u of list)loose(WALL,PLAIN,()=>{const i=(y-low)/s,p=(a,o,v)=>spot(g,u+a,-i-o,v);k.quad(p(-.4,0,y),p(.4,0,y),p(.4,0,y+1),p(-.4,0,y+1));k.polygon([p(-.4,0,y+1),p(.4,0,y+1),p(0,0,y+1.75)]);k.using({ink:RED},()=>k.quad(p(-.24,-.03,y+.1),p(.24,-.03,y+.1),p(.24,-.03,y+1),p(-.24,-.03,y+1)));k.using({ink:SLATES},()=>{const e=1.75/s;k.quad(p(-.5,-.1,y+.92),p(0,-.1,y+1.85),p(0,e,y+1.85),p(-.5,1/s,y+.92));k.quad(p(0,-.1,y+1.85),p(.5,-.1,y+.92),p(.5,1/s,y+.92),p(0,e,y+1.85));k.quad(p(-.4,1/s,y+.95),p(-.4,0,y),p(-.4,0,y+.95),p(-.4,1/s,y+.95));k.quad(p(.4,0,y),p(.4,1/s,y+.95),p(.4,1/s,y+.95),p(.4,0,y+.95))})})}
  item(['Northern wing','Nordflügel'],['Rooms of the prince and of the garrison. Two slender stair turrets frame the entrance.','Räume des Prinzen und der Besatzung. Zwei schlanke Treppentürmchen rahmen den Eingang.'],()=>{
    teeth(f.long,41.4,{u1:f.long.long-.2});teeth(f.right,41.4);teeth(f.north,41.4);teeth(f.northE,41.2);teeth(f.middle,41.4,{w:.8,gap:.5,u0:.2,u1:1.5});teeth(f.middle,41.4,{w:.8,gap:.5,u0:3.7,u1:5})
    dormers(f.long,41.5,47,6.4,[3,8,12.5]);dormers(f.right,41.5,47,6.4,[2.4]);dormers(f.north,41.4,46.4,6.6,[4,9.6,15,20])
    const g=f.middle,c=2.62;rim(g,c,28,'pointed',1.9,3.5,.3,.12);k.using({ink:WALL,kind:ASHLAR},()=>{block(g,1.5,3.7,41.3,43.6,.2,-.4);k.polygon([spot(g,1.4,.2,43.6),spot(g,3.8,.2,43.6),spot(g,c,.2,44.9)])});loose(TRIM,PLAIN,()=>{for(let i=0;i<10;i++){const p=t=>spot(g,c+Math.cos(t)*.6,.28,42.6+Math.sin(t)*.6);k.beam(p(i*.628),p((i+1)*.628),.14,.14)}for(const s of [-1,1])k.beam(spot(g,c+s*1.25,.2,43.6),spot(g,c,.2,45),.22,.3)});loose('#8a8272',PLAIN,()=>k.polygon(Array.from({length:10},(_,i)=>spot(g,c+Math.cos(i*.628)*.55,.24,42.6+Math.sin(i*.628)*.55))))
    for(const [x,z] of [[-14.4,-29.1],[-6.33,-26.7]]){loose(TRIM,PLAIN,()=>{k.cone(x,z,1.75,1.75,43.2,43.6,8);for(const y of [32.5,36,39.7])k.band(poly([x,z],1.62,8,22.5),4.5,9.5,-.1,.1,y,y+.16)});finial(x,51.9,z,1.4)}
    for(const [x,z,t] of [[-24.5,-41.2,107],[-15,-38.4,107],[-6,-35.7,107],[2.5,-33.2,107]])chimney(x,z,t,45,50.6,{l:1.5,w:.9,flues:2,ink:WALL})
    // The square tower on the outer side.
    const T=[[-3.05,-44.75],[.35,-43.75],[-.45,-41.1],[-3.75,-42.1]];for(const q of T.map((a,i)=>F(T[(i+1)%4],a))){loose(TRIM,PLAIN,()=>{block(q,-.15,q.long+.15,46.7,47.1,.3);block(q,-.05,q.long+.05,43,43.15,.08)});loose('#363e45',GLASS,()=>{for(const [y,h] of [[44,1.7],[38.4,1.6],[33.6,1.6],[29,1.4]])block(q,q.long/2-.35,q.long/2+.35,y,y+h,.03)});loose(TRIM,PLAIN,()=>{for(const [y,h] of [[44,1.7],[38.4,1.6],[33.6,1.6],[29,1.4]])for(const s of [-1,1])block(q,q.long/2+s*.42-.09,q.long/2+s*.42+.09,y,y+h,.08)})};finial(-1.7,57.5,-42.9,1.6)
    // Gable of the long roof over the chapel.
    const E=F([4.1,-23.5],[8.8,-38.3]);steps(E.part(0,E.long,.1),41,47.8,{n:7,ink:PALE,thick:.6,mid:7.7})
  })
  item(['Christ Chapel','Christuskapelle'],['The Protestant chapel, designed by Friedrich August Stüler. The coffins of Frederick William I and Frederick the Great stood here from 1952 to 1991.','Die evangelische Kapelle nach Entwurf von Friedrich August Stüler. Von 1952 bis 1991 standen hier die Särge Friedrich Wilhelms I. und Friedrichs des Großen.'],()=>{
    for(const g of BAYS){const c=g.long/2,r=g.long/2+.05,y=37.7,t=41.6;k.using({ink:WALL,kind:ASHLAR},()=>k.polygon([spot(g,c-r,.06,y),spot(g,c+r,.06,y),spot(g,c,.06,t)]));k.using({ink:SLATES,kind:SLATE},()=>{const b=2.6;k.polygon([spot(g,c-r,.06,y),spot(g,c,.06,t),spot(g,c,-b,t)]);k.polygon([spot(g,c,.06,t),spot(g,c+r,.06,y),spot(g,c,-b,t)])})
      loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(g,c+s*r,.12,y),spot(g,c,.12,t+.1),.2,.22);block(g,0,g.long,28,28.2,.14)});finial(...spot(g,c,.05,t),.7);loose('#363e45',GLASS,()=>block(g,c-.12,c+.12,39,40.1,.09))}
    for(const [x,z] of [[14.6,-34.1],[15.1,-23.2],[11.1,-35.3],[11.4,-24.2],[20.2,-28.8],[18.4,-32.7],[7.8,-25.4],[19,-24.9]]){k.using({ink:WALL,kind:ASHLAR},()=>k.box(frame(x,z,18),.75,.75,36,39.6));loose(TRIM,PLAIN,()=>{k.cone(x,z,.62,.55,39.4,39.8,4);k.cone(x,z,.42,.02,39.8,42.9,4);for(const y of [40.4,41,41.6,42.2]){const r=.42*(42.9-y)/3.1+.1;for(let i=0;i<4;i++)k.box(frame(x+Math.cos(i*1.571)*r,z+Math.sin(i*1.571)*r),.12,.12,y,y+.16)}})}
    // Slender open spire over its western end.
    const [x,z]=[6.6,-29.3];k.using({ink:WALL,kind:ASHLAR},()=>k.box(frame(x,z,18),1.7,1.7,43,50));loose(TRIM,PLAIN,()=>{k.cone(x,z,1.35,1.2,50,50.4,8);for(let i=0;i<8;i++){const a=i*.785+.39,[p,q]=[x+Math.cos(a)*.78,z+Math.sin(a)*.78];k.cone(p,q,.13,.13,50.4,54.6,5);k.cone(p,q,.16,0,54.9,56.2,4)}k.cone(x,z,.34,.34,50.4,54.6,6);k.cone(x,z,1,1.05,54.4,54.9,8);k.cone(x,z,.82,.05,54.9,62.6,8);for(let y=55.6;y<62;y+=.8){const r=.82*(62.6-y)/7.7+.09;for(let i=0;i<4;i++){const a=i*1.571+y;k.box(frame(x+Math.cos(a)*r,z+Math.sin(a)*r),.15,.15,y,y+.18)}}});finial(x,62.5,z,1)
  })
  item(['Saint Michael\'s Chapel','Sankt-Michaels-Kapelle'],['The only part of the medieval castle that still stands, built from 1454 to 1461. Its glass paintings are older still, from about 1280.','Der einzige erhaltene Teil der mittelalterlichen Burg, erbaut von 1454 bis 1461. Noch älter sind ihre Glasmalereien, um 1280.'],()=>{
    const E=F([-23.4,-2.5],[-20.5,-10.2]),c=E.long/2;loose('#aca592',PLAIN,()=>{for(const s of [0,1])k.beam(spot(E,s*E.long,-.1,36.5),spot(E,c,-.1,43.9),.55,.28)})
    const [x,z]=E.at(c,.35);loose('#b3a98f',PLAIN,()=>{k.cone(x,z,.25,.9,39.6,41.4,8);k.cone(x,z,.92,.92,41.4,44.6,8);k.cone(x,z,1.1,1.1,44.6,44.85,8);for(let i=0;i<8;i++){const a=i*.785;k.cone(x+Math.cos(a)*.8,z+Math.sin(a)*.8,.12,.12,44.8,47.2,5)}k.cone(x,z,1,1.15,47.1,47.5,8);k.cone(x,z,.95,.06,47.5,51.6,8);for(let y=48;y<51.3;y+=.62){const r=.95*(51.6-y)/4.1+.1;for(let i=0;i<8;i++){const a=i*.785;k.box(frame(x+Math.cos(a)*r,z+Math.sin(a)*r),.17,.17,y,y+.2)}}k.cone(x,z,.05,.22,51.6,51.9,6);k.cone(x,z,.22,.03,51.9,52.3,6)});loose('#4d4a40',PLAIN,()=>k.cone(x,z,.4,.4,44.9,46,6))
    loose('#5d5a54',IRON,()=>{k.beam([-19.4,39.6,-5.9],[-19.4,42.1,-5.9],.08);k.beam([-19.8,41.4,-6],[-19,41.4,-5.8],.08)})
    for(const [q,u] of [[f.chapelN,.4],[f.chapelN,8.6],[f.chapelS,8.6]])k.using({ink:GREY,kind:ASHLAR},()=>m.buttress(q,u,.8,18,32.6,{out:.5,low:.9}))
  })

  item(['Court and terraces','Burghof und Terrassen'],['Pale strips divide the paving of the court into squares. Before the southern wing stand Prussian kings in bronze.','Helle Streifen teilen das Pflaster des Hofs in Quadrate. Vor dem Südflügel stehen preußische Könige aus Bronze.'],()=>{
    lid(YARD,COURT+.03,'#a59d8e');k.using({ink:'#a59d8e',kind:PAVING},()=>k.quad([-13,COURT+.03,-9],[3.8,26.6,-13.5],[3.8,26.6,-23.4],[-13,COURT+.03,-28.4]))
    loose('#cfc6b2',PLAIN,()=>{const d=[.957,.29],e=[-.29,.957],o=[-33,-26];for(let a=-6;a<11;a++)for(const [p,q,v] of [[d,e,a]]){let from=null;for(let t=-14;t<=20;t+=.5){const x=o[0]+p[0]*v*3.1+q[0]*t,z=o[1]+p[1]*v*3.1+q[1]*t,ok=x<-13&&within(YARD,x,z);if(ok&&from===null)from=[x,z];if(!ok&&from){k.beam([from[0],COURT+.03,from[1]],[x,COURT+.03,z],.28,.05);from=null}}}
      for(let a=-5;a<6;a++){let from=null;for(let t=-24;t<=26;t+=.5){const x=o[0]+e[0]*a*3.1+d[0]*t,z=o[1]+e[1]*a*3.1+d[1]*t,ok=x<-13&&within(YARD,x,z);if(ok&&from===null)from=[x,z];if(!ok&&from){k.beam([from[0],COURT+.03,from[1]],[x,COURT+.03,z],.28,.05);from=null}}}})
    pave(data,[...RING.map(q=>[q[0],q[1]]),...EAST.slice(1).map(q=>[q[0],q[1]]),...DRIVE.slice(1,-1).map(q=>[q[0],q[1]])],(x,z)=>x<-66&&z<-30||x>10&&x<26&&z>-13&&z<8||x>-66&&x<-42&&z>-19&&within([[-61,-16.4],[-44,-10.6],[-45,-8.6],[-61,-13.8]],x,z)||x>-20&&x<7&&within([[-20,0],[-6,5],[7,11],[6,14],[-8,8.5],[-21,3]],x,z))
    const s=f.south;for(const [i,u] of [2.4,7,11.6].entries()){const [x,z]=s.at(u,2),y=20.4;loose('#a8785f',PLAIN,()=>{k.box(s.frame(u,2),1.5,1.5,y-.5,y+.5);k.box(s.frame(u,2),1.1,1.1,y+.5,y+2)});figure(x,y+2,z,3.1,{ink:BRONZE,turn:s.turn+90,arm:i===1,n:9});loose(BRONZE,PLAIN,()=>k.cone(x,z,.62,.3,y+2,y+4,8))}
    for(const [x,z,t] of [[-73.5,-20,240],[-67,-14,200],[-14,-5.6,60]]){const y=x>-20?COURT:20.3;loose('#8d8776',PLAIN,()=>k.box(frame(x,z,t),1.1,1.1,y,y+1.7));figure(x,y+1.7,z,2.6,{ink:BRONZE,turn:t,n:8})}
    // Climbing plants on the walls of the court.
    loose('#4c6a33',LEAVES,()=>{for(const [q,a,b,h] of [[f.hall,2.8,3.7,6.4],[f.hall,5.6,6.6,6],[f.hall,9,9.8,6.6],[f.nextN,3.6,4.9,7],[f.blockN,.4,2,8],[f.long,.4,1.7,7],[f.chapelN,5,8,3]])for(let i=0,n=(b-a)*h*2.2;i<n;i++){const t=(i*.618)%1,y=28.2+h*((i*.381+.1)%1)*(1-.35*Math.abs(t-.5));const u=a+(b-a)*t;k.polygon(Array.from({length:6},(_,j)=>spot(q,u+Math.cos(j*1.047+i)*.6,.08+(i%4)*.05,y+Math.sin(j*1.047+i)*.6)))}})
    // The garden inn: sails over the tables.
    for(const [x,z,w] of [[4.5,-3,8.5]])loose('#e9e6dd',PLAIN,()=>{const g=frame(x,z,25);k.roof(g,w,7,28.9,1,{over:.2,hip:3});for(const [a,b] of [[-4,-3.2],[4,-3.2],[4,3.2],[-4,3.2]]){const t=25/57.3,p=x+Math.sin(t)*a-Math.cos(t)*b*-1,q=z-Math.cos(t)*a+Math.sin(t)*b;k.cone(p,q,.08,.08,25.8,29,5)}})
    loose('#7a5a3e',PLAIN,()=>{for(let i=0;i<8;i++){const [x,z]=[-5.5+i%2*2.2+(i>>1)*.5,-11.5+(i>>1)*2.6];k.box(frame(x,z,20),1.7,.8,26,26.8)}});k.using({ink:'#7fa89c',kind:PLAIN},()=>{k.box(frame(-1.6,3.2,107),7,2.4,26,28.4);k.box(frame(-7.4,0,107),2.4,2.6,26,28.2)})
    const tree=(x,z,y,h,ink='#5b713a',kind='round')=>p.tree(x,z,{y,h,ink,kind});for(const [x,z,y,h,c] of [[21,-7.4,26,10,'#5f7a3b'],[24.2,-8.6,25.6,7],[12.5,.6,25.8,11,'#4c3436'],[13.6,6,25,11,'#64803c'],[9,8,25,8],[15.4,-20.6,24.4,11,'#54703a'],[-70,-46,20,9],[-72.5,-40.6,20,8],[-70.8,-36.6,20,9,'#67803f'],[-30.6,4,20,5.5],[-28.4,5.4,20,4.6],[-39.6,-65.4,20,8],[-34.6,-66,18,7],[37,22.4,8.6,8],[40.6,20.6,8.6,7,'#67803f'],[36,25.4,8.6,6],[16,24,19,9],[10.4,27.6,20,10,'#5f7a3b'],[19.4,28,18,8],[5.6,22.4,20,7]])tree(x,z,y,h,c)
    for(const [x,z,r] of [[47.4,-3.2,2.1],[45.8,1.2,1.7],[50.4,-10.4,1.4]])loose('#4f6f35',LEAVES,()=>{k.cone(x,z,r*.7,r,PLAZA-.3,PLAZA+r*.6,10);k.cone(x,z,r,r*.75,PLAZA+r*.6,PLAZA+r*1.3,10);k.cone(x,z,r*.75,.1,PLAZA+r*1.3,PLAZA+r*1.8,10)})
    // The woods on the slopes of the mountain; near the walls only bushes and trees that stay below them.
    const full=[...RING,...EAST,...DRIVE].map(q=>[q[0],q[1]]);for(let i=0,n=0;i<9000&&n<3000;i++){const a=k.roll()*6.2832,d=46+k.roll()*k.roll()*60+k.roll()*150,x=-4+Math.cos(a)*d*1.12,z=-6+Math.sin(a)*d*.96;if(within(full,x,z)||within(SNAILS,x,z)||Math.hypot(x-62,z-22)<24)continue;const y=ground(x,z),h=8+k.roll()*8,near=full.some(q=>Math.hypot(q[0]-x,q[1]-z)<16);if(y+h*(near?.6:1)>(near?17:19)||onPaving(data.around.paved,x,z)||data.around.lines.some(([w,l])=>l.some((q,j)=>j&&Math.hypot((q[0]+l[j-1][0])/2-x,(q[1]+l[j-1][1])/2-z)<w+2)))continue;n++;tree(x,z,y-.4,near?h*.6:h,['#4f6a35','#5d7540','#46602f','#6b7d44','#74793f'][i%5],i%7?'crown':'spruce')}
    for(let i=0;i<9;i++)tree(27+i*2.3+(i%2),35.2+(i%3)*.8-(i<2?2.5:0),6.4,2.6+(i%3)*.7,'#55703a','bush')
  })
}

export const castle=surveyed({
  id:'hohenzollern',name:['Hohenzollern Castle','Burg Hohenzollern'],place:['Germany','Deutschland'],spot:[8.9675,48.3234],zero:830,survey:170,reach:170,office:'bw',
  level:[[YARD,()=>27.6],[SNAILS,()=>-1.2],[LOOP,()=>11.5],[[[45.8,10],[45.8,19],[49.5,27],[50.5,20],[58.3,13.5],[61.5,9.3],[60.6,4.8]],()=>6.4],[[[62,9.3],[74,4.1],[79,4],[79,9],[74,9.6]],()=>3],[[[41.4,-3],[42.8,-6.2],[46.4,-12.9],[49,-11],[47,0],[43.4,1.6]],()=>21.1],...strips(RING,TERRACE),...strips(EAST,PLAZA),...strips(DRIVE,TERRACE),...strips(UPPER,GARDEN),...strips(WEST,COURT-.1),...strips(NORTH,23.5),...strips(EDGE,23.5),...[...RING,...EAST,...DRIVE].map(q=>[arc(q[0],q[1],5,0,360,10),(x,z,natural)=>Math.min(q[2],natural)])],
  look:{wall:[WALL,ASHLAR],roof:[SLATES,SLATE],trim:TRIM,windows:null,eaves:0,finial:0,chimneys:false,openings,
    bands:(x,y,z)=>[[(z>-15.5&&x<-31)||x<-61?28.95:z<-43||x>-4&&x<9&&z<-38?26.4:27.6,BASE,ASHLAR],[1e3,WALL,ASHLAR]],
    parts:[[...MARGRAVE,{skip:true}],[-38,-55,{skip:true}],[-41,-7,{skip:true}],[...STAIRS,{skip:true}],[-52.6,-29,{skip:true}],[41.5,-11,{skip:true}],...[[-25,-8],[-20.3,-6],[-17.8,-5.2],[-20.5,-9.3],[-21.5,-3.4]].map(([x,z])=>[x,z,{wall:[GREY,ASHLAR],bands:null,windows:null}])]},
  more,clear:(x,z)=>within([...RING,...EAST,...DRIVE],x,z)||within(SNAILS,x,z)||x>24&&x<72&&z>8&&z<39,
  woods:[900,.15],mini:{view:[[-4,18,-8],200,24,300],foot:-4},
  about:['The walls and roofs of the houses come from the official 3D survey of today. Round towers, ramparts and the ramp are drawn by hand after the surface model and aerial pictures, windows, battlements and carvings after photographs; small heights and what lies inside the tunnels are estimated. The trees of the slopes are scattered by chance. The survey does not show the inside.','Mauern und Dächer der Häuser stammen aus der amtlichen 3D-Vermessung von heute. Rundtürme, Bastionen und Rampe sind von Hand nach dem Oberflächenmodell und Luftbildern gezeichnet, Fenster, Zinnen und Bildwerke nach Fotografien, kleine Höhen und das Innere der Tunnel sind geschätzt. Die Bäume der Hänge sind zufällig verteilt. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['The third castle on the mountain, finished in 1867, above the bastions of the old fortress.','Die dritte Burg auf dem Berg, 1867 vollendet, über den Bastionen der alten Festung.']]],
  home:[[-2,22,-8],200,20,205],
  sights:[[['Court','Burghof'],[-36,38,-26],110,14,50],[['Ramp','Rampe'],[52,14,8],165,32,95],[['Christ Chapel','Christuskapelle'],[8,38,-30],75,10,60],[['From the valley','Aus dem Tal'],[-34,24,-10],222,-6,130],[['From the north','Von Norden'],[-14,30,-28],20,22,140]],
  story:[['The Zollerns are first named in 1061, their castle in 1267. In 1423 it was taken and destroyed after ten months of siege. From 1454 Count Jost Niklas built the second castle, which became a fortress with bastions in the Thirty Years\' War and later fell into ruin.','Die Zollern werden 1061 zuerst genannt, ihre Burg 1267. 1423 wurde sie nach zehn Monaten Belagerung erobert und zerstört. Ab 1454 baute Graf Jost Niklas die zweite Burg, die im Dreißigjährigen Krieg zur Festung mit Bastionen wurde und später verfiel.'],
    ['In 1819 the young prince Frederick William of Prussia decided to raise the seat of his forebears again. As king he had Friedrich August Stüler plan the castle and Moritz von Prittwitz the ramp and the works around it. The foundation stone was laid in 1850, and King William I was there when it was inaugurated on 3 October 1867. It still belongs to the family.','1819 beschloss der junge Prinz Friedrich Wilhelm von Preußen, den Sitz seiner Ahnen wieder aufzurichten. Als König ließ er Friedrich August Stüler die Burg planen und Moritz von Prittwitz die Rampe und die Werke ringsum. 1850 wurde der Grundstein gelegt, am 3. Oktober 1867 wurde sie im Beisein König Wilhelms I. eingeweiht. Sie gehört bis heute der Familie.']],
  sources:[['Our castles: Hohenzollern','https://www.unsere-burgen.de/burgen/Hohenzollern-castle235'],['Castle guide: Hohenzollern','https://www.burgenfuehrer.de/burg/burg-hohenzollern/']]
})
