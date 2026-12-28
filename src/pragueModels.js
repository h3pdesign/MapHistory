import {area,back,box,chariot,column,cornice,dome,drum,extrude,frame,gable,hex,hip,lid,limb,pediment,put,rider,side,skirt,statue,ARCADE,ASHLAR,GOTHIC,LATTICE,MERLONS,OPEN,PLAIN,ROSE,SHINGLES,STATUES,TILES,WINDOWS} from './cityModel.js'
import {FRAMED} from './parisHouses.js'
import {arched,at2,balusters,face,flat,four,move,range,reveal,tau,turned,urn} from './stonework.js'
import {bergpark} from './kasselPark.js'

// The great buildings of Prague between 1760 and today, for src/prague3d.js. Measures are metres from the point `at` of a building, a along
// the direction `turn` (clockwise from north) and b to its right. Ground plans, places of towers and domes, and heights up to 64 metres were
// measured in the surface model and the aerial picture of the Czech survey; higher tips are published figures; windows, figures and ornament
// follow the kind of the building. o.year chooses the state of a building.
const SAND=hex('#9b8a6c'),DARK=hex('#7a6c56'),CREAM=hex('#e6d9ba'),WHITE=hex('#efe8d8'),OCHRE=hex('#dfbf86'),ROSY=hex('#d9ab92'),COPPER=hex('#86a893'),TILE=hex('#a4583f'),BROWN=hex('#7f4a38'),SLATE=hex('#50565c'),LEAD=hex('#8d9294'),GLASS=hex('#8fa5ac'),PANE=hex('#56636c'),STEEL=hex('#a9b0b4'),IRON=hex('#5a5148'),CONCRETE=hex('#cfcbc2')
const here=(o,parts)=>{const f=parts[0]&&frame(parts[0].ring),a=(o.turn??0)*Math.PI/180;return {x:o.centre?.[0]??f.x,z:o.centre?.[1]??f.z,ux:Math.sin(a),uz:-Math.cos(a)}}
// Where a wall looks: towards growing a or against it. In such a frame b points out of the wall, a to the left of who stands before it.
const fore=f=>side(back(f)),aft=f=>side(f)
const pane=(m,g,a0,a1,b,y0,y1,ink,kind,wide=1,high=1)=>m.quad(put(g,a0,b,y0),put(g,a1,b,y0),put(g,a1,b,y1),put(g,a0,b,y1),ink,kind,wide,high)
const lathe=(m,x,z,rows,n=12)=>{for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1,ink,kind,bays]=rows[i];drum(m,x,z,r0,r1,y0,y1,ink,n,kind,bays)}}
const both=draw=>{for(const s of [-1,1])draw(s)}
const looks=g=>Math.atan2(g.ux,g.uz)+Math.PI/2
// A block with rows of windows, a moulding, and a hipped or flat roof.
function block(m,f,[a0,a1,b0,b1],y,eave,rise,ink=CREAM,{kind=FRAMED,bay=3.8,floors=3,roof=TILE,trim=WHITE,low=y-skirt}={}){
  box(m,f,a0,a1,b0,b1,low,y+eave,ink,rise?null:roof,kind,bay,eave/floors,y);cornice(m,f,a0,a1,b0,b1,y+eave-.6,.5,.7,trim)
  if(!rise)return
  const c=move(f,(a0+a1)/2,(b0+b1)/2),l=(a1-a0)/2+.5,w=(b1-b0)/2+.5
  l>=w?hip(m,c,-l,l,-w,w,y+eave,rise,roof,SHINGLES):hip(m,side(c),-w,w,-l,l,y+eave,rise,roof,SHINGLES)
}
// The helmet of a baroque tower: a bell, an open lantern, a small onion and a gilded tip, from y0 to y1.
function onion(m,x,z,r,y0,y1,ink=COPPER,n=12){
  const h=y1-y0;lathe(m,x,z,[[r*1.16,y0],[r*1.1,y0+h*.05,ink],[r*1.02,y0+h*.17,ink],[r*.8,y0+h*.28,ink],[r*.5,y0+h*.36,ink],[r*.42,y0+h*.4,ink],[r*.4,y0+h*.57,ink,ARCADE,8],[r*.56,y0+h*.59,ink],[r*.5,y0+h*.67,ink],[r*.24,y0+h*.76,ink],[r*.08,y0+h*.84,ink],[0,y1,'gilt']],n)
}
// A square tower: g its middle, s half its width, eave the height of its walls, top that of its tip.
function tower(m,g,s,y,eave,top,{ink=CREAM,trim=WHITE,roof=COPPER,end='onion',floors=3,clock=0,glass=WINDOWS,low=y-skirt}={}){
  for(let i=0;i<floors;i++){const q=y+eave*i/floors,v=y+eave*(i+1)/floors;box(m,g,-s,s,-s,s,i?q:low,v,ink,i<floors-1?null:roof);cornice(m,g,-s,s,-s,s,v-.5,.25,.5,trim)}
  const h=eave/floors,q=y+eave-h
  for(const w of four(g)){pane(m,w,-s*.34,s*.34,s+.05,q+h*.18,q+h*.8,'shade',glass===GOTHIC?GOTHIC:ARCADE);if(floors>2)pane(m,w,-s*.2,s*.2,s+.05,q-h*.7,q-h*.25,'shade');if(clock){pane(m,w,-s*.45,s*.45,s+.1,y+clock-s*.45,y+clock+s*.45,hex('#e9dfc4'))}}
  if(end==='onion')return onion(m,g.x,g.z,s,y+eave,y+top,roof)
  if(end==='dome'){dome(m,g.x,g.z,s*1.1,y+eave,(top-eave)*.55,roof,16);lathe(m,g.x,g.z,[[s*.3,y+eave+(top-eave)*.52],[s*.28,y+eave+(top-eave)*.75,trim,ARCADE,6],[0,y+top,roof]],8);return}
  if(end==='flat')return
  if(end==='wedge')return wedge(m,g,s,y+eave,y+top,roof)
  // spire: eight sides over four gables; tent: four sides.
  if(end==='tent')drum(m,g.x,g.z,s*1.5,0,y+eave,y+top,roof,4);else {
    for(const w of four(g))m.tri(put(w,-s,s+.05,y+eave),put(w,s,s+.05,y+eave),put(w,0,s*.4,y+eave+s*1.8),ink)
    lathe(m,g.x,g.z,[[s*1.08,y+eave],[s*.55,y+eave+(top-eave)*.45,roof],[0,y+top,roof]],8)
    for(const i of [-1,1])for(const j of [-1,1])lathe(m,...at2(g,i*s*.92,j*s*.92),[[s*.2,y+eave-1],[s*.2,y+eave+s*.7,ink],[0,y+eave+s*2,roof]],6)
  }
}
// The steep roof of the Gothic towers of Prague, as an upturned wedge with two gilded tips, and a turret with its own spire at each corner.
function wedge(m,g,s,y0,y1,roof=SLATE,{turrets=1,ink=DARK,tip=.86}={}){
  const h=(y1-y0)*tip,t=s*.92,p=(a,b,y)=>put(g,a,b,y),r=s*.5,top=y0+h
  for(const i of [1,-1]){m.quad(p(i*-t,i*t,y0),p(i*t,i*t,y0),p(i*r,0,top),p(i*-r,0,top),roof,SHINGLES,s*2,h);m.tri(p(i*t,i*t,y0),p(i*t,i*-t,y0),p(i*r,0,top),roof);lathe(m,...at2(g,i*r,0),[[.22,top-.4],[.2,top+(y1-top)*.3,'gilt'],[.3,top+(y1-top)*.4,'gilt'],[0,y1,'gilt']],6)}
  box(m,g,-r,r,-.2,.2,top-.2,top+.4,roof)
  // Dormers halfway up.
  for(const w of [g,back(g)]){const b=t*.62;box(m,w,-s*.16,s*.16,b-1.4,b+.3,y0+h*.24,y0+h*.4,ink);gable(m,side(w),b-1.6,b+.45,-s*.2,s*.2,y0+h*.4,s*.3,roof,ink)}
  if(turrets)for(const i of [-1,1])for(const j of [-1,1])lathe(m,...at2(g,i*s*.98,j*s*.98),[[s*.05,y0-s*.75],[s*.24,y0-s*.25,ink],[s*.24,y0+h*.2,ink,LATTICE,6],[s*.3,y0+h*.22,ink],[s*.12,y0+h*.36,roof],[0,y0+h*.56,'gilt']],8)
}
// Tracery, figures and a pointed gate on the walls of such a tower.
function gothicTower(m,g,s,y,eave,{ink=SAND,gate=0,rich=1}={}){
  box(m,g,-s,s,-s,s,y+(gate?gate:-skirt),y+eave,ink,SLATE,ASHLAR,1.4,.7,y)
  if(gate){for(const e of [-1,1])box(m,g,-s,s,e>0?s*.56:-s,e>0?s:-s*.56,y-skirt,y+gate,ink,null,ASHLAR,1.4,.7,y);for(const w of [fore(g),aft(g)]){const at=flat(w,s+.03);face(m,at,[[-s,y],[s,y],[s,y+gate+1],[-s,y+gate+1]],[arched(0,s*.54,y+.05,y+gate*.94,gate*.4,10)],ink)}}
  for(const w of four(g)){
    for(const q of [.36,.62,.97])box(m,w,-s-.15,s+.15,s-.1,s+.28,y+eave*q-.35,y+eave*q,DARK)
    for(const a of [-1,1])box(m,w,a*s*.94-.45,a*s*.94+.45,s-.1,s+.35,y-3,y+eave,ink)
    if(rich){pane(m,w,-s*.75,s*.75,s+.1,y+eave*.4,y+eave*.6,DARK,STATUES,5,1);pane(m,w,-s*.3,s*.3,s+.12,y+eave*.67,y+eave*.92,PANE,GOTHIC,2,1)}
    else pane(m,w,-s*.2,s*.2,s+.12,y+eave*.67,y+eave*.88,'shade',GOTHIC)
    pane(m,w,-s-.3,s+.3,s+.3,y+eave,y+eave+1.3,DARK,OPEN,Math.round(s*2),1)
  }
}
// A drum with windows between pilasters, a dome with ribs, a lantern: radius r, from y0 over the drum and the shell to the tip.
function cupola(m,x,z,r,y0,y1,y2,y3,{ink=CREAM,shell=COPPER,n=24,bays=8,trim=WHITE}={}){
  drum(m,x,z,r,r,y0,y1,ink,n,ARCADE,bays);lathe(m,x,z,[[r*1.02,y1-.8],[r*1.1,y1-.2,trim],[r*1.1,y1,trim],[r,y1+.1,shell]],n)
  for(let i=0;i<bays;i++){const g=turned({x,z,ux:1,uz:0},(i+.5)/bays*tau);box(m,g,r*.97,r*1.07,-r*.07,r*.07,y0,y1-.6,trim)}
  dome(m,x,z,r,y1,y2-y1,shell,n)
  for(let i=0;i<bays;i++){const t=(i+.5)/bays*tau,p=(k,s)=>{const a=k/6*1.42;return [x+r*1.01*Math.cos(a)*Math.cos(t)-s*r*.03*Math.sin(t),y1+(y2-y1)*1.01*Math.sin(a),z+r*1.01*Math.cos(a)*Math.sin(t)+s*r*.03*Math.cos(t)]};for(let k=0;k<6;k++)m.quad(p(k,1),p(k,-1),p(k+1,-1),p(k+1,1),LEAD)}
  const h=y3-y2;lathe(m,x,z,[[r*.25,y2-(y2-y1)*.04],[r*.23,y2+h*.5,trim,ARCADE,6],[r*.31,y2+h*.54,trim],[r*.2,y2+h*.72,shell],[r*.05,y2+h*.82,shell],[0,y3,'gilt']],10)
}
// Buttresses, tall windows and a roof: the body of a Gothic church along g.
function nave(m,g,a0,a1,w,y,eave,ridge,{ink=SAND,roof=TILE,bay=6.5,apse=1,piers=1}={}){
  box(m,g,a0,a1,-w,w,y-skirt,y+eave,ink,null,GOTHIC,bay,eave*1.05,y);gable(m,g,a0-.3,a1+.1,-w-.5,w+.5,y+eave,ridge-eave,roof,ink)
  if(apse){const p=range(7,i=>at2(g,a1+w*Math.sin(i/6*Math.PI)*.95,-w*Math.cos(i/6*Math.PI)));extrude(m,{ring:p,holes:[]},y-skirt,y+eave,ink,null,GOTHIC,bay*.8,eave*1.05,y);const c=put(g,a1,0,y+ridge);for(let i=1;i<p.length;i++)m.tri([p[i-1][0],y+eave,p[i-1][1]],[p[i][0],y+eave,p[i][1]],c,roof)}
  if(piers){const n=Math.round((a1-a0)/bay);for(let i=0;i<=n;i++)both(s=>{const a=a0+(a1-a0)*i/n;box(m,g,a-.5,a+.5,Math.min(s*w,s*(w+1.6)),Math.max(s*w,s*(w+1.6)),y-skirt,y+eave*.8,ink)})}
}
// Rings of an outline with a moulding along the top.
function crown(m,parts,y0,y1,ink){for(const p of parts)for(const [ring,s] of [[p.ring,1],...p.holes.map(q=>[q,-1])]){const line=area(ring)<0===s>0?ring:[...ring].reverse();line.forEach(([ax,az],i)=>{const [bx,bz]=line[(i+1)%line.length],l=Math.hypot(bx-ax,bz-az);if(l>1.5)box(m,{x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l},-l/2-.3,l/2+.3,-.1,.55,y0,y1,ink)})}}
// Two bodies of columns, one above the other or alone, before a wall g.
const row=(m,g,a0,a1,b,n,y0,y1,ink,r=.55)=>{for(let i=0;i<n;i++)column(m,...at2(g,n<2?(a0+a1)/2:a0+(a1-a0)*i/(n-1),b),r,y0,y1,ink,10)}
// A bridge of stone arches along a line of points [x, z]: tops gives the height of the way at a share of its length.
function arches(m,line,o,{half=4.75,tops,water=185.2,span=23,thick=6,ink=SAND,walls=1.1,sharp=0}){
  const long=line.slice(1).map((p,i)=>Math.hypot(p[0]-line[i][0],p[1]-line[i][1])),all=long.reduce((a,b)=>a+b,0)
  let gone=0
  line.slice(1).forEach(([bx,bz],k)=>{
    const [ax,az]=line[k],l=long[k],f={x:ax,z:az,ux:(bx-ax)/l,uz:(bz-az)/l},n=Math.max(1,Math.round(l/span)),d=l/n
    for(let i=0;i<n;i++){
      const a=i*d,y0=tops((gone+a)/all),y1=tops((gone+a+d)/all),foot=Math.min(o.ground(...at2(f,a+d/2,0)),Math.max(water,o.ground(...at2(f,a+d/2,half))))-2,r=(d-thick)/2,crownY=Math.min(y0,y1)-1.5,rise=Math.min(r,Math.max(1,crownY-foot-1)),spring=crownY-rise,c=a+d/2
      const curve=range(11,j=>{const t=j/10*Math.PI;return [c-r*Math.cos(t),spring+rise*Math.sin(t)]})
      for(const s of [1,-1]){
        const q=(u,v)=>put(f,u,s*half,v),quad=(...v)=>m.quad(...(s>0?v:[v[1],v[0],v[3],v[2]]),ink,ASHLAR,3,4)
        quad(q(a,foot),q(c-r,foot),q(c-r,spring),q(a,y0));quad(q(c+r,foot),q(a+d,foot),q(a+d,y1),q(c+r,spring))
        for(let j=1;j<curve.length;j++){const [u0,v0]=curve[j-1],[u1,v1]=curve[j],t=u=>y0+(y1-y0)*(u-a)/d;m.quad(...(s>0?[q(u0,v0),q(u1,v1),q(u1,t(u1)),q(u0,t(u0))]:[q(u1,v1),q(u0,v0),q(u0,t(u0)),q(u1,t(u1))]),ink,ASHLAR,2,Math.max(1,(t(c)-v0)))}
        m.quad(...(s>0?[q(a,y0),q(c-r,spring),q(c-r,y0),q(a,y0)]:[q(c-r,spring),q(a,y0),q(a,y0),q(c-r,y0)]),ink)
        m.quad(...(s>0?[q(c+r,spring),q(a+d,y1),q(a+d,y1),q(c+r,y1)]:[q(a+d,y1),q(c+r,spring),q(c+r,y1),q(a+d,y1)]),ink)
        if(walls)for(const [v,w] of [[half,1],[half-.45,-1]]){const t=(u,h)=>put(f,u,s*v,h);const e=[t(a,y0),t(a+d,y1),t(a+d,y1+walls),t(a,y0+walls)];m.quad(...(s*w>0?e:[e[1],e[0],e[3],e[2]]),ink,ASHLAR,d/1.5,1)}
        if(walls)m.quad(...(s>0?[put(f,a,half,y0+walls),put(f,a+d,half,y1+walls),put(f,a+d,half-.45,y1+walls),put(f,a,half-.45,y0+walls)]:[put(f,a+d,-half,y1+walls),put(f,a,-half,y0+walls),put(f,a,.45-half,y0+walls),put(f,a+d,.45-half,y1+walls)]),ink)
      }
      for(let j=1;j<curve.length;j++){const [u0,v0]=curve[j-1],[u1,v1]=curve[j];m.quad(put(f,u0,half,v0),put(f,u0,-half,v0),put(f,u1,-half,v1),put(f,u1,half,v1),ink,ASHLAR,4,1)}
      both(s=>m.quad(...(s<0?[put(f,c-r,half,foot),put(f,c-r,-half,foot),put(f,c-r,-half,spring),put(f,c-r,half,spring)]:[put(f,c+r,-half,foot),put(f,c+r,half,foot),put(f,c+r,half,spring),put(f,c+r,-half,spring)]),ink,ASHLAR,4,3))
      m.quad(put(f,a,half,y0),put(f,a+d,half,y1),put(f,a+d,-half,y1),put(f,a,-half,y0),'paving')
      // Piers with an edge against the current, and one downstream.
      if(sharp&&i&&foot<water+.5)both(s=>{const t=thick*.5,h=spring+rise*.35,q=(u,b,v)=>put(f,a+u,s*b,v),e=[[-t,half],[0,half+sharp],[t,half]];for(let j=1;j<3;j++){const [p0,p1]=s>0?[e[j-1],e[j]]:[e[j],e[j-1]];m.quad(q(...p0,foot),q(...p1,foot),q(...p1,h),q(...p0,h),ink,ASHLAR,2,5)}
        m.tri(...(s>0?[q(-t,half,h),q(0,half+sharp,h),q(0,half,h+3)]:[q(0,half+sharp,h),q(-t,half,h),q(0,half,h+3)]),ink);m.tri(...(s>0?[q(0,half+sharp,h),q(t,half,h),q(0,half,h+3)]:[q(t,half,h),q(0,half+sharp,h),q(0,half,h+3)]),ink)})
    }
    gone+=l
  })
}
// A figure on its base, or a group of them.
function saint(m,f,a,b,y,n=1,h=2.9,ink=DARK){const g=move(f,a,b),q=m.posts||m,w=n>1?1.5:.8;box(m,g,-w,w,-.75,.75,y-2,y+1.9,SAND,SAND);box(m,g,-w-.15,w+.15,-.9,.9,y+1.9,y+2.15,SAND);range(n,i=>statue(q,...at2(g,(i-(n-1)/2)*1.05,0),y+2.15,n>1&&i!==1?h*.78:h,ink,{fine:n<2||i===1,turn:Math.atan2(g.ux,g.uz)+(b>0?Math.PI/2:-Math.PI/2)}))}

export const prague={
  // Buildings that the survey of the houses shows well enough: only their name and height.
  site(){},
  // Towers and domes on such a building: list of [a, b, half width, height of the walls, tip, end, more].
  towers(m,parts,h,y,o){
    const f=here(o,parts),base=o.ground(f.x,f.z)
    for(const [a,b,s,eave,top,end='onion',{ink,roof:cover,...more}={}] of o.list){
      if(o.year<(more.from??0))continue
      const g=turned(move(f,a,b),(more.twist??0)*Math.PI/180),roof=cover?hex(cover):COPPER,wall=ink?hex(ink):o.ink?hex(o.ink):CREAM
      if(end==='cupola')cupola(m,g.x,g.z,s,base+eave-(more.drum??6),base+eave,base+eave+(top-eave)*.6,base+top,{shell:roof,ink:wall,...more})
      else if(end==='gothic'){gothicTower(m,g,s,base,eave,{ink:SAND,rich:0});wedge(m,g,s,base+eave,base+top,SLATE)}
      else tower(m,g,s,base,eave,top,{end,roof,ink:wall,...more})
    }
  },
  // The castle of the museum of castles, taken over by scripts/kassel-park.mjs. A wall closed the choir of its cathedral before the nave was built.
  castle(m,parts,h,y,o){
    bergpark(m,parts,h,y,o);if(o.year>=1905)return
    const g={x:o.centre[0]-66.4-7*.9345,z:o.centre[1]-19.9+7*.356,ux:.356,uz:.9345};box(m,g,-15,15,-.6,.6,250,272,SAND);box(m,g,-7.5,7.5,-.6,.6,272,294,SAND)
    for(const e of [1,-1])m.tri(put(g,-7.5*e,.6*e,294),put(g,7.5*e,.6*e,294),put(g,0,.6*e,309),SAND)
  },
  // Charles Bridge: sixteen arches, thirty statues and groups of 1683 to 1938, on the points of the piers.
  charles(m,parts,h,y,o){
    const f=here(o,parts),l=241,line=[at2(f,-l,1.5),at2(f,-95,-1.5),at2(f,80,-2),at2(f,l,1.5)]
    const tops=t=>t<.16?194+t*12:t<.5?196+(t-.16)*5:t<.9?197.6-(t-.5)*3:196.4-(t-.9)*24
    arches(m,line,o,{tops,span:29,thick:8.4,sharp:7.5,half:4.9})
    const groups=[3,1,3,1,3,1,1,3,1,3,3,1,3,1,3]
    range(15,i=>{const t=.125+i*.0545,a=-l+2*l*t,mid=a<-95?1.5-3*(a+l)/(l-95):a<80?-1.5-.5*(a+95)/175:-2+3.5*(a-80)/(l-80);both(s=>saint(m,f,a,mid+s*4.75,tops(t)+1,groups[(i*2+(s>0?5:0))%15],3))})
    // Lamps between them.
    range(16,i=>{const t=.1+i*.0545,a=-l+2*l*t;both(s=>{const p=at2(f,a,s*4-.8);lathe(m.posts||m,...p,[[.16,tops(t)],[.08,tops(t)+3,IRON],[.22,tops(t)+3.3,IRON],[.26,tops(t)+3.8,'gilt'],[0,tops(t)+4.2,IRON]],6)})})
  },
  // The Old Town Bridge Tower, of Peter Parler's workshop.
  bridgeTower(m,parts,h,y,o){const f=here(o,parts),q=o.ground(f.x,f.z)+1;gothicTower(m,f,5.4,q,33,{gate:11});wedge(m,f,5.4,q+33,q+h)},
  // The two towers on the Lesser Town side with the gate between them. The lower one belonged to the older bridge.
  bridgeGate(m,parts,h,y,o){
    const f=here(o,parts),q=o.ground(f.x,f.z)+1,A=move(f,-20.6,-6.5),B=move(f,-16.5,10.5),g=turned(move(f,-18.6,2),-.05)
    gothicTower(m,A,4.6,q,30,{});wedge(m,A,4.6,q+30,q+h)
    box(m,B,-4.2,4.2,-4.2,4.2,q-skirt,q+19,CREAM,TILE,WINDOWS,4.2,6.3,q);for(const w of four(B)){box(m,w,-4.3,4.3,4.1,4.4,q+18.4,q+19,WHITE);m.tri(put(w,-4.2,4.2,q+19),put(w,4.2,4.2,q+19),put(w,0,4.2,q+23.5),CREAM)}hip(m,B,-4.3,4.3,-4.3,4.3,q+19,7,TILE)
    box(m,g,-2.6,2.6,-4.6,4.6,q+8.4,q+13,SAND,TILE,ASHLAR,1.4,.7);for(const w of [fore(g),aft(g)]){face(m,flat(w,2.63),[[-4.6,q-4],[4.6,q-4],[4.6,q+8.6],[-4.6,q+8.6]],[arched(0,3,q-3.9,q+7.6,3.4,10)],SAND);pane(m,w,-4.8,4.8,2.7,q+13,q+14.8,SAND,MERLONS,5,1)}
  },
  // Town hall of the Old Town: the tower with the chapel and the clock; the wing in Gothic forms of 1848 burnt on 8 May 1945.
  townhall(m,parts,h,y,o){
    const f=here(o,parts),t=move(f,16,0)
    gothicTower(m,t,5,y,46,{rich:0});for(const w of four(t)){pane(m,w,-2.6,2.6,5.35,y+33,y+38.2,hex('#24303a'));lathe(m,...at2(w,0,5.4),[[0,y+35.5],[0,y+35.6,'gilt']],4);pane(m,w,-2.2,2.2,5.42,y+35.45,y+35.75,'gilt');box(m,w,-5.2,5.2,4.9,5.9,y+42,y+42.6,DARK);pane(m,w,-5.2,5.2,5.9,y+42.6,y+43.8,DARK,OPEN,8,1)}
    wedge(m,t,5,y+46,y+h,SLATE)
    // Chapel in the east, with its oriel of five sides.
    const c=move(f,23.5,0),ring=[[-3,-4],[2,-4],[5,-1.8],[5,1.8],[2,4],[-3,4]].map(p=>at2(c,...p));extrude(m,{ring,holes:[]},y-skirt,y+22,SAND,null,GOTHIC,3.6,11,y+2);const tip=put(c,0,0,y+31);ring.forEach((p,i)=>{const q=ring[(i+1)%6];m.tri([p[0],y+22,p[1]],[q[0],y+22,q[1]],tip,SLATE)});for(const p of ring)lathe(m,...p,[[.5,y],[.45,y+22.5,SAND],[0,y+26,SAND]],5)
    // The clock on the south side: two discs, one over the other, under a roof of its own.
    {const g=move(f,16,5);box(m,g,-3.2,3.2,0,1.5,y-2,y+17,SAND);const at=(r,u,v)=>put(g,r*Math.cos(u),1.56,v+r*Math.sin(u)),disc_=(r,v,ink,d=0)=>range(24,i=>m.tri(put(g,0,1.56+d,v),put(g,r*Math.cos(i/24*tau),1.56+d,v+r*Math.sin(i/24*tau)),put(g,r*Math.cos((i+1)/24*tau),1.56+d,v+r*Math.sin((i+1)/24*tau)),ink))
      disc_(1.9,y+8.7,'gilt');disc_(1.65,y+8.7,hex('#2f5d86'),.03);disc_(.95,y+8.7,hex('#b5652f'),.06);disc_(.45,y+8.7,hex('#7fa8c4'),.09);disc_(1.6,y+4.3,'gilt');disc_(1.35,y+4.3,hex('#c9a65a'),.03);disc_(.5,y+4.3,hex('#3c4a6a'),.06)
      both(s=>{pane(m,g,s*1.4-.5,s*1.4+.5,1.56,y+12,y+13.8,hex('#3f5a78'));for(const v of [7.4,3])statue(m.posts||m,...at2(g,s*2.6,1.9),y+v,1.4,DARK,{fine:false})});gable(m,side(g),-.2,2,-3.5,3.5,y+17,3.4,SLATE,SAND)}
    // The houses that the town hall took over, along the south side.
    const wing=[[8.5,12.4,ROSY],[-1,8.5,hex('#b5524a')],[-14,-1,CREAM],[-28,-14,OCHRE]];wing.forEach(([a0,a1,ink],i)=>{const e=[19,18,20,17][i];box(m,f,a0,a1,-5,7,y-skirt,y+e,ink,null,i===1?FRAMED:WINDOWS,3.2,e/4,y);cornice(m,f,a0,a1,-5,7,y+e-.5,.3,.6,WHITE);gable(m,f,a0,a1,-5.4,7.4,y+e,7,TILE,ink)})
    if(o.year>=1848&&o.year<1945){const g=side(move(f,14,-29));block(m,move(g,0,0),[-24,24,-7,7],y,21,8,SAND,{kind:GOTHIC,bay:4.4,floors:3,roof:SLATE});for(const a of [-24,24])for(const b of [-7,7])lathe(m,...at2(g,a,b),[[1.6,y-4],[1.6,y+25,SAND,GOTHIC,6],[2,y+25.5,SAND],[0,y+34,SLATE]],8)}
    else if(o.year<1848)block(m,side(move(f,14,-24)),[-19,19,-6,6],y,15,7,CREAM,{floors:3})
  },
  // Our Lady before Týn: towers of 80 metres, each with eight turrets around its spire, the gable between them, the high nave.
  tyn(m,parts,h,y,o){
    const f=here(o,parts),ink=DARK,ax=-1.5
    nave(m,move(f,0,ax),-16,25,6.6,y,29,44,{ink:SAND,roof:TILE,bay:7,piers:0})
    both(s=>{const w=move(f,2,ax+s*10.6);box(m,w,-18,20,-4.4,4.4,y-skirt,y+14,SAND,null,GOTHIC,7,14,y);const p=(a,b,v)=>put(w,a,s*b,v),q=[p(-18,4.8,y+14),p(20,4.8,y+14),p(20,-4.2,y+21),p(-18,-4.2,y+21)];m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),TILE,TILES,38,11)})
    for(const [a,b,s] of [[-21.8,-10.3,4.7],[-20.6,9.8,5]]){
      const t=move(f,a,b),q=y+50
      for(let i=0;i<4;i++){const [v0,v1]=[y+i*12.5,y+(i+1)*12.5];box(m,t,-s,s,-s,s,i?v0:y-skirt,v1,SAND,null,ASHLAR,1.4,.7,y);for(const w of four(t)){box(m,w,-s-.2,s+.2,s-.1,s+.3,v1-.4,v1,ink);pane(m,w,-s*.3,s*.3,s+.06,v0+(i>2?2:4),v0+11,i>1?'shade':PANE,GOTHIC,i>2?2:1,1);for(const e of [-1,1])box(m,w,e*s*.93-.4,e*s*.93+.4,s-.1,s+.35,v0-2,v1,SAND)}}
      for(const w of four(t))pane(m,w,-s-.3,s+.3,s+.3,q,q+1.4,ink,OPEN,9,1)
      lathe(m,t.x,t.z,[[s*.98,q],[s*.8,q+5,SLATE],[s*.52,q+13,SLATE],[s*.14,q+26,SLATE],[.35,q+26.6,'gilt'],[0,y+h,'gilt']],8)
      const turret=(u,v,r,v0,v1)=>lathe(m,...at2(t,u,v),[[.2,v0-2.5],[r,v0-1,ink],[r,v0+3.2,ink,LATTICE,6],[r*1.25,v0+3.5,ink],[r*.42,v0+(v1-v0)*.7,SLATE],[0,v1,'gilt']],8)
      for(const i of [-1,1])for(const j of [-1,1])turret(i*s*.92,j*s*.92,1.15,q,q+13.5)
      for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])turret(i*s*.6,j*s*.6,.75,q+9,q+18.5)
    }
    // The gable between the towers with the golden Virgin, and the great west window. Before it stand the houses of the square.
    {const g=aft(move(f,-18.5,-.4)),at=flat(g,3);face(m,at,[[-5.6,y+20],[5.6,y+20],[5.6,y+33],[0,y+46],[-5.6,y+33]],[],SAND);pane(m,g,-2.6,2.6,3.1,y+20,y+33,PANE,GOTHIC,3,1);pane(m,g,-.9,.9,3.12,y+35,y+38.6,'gilt');for(const s of [-1,1])for(let i=0;i<4;i++)drum(m,...at2(g,s*(5.4-i*1.4),3),.35,0,y+34+i*3.2,y+37.5+i*3.2,ink,4);box(m,f,-24,-14,-6,5,y,y+20,SAND)}
  },
  // Saint Nicholas in the Lesser Town, by the Dientzenhofers and Lurago: the bent front, the great dome beside the tower of the town.
  nicholas(m,parts,h,y,o){
    const f=here(o,parts),c=2,ink=CREAM
    block(m,f,[-29,33,c-14,c+14],y,23,0,ink,{bay:7,floors:2,roof:TILE});gable(m,f,-31,14,c-13,c+13,y+23,12,TILE,ink)
    // The front looks west: three bays that swing out and in, two orders of columns, gables above.
    const g=aft(move(f,-29,c)),bend=a=>2.6*Math.cos(a/13.6*Math.PI*1.5)*(Math.abs(a)<13.6?1:0)+1.2,n=24
    for(const [v0,v1,b0,w] of [[-skirt,12.6,0,13.6],[12.6,23.5,-.4,13.6],[23.5,30,-1,7]])for(let i=0;i<n;i++){const a0=-w+2*w*i/n,a1=-w+2*w*(i+1)/n;m.quad(put(g,a0,bend(a0)+b0,y+v0),put(g,a1,bend(a1)+b0,y+v0),put(g,a1,bend(a1)+b0,y+v1),put(g,a0,bend(a0)+b0,y+v1),ink);for(const v of [v1-1.1])m.quad(put(g,a0,bend(a0)+b0+.7,y+v),put(g,a1,bend(a1)+b0+.7,y+v),put(g,a1,bend(a1)+b0+.7,y+v1),put(g,a0,bend(a0)+b0+.7,y+v1),WHITE),m.quad(put(g,a0,bend(a0)+b0+.7,y+v1),put(g,a1,bend(a1)+b0+.7,y+v1),put(g,a1,b0-3,y+v1),put(g,a0,b0-3,y+v1),WHITE)}
    for(const a of [-12.6,-9.4,-4.4,-2.9,2.9,4.4,9.4,12.6]){column(m,...at2(g,a,bend(a)+.5),.62,y+1,y+11.5,WHITE,10);column(m,...at2(g,a,bend(a)+.1),.5,y+13.4,y+22.4,WHITE,10);statue(m.posts||m,...at2(g,a,bend(a)+.4),y+23.5,2.4,SAND,{fine:false})}
    for(const [a,w,v0,v1] of [[0,1.5,0,7.4],[-7,1.1,0,5.6],[7,1.1,0,5.6]])pane(m,g,a-w,a+w,bend(a)+.12,y+v0,y+v1,'shade',ARCADE);for(const a of [-7,0,7])pane(m,g,a-1.5,a+1.5,bend(a)-.25,y+14.6,y+21,GLASS,ARCADE)
    m.tri(put(g,-7,2,y+30),put(g,7,2,y+30),put(g,0,2,y+33.5),ink)
    // Choir and arms of the cross, then the dome: 20 metres wide.
    const d=move(f,17.4,c);for(const [u,v] of [[0,-1],[0,1],[1,0]]){const p=at2(d,u*11,v*10.5);drum(m,...p,8,8,y-skirt,y+22,ink,16,ARCADE,6);lathe(m,...p,[[8.4,y+21.4],[8.4,y+22.2,WHITE],[6.4,y+26,COPPER],[0,y+29.5,COPPER]],16)}
    drum(m,d.x,d.z,13,11.6,y+22,y+31,ink,8);cupola(m,d.x,d.z,10.8,y+30,y+46,y+61,y+79,{ink,bays:8})
    // The college of the Jesuits, four wings around a yard with the church.
    for(const [a0,a1,b0,b1] of [[-33,34,-66,-47],[-33,-15,-48,-12],[16,34,-48,-12]])block(m,f,[a0,a1,b0,b1],y,16.5,6.5,OCHRE,{bay:4,floors:4})
    // The bell tower belonged to the town, not to the Jesuits.
    const t=move(f,31.4,14.4);tower(m,t,3.9,y,53,h,{ink,floors:4,clock:40});for(const w of four(t))balusters(m,w,-3.9,3.9,4.6,y+53,1.1,WHITE)
    for(const i of [-1,1])for(const j of [-1,1])statue(m.posts||m,...at2(t,i*4,j*4),y+54,2.4,SAND,{fine:false})
  },
  // Saint Nicholas on the Old Town Square, by Kilian Ignaz Dientzenhofer: its south front with two towers and the dome behind.
  nicholasOld(m,parts,h,y,o){
    const f=here(o,parts),d=move(f,-3.6,-3.6);block(m,f,[-13,20,-11,6],y,19,4,WHITE,{bay:6,floors:2,roof:COPPER});block(m,f,[-12,5,5,12.5],y,24,0,WHITE,{bay:5.6,floors:2,roof:COPPER})
    drum(m,...at2(f,21,-3),7,7,y-skirt,y+17,WHITE,16,ARCADE,7);lathe(m,...at2(f,21,-3),[[7.4,y+17],[4,y+21,TILE],[0,y+23,TILE]],16)
    drum(m,d.x,d.z,10,8.8,y+19,y+24,WHITE,8);cupola(m,d.x,d.z,8.4,y+23.5,y+31,y+41,y+50,{ink:WHITE})
    for(const a of [-16.4,9.6])tower(m,move(f,a,8.5),3.9,y,34,h,{ink:WHITE,floors:3,clock:0})
    pediment(m,side(move(f,-3.4,5)),0,8.2,-6,6,y+24,4,COPPER,WHITE,'relief');pane(m,f,-5,-1.8,12.55,y,y+7,'shade',ARCADE);pane(m,f,-5.6,-1.2,12.55,y+11,y+20,GLASS,ARCADE)
    for(const a of [-10.5,-7,.2,3.7])column(m,...at2(f,a,13),.6,y+.8,y+11,WHITE,10);for(const a of [-11,-7,.2,4])statue(m.posts||m,...at2(f,a,12.8),y+24.6,2.6,SAND,{fine:false})
  },
  // Powder Tower: the gate where the way of the kings began. Its roof and most of its figures came in 1875 to 1886.
  powder(m,parts,h,y,o){const f=here(o,parts),old=o.year<1876;gothicTower(m,f,6,y,41,{gate:12});if(old)hip(m,f,-6,6,-6,6,y+41,6,SLATE);else {for(const w of four(f))pane(m,w,-5.4,5.4,6.4,y+13,y+18,SAND,STATUES,6,1);wedge(m,f,6,y+41,y+h)}},
  // Municipal House: the front is cut where the streets meet, with a mosaic under an arch and a dome over it.
  municipal(m,parts,h,y,o){
    const f=here(o,parts);extrude(m,parts[0],y-skirt,y+23,CREAM,LEAD,FRAMED,4.2,4.6,y);crown(m,parts,y+22.2,y+23.4,WHITE);crown(m,parts,y+6.6,y+7.2,WHITE)
    const hall=turned(move(f,-15,-19),-.52);block(m,hall,[-19,19,-12,12],y+20,8,5,WHITE,{low:y+18,kind:PLAIN,roof:LEAD});const g=turned(move(f,24.5,10),31.4*Math.PI/180),e=fore(g)
    box(m,g,-5,6,-9,9,y,y+27,CREAM,LEAD);const at=flat(e,6.3);for(let i=0;i<14;i++){const t0=i/14*Math.PI,t1=(i+1)/14*Math.PI,p=(r,t)=>at(r*Math.cos(t),y+20+r*Math.sin(t)*.86,0);m.quad(p(7,t0),p(9,t0),p(9,t1),p(7,t1),'gilt');m.tri(at(0,y+20,.1),p(7,t0),p(7,t1),hex(i%2?'#6f8f9c':'#b98a5a'))}
    for(const a of [-7.5,-2.6,2.6,7.5])box(m,e,a-.5,a+.5,6,7,y,y+19.6,WHITE);for(const a of [-5,0,5])pane(m,e,a-1.7,a+1.7,6.1,y+9,y+18.4,GLASS,ARCADE);pane(m,e,-8,8,6.15,y,y+6.6,'shade',ARCADE,3,1);box(m,e,-8,8,6,9.4,y+6.2,y+7,COPPER)
    lathe(m,g.x,g.z,[[6,y+26],[6,y+29.4,WHITE,ARCADE,12],[6.6,y+30,WHITE],[5.9,y+33,COPPER],[4.2,y+36,COPPER],[1.8,y+38,COPPER],[1.7,y+40.4,'gilt',ARCADE,8],[1.9,y+40.8,'gilt'],[0,y+h,'gilt']],20)
    both(s=>statue(m,...at2(e,s*8.6,6.8),y+23.4,3,DARK))
  },
  // National Theatre: a loggia of five arches to the street, the roof as a crown, two pylons with chariots.
  theatre(m,parts,h,y,o){
    const f=here(o,parts),ink=SAND,G=fore(move(f,38,0)),c=3
    box(m,f,-8,38,c-17.5,c+17.5,y-skirt,y+26,ink,null,FRAMED,5.2,8.6,y);cornice(m,f,-8,38,c-17.5,c+17.5,y+25,.8,1,WHITE)
    // The high roof swells like a cushion.
    const p=(d,v)=>[[-7.4+d*.7,c-16.8+d],[37.4-d*.55,c-16.8+d],[37.4-d*.55,c+16.8-d],[-7.4+d*.7,c+16.8-d]].map(q=>put(f,...q,v)),rows=[[0,26],[.4,31],[1.6,36],[3.8,40.5],[7,43.6]].map(([d,v])=>p(d,y+v));for(let i=1;i<rows.length;i++)for(let k=0;k<4;k++)m.quad(rows[i-1][(k+1)%4],rows[i-1][k],rows[i][k],rows[i][(k+1)%4],SLATE,SHINGLES,20,5)
    m.quad(...rows.at(-1),LEAD);for(let k=0;k<4;k++)for(let i=1;i<rows.length;i++)limb(m,rows[i-1][k],rows[i][k],.35,.35,'gilt',5);{const q=rows.at(-1),g=move(f,(-7.4+4.9+37.4-3.85)/2,c);box(m,g,-15,15,-9.4,9.4,y+43.4,y+44,'gilt',LEAD);for(const w of four(g)){const [u,v]=w===g||w.ux===-g.ux&&w.uz===-g.uz?[15,9.4]:[9.4,15];pane(m,w,-u,u,v,y+44,y+46.4,'gilt',OPEN,Math.round(u),1)}}
    // Loggia.
    const w=15.5;box(m,G,c-w,c+w,-1,8.6,y-skirt,y+8,ink,ink,ASHLAR,1.5,.75,y);const holes=range(5,i=>arched(c-11.2+i*5.6,2,y+9,y+18.6,2,10)),at=flat(G,8.6);face(m,at,[[c-w,y+8],[c+w,y+8],[c+w,y+21.4],[c-w,y+21.4]],holes,ink);for(const r of holes)reveal(m,at,r,0,1.2,ink);pane(m,G,c-w,c+w,1,y+8,y+21,GLASS,ARCADE,5,1);both(s=>box(m,G,c+s*w-(s>0?1.2:0),c+s*w+(s<0?1.2:0),0,8.6,y+8,y+21.4,ink))
    box(m,G,c-w-.4,c+w+.4,-.5,9.2,y+21.4,y+22.6,WHITE);balusters(m,G,c-w,c+w,9,y+22.6,1.2,WHITE);row(m,G,c-14,c+14,8.95,6,y+9,y+20.6,WHITE,.6);for(let i=0;i<5;i++)pane(m,G,c-11.2+i*5.6-1.7,c-11.2+i*5.6+1.7,8.66,y,y+6,'shade',ARCADE);range(9,i=>statue(m.posts||m,...at2(G,c-13+i*3.25,8.4),y+23.6,2.8,SAND,{fine:false}))
    both(s=>{const t=move(f,35,c+s*15);box(m,t,-3.4,3.4,-3.4,3.4,y+26,y+33.5,ink);cornice(m,t,-3.4,3.4,-3.4,3.4,y+33,.5,.8,WHITE);chariot(m,{...G,x:t.x,z:t.z},y+33.6,4.6)})
    // The stage towards the south, and the house of the Provisional Theatre built into it.
    const ring=[[-8,c-15],[-8,c+17],[-51,c+17],[-51,c+3],[-46,c-3],[-30,c-9]].map(q=>at2(f,...q));extrude(m,{ring,holes:[]},y-skirt,y+22,ink,COPPER,FRAMED,4.6,5.5,y);block(m,f,[-50,-10,c-1,c+14],y+21,1.5,4,ink,{roof:COPPER,low:y+20,kind:PLAIN})
  },
  // National Museum at the head of Wenceslas Square: a pavilion with a gilded dome in the middle, four more at the corners.
  museum(m,parts,h,y,o){
    const f=here(o,parts),ink=hex('#c9b489'),b0=-32;box(m,f,-49,49,b0,33,y-skirt,y+6,SAND,null,ASHLAR,1.6,.8,y);box(m,f,-48.5,48.5,b0+.5,32.5,y+6,y+23,ink,null,FRAMED,4.6,8.5,y+6);cornice(m,f,-48.5,48.5,b0+.5,32.5,y+22.2,.8,1,WHITE)
    lid(m,{ring:[[-48.5,b0+.5],[48.5,b0+.5],[48.5,32.5],[-48.5,32.5]].map(p=>at2(f,...p)),holes:[]},y+23.4,SLATE);for(const a of [-20.5,20.5])hip(m,side(move(f,a,1)),-22,22,-9,9,y+23.4,7,GLASS,LATTICE);for(const [a,b,l,w] of [[0,26,40,5.5],[-42,0,5,25],[42,0,5,25],[-26,b0+6,15,5],[26,b0+6,15,5]])l>w?hip(m,move(f,a,b),-l,l,-w,w,y+23.4,5,SLATE,SHINGLES):hip(m,side(move(f,a,b)),-w,w,-l,l,y+23.4,5,SLATE,SHINGLES)
    for(const a of [-46,46])for(const b of [b0+4,29]){const t=move(f,a,b);block(m,t,[-6,6,-6,6],y,27,0,ink,{kind:FRAMED,bay:4.4,floors:3,roof:SLATE});lathe(m,t.x,t.z,[[8,y+27.2],[7.4,y+30,SLATE],[5,y+33.4,SLATE],[2,y+35.4,SLATE],[1.8,y+36.6,'gilt'],[0,y+39,'gilt']].map(([r,v,...q])=>[r,v,...q]),4)}
    const g=move(f,0,b0+3),F=g=>g;box(m,g,-11,11,-7,8,y-skirt,y+31,ink,null,FRAMED,5.4,10,y);cornice(m,g,-11,11,-7,8,y+30,.8,1,WHITE);box(m,g,-9.6,9.6,-6,10,y+31,y+43,ink,null,ARCADE,6,12,y+31);cornice(m,g,-9.6,9.6,-6,10,y+42.2,.7,1,WHITE)
    {const c=move(g,0,2),sq=(s,v)=>[[-s,-s],[s,-s],[s,s],[-s,s]].map(([a,b])=>put(c,a*1.12,b*.92,v)),r=[[8.6,43.2],[8.3,48],[7,53],[4.6,57.4],[2.6,59.6]].map(([s,v])=>sq(s,y+v));for(let i=1;i<r.length;i++)for(let k=0;k<4;k++){m.quad(r[i-1][(k+1)%4],r[i-1][k],r[i][k],r[i][(k+1)%4],SLATE,SHINGLES,10,5);limb(m,r[i-1][k],r[i][k],.4,.4,'gilt',5)}lathe(m,c.x,c.z,[[3,y+59.4],[2.8,y+64,WHITE,ARCADE,8],[3.4,y+64.6,WHITE],[2,y+67,'gilt'],[.3,y+68.4,'gilt'],[0,y+h,'gilt']],10)}
    // Columns and gable of the middle, the ramp and the fountain before it.
    const e=back(g);row(m,e,-9,9,7.8,6,y+11,y+22,WHITE,.7);box(m,e,-10.6,10.6,6.8,8.8,y+22,y+23.6,WHITE);pediment(m,aft(move(g,0,0)),6.4,9,-10.6,10.6,y+23.6,4.2,SLATE,WHITE);for(const a of [-4.5,0,4.5])pane(m,e,a-1.5,a+1.5,7.1,y+5,y+10,'shade',ARCADE);for(const a of [-9,-3,3,9])statue(m.posts||m,...at2(e,a,7.6),y+31.6,3,SAND,{fine:false})
    both(s=>{const p=[[s*34,6],[s*34,13],[s*6,13],[s*6,6]].map(q=>at2(e,...q));extrude(m,{ring:p,holes:[]},y-6,y+3.6,ink,'paving',ASHLAR,1.6,.8)});box(m,e,-6,6,6,16,y-6,y+4.6,ink,'paving',ARCADE,4,10);statue(m,...at2(e,0,15),y+4.6,5,WHITE);both(s=>statue(m.posts||m,...at2(e,s*8,15.5),y+1,3.4,WHITE,{fine:false}))
  },
  // Rudolfinum: concert hall towards the square, gallery behind it.
  rudolfinum(m,parts,h,y,o){
    const f=here(o,parts),ink=hex('#d6c49c');box(m,f,-6,46,-26,26,y-skirt,y+18,ink,null,FRAMED,5.2,9,y);cornice(m,f,-6,46,-26,26,y+17.2,.7,1,WHITE);box(m,f,2,38,-18,18,y+18,y+22,ink,COPPER,PLAIN);hip(m,move(f,20,0),-17,17,-15,15,y+22,6,GLASS,LATTICE)
    for(const a of [-3,43])for(const b of [-23,23])block(m,move(f,a,b),[-4,4,-4,4],y,20.5,2.6,ink,{bay:4,floors:2,roof:COPPER})
    const n=16,ring=[[-6,24],...range(n+1,i=>{const t=(i/n-.5)*2;return [-39-7*Math.cos(t*Math.PI/2),-t*24]}),[-6,-24]].map(p=>at2(f,...p));extrude(m,{ring,holes:[]},y-skirt,y+18,ink,null,FRAMED,5,9,y);crown(m,[{ring,holes:[]}],y+17.2,y+18.2,WHITE);lid(m,{ring,holes:[]},y+18.1,COPPER)
    const inner=k=>[[-10,17-k],...range(n+1,i=>{const t=(i/n-.5)*2;return [-35+k-6*Math.cos(t*Math.PI/2),-t*(17-k)]}),[-10,k-17]].map(p=>at2(f,...p));extrude(m,{ring:inner(0),holes:[]},y+18,y+25,ink,null,ARCADE,4,7);const a=inner(-.4),b=inner(7);a.forEach((p,i)=>{const j=(i+1)%a.length;const q=[[p[0],y+25,p[1]],[a[j][0],y+25,a[j][1]],[b[j][0],y+29,b[j][1]],[b[i][0],y+29,b[i][1]]];area(a)<0?m.quad(...q,COPPER):m.quad(q[1],q[0],q[3],q[2],COPPER)});lid(m,{ring:b,holes:[]},y+29,COPPER)
    const g=aft(move(f,-39,0));range(9,i=>{const t=(i/8-.5)*1.7;const p=[-Math.sin(t)*23,7*Math.cos(t)+.8];column(m,...at2(g,...p),.6,y+7.5,y+16.8,WHITE,10);statue(m.posts||m,...at2(g,p[0],p[1]-.6),y+19,2.8,WHITE,{fine:false})});range(5,i=>box(m,g,-15,15,6,13-i*1.2,y-3,y+(i+1)*.6,'paving'))
  },
  // Old New Synagogue: the steep roof between stepped gables of brick, low halls around.
  synagogue(m,parts,h,y,o){
    const f=here(o,parts),brick=hex('#8a5a44');box(m,f,-8.6,8.8,-5.4,6.2,y-skirt,y+9,SAND,null,GOTHIC,5,9,y);const c=move(f,.1,.4);gable(m,c,-8.6,8.6,-6,6,y+9,h-9.8,TILE,brick)
    for(const g of [fore(move(c,8.7,0)),aft(move(c,-8.7,0))])range(6,i=>{const w=6.4*(1-i/6)+.3,v=y+9+i*(h-9)/6;box(m,g,-w,w,-.5,.3,v,v+(h-9)/6+.5,brick);for(let a=-w+.8;a<w;a+=1.6)pane(m,g,a-.3,a+.3,.34,v+.3,v+(h-9)/6,WHITE)})
    for(const b of [[-11,10,6.2,11],[-9,8,-10,-5.4]]){box(m,f,...b,y-skirt,y+3.6,SAND,null,ASHLAR,1.4,.7,y);const [a0,a1,b0,b1]=b;hip(m,move(f,(a0+a1)/2,(b0+b1)/2),-(a1-a0)/2-.3,(a1-a0)/2+.3,-(b1-b0)/2-.4,(b1-b0)/2+.4,y+3.6,2.4,TILE)};box(m,f,-12.5,-8.6,-4,5,y-skirt,y+4,SAND,TILE)
  },
  // Saints Peter and Paul on Vyšehrad. Its Gothic front with two towers dates from 1885 to 1903; a baroque church stood here before.
  peterpaul(m,parts,h,y,o){
    const f=here(o,parts),late=o.year>=1903,c=move(f,0,1);if(!late){block(m,c,[-13,30,-9,9],y,14,8,CREAM,{bay:6,floors:1});tower(m,move(c,-15,0),3.6,y,24,38,{});return}
    nave(m,c,-12,27,5,y,18,27,{ink:SAND,roof:SLATE,bay:6});both(s=>{const w=move(c,6,s*9);box(m,w,-18,18,-3.8,3.8,y-skirt,y+9.5,SAND,null,GOTHIC,6,9.5,y);const p=(a,b,v)=>put(w,a,s*b,v),q=[p(-18,4.2,y+9.5),p(18,4.2,y+9.5),p(18,-4,y+14.5),p(-18,-4,y+14.5)];m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),SLATE,SHINGLES,36,9)})
    both(s=>{const t=move(c,-15.4,s*7.8);tower(m,t,3.2,y,37,h,{ink:SAND,trim:DARK,roof:SLATE,end:'spire',floors:4,glass:GOTHIC})});const g=aft(move(c,-15,0));box(m,c,-17,-12,-4.8,4.8,y-skirt,y+22,SAND);m.tri(put(g,-4.8,2,y+22),put(g,4.8,2,y+22),put(g,0,2,y+32),SAND);pane(m,g,-2.6,2.6,2.06,y+12,y+17.2,PANE,ROSE);pane(m,g,-1.7,1.7,2.06,y,y+7,'shade',GOTHIC)
  },
  // Rampart of brick along the edge of the hill, as wide as it is known today.
  rampart(m,parts,h,y,o){const line=o.line.map(([a,b])=>{const [x,z]=o.centre;return [x+a,z+b]});for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/14));for(let k=0;k<n;k++){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],q=p((k+.5)/n),g={x:q[0],z:q[1],ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l},s=l/n/2,v=[-5,0,5].map(u=>o.ground(...at2(g,0,u))),top=Math.max(...v)+1;box(m,g,-s-.6,s+.6,-1.3,1.3,Math.min(...v)-5,top,hex('#9a6a52'),SAND,ASHLAR,1.2,.6)}}},
  // Petřín lookout tower of 1891, after the Eiffel Tower: eight legs, two galleries, a lantern.
  petrin(m,parts,h,y,o){
    const f=here(o,parts),ink=o.year>=1953?IRON:IRON,r=v=>v<20?8.4-v*.2:v<51?4.4-(v-20)*.062:2.4,p=(i,v)=>{const t=(i+.5)/8*tau,k=r(v);return put(f,k*Math.cos(t),k*Math.sin(t),y+v)},rows=[0,6,12,20,26,32,38,44.5,51]
    const post=m.posts||m;for(let i=0;i<8;i++)for(let k=1;k<rows.length;k++){limb(m,p(i,rows[k-1]),p(i,rows[k]),.34,.3,ink,4);limb(post,p(i,rows[k-1]),p(i+1,rows[k]),.13,.13,ink,3);limb(post,p(i+1,rows[k-1]),p(i,rows[k]),.13,.13,ink,3);limb(m,p(i,rows[k]),p(i+1,rows[k]),.16,.16,ink,3)}
    lathe(m,f.x,f.z,[[9.6,y-3],[9.6,y+4,CREAM,ARCADE,8],[10,y+4.4,TILE],[5,y+6.6,TILE]],8);drum(m,f.x,f.z,1.3,1.3,y,y+51,hex('#6d6459'),8,LATTICE,4,16);for(const [v,w] of [[20,6.2],[51,4]])lathe(m,f.x,f.z,[[w-1.4,y+v-.8],[w,y+v,ink],[w,y+v+1.1,ink,OPEN,24],[w-.1,y+v+3,GLASS,LATTICE,16],[w+.2,y+v+3.2,ink],[1.6,y+v+4,ink]],16);lathe(m,f.x,f.z,[[1.9,y+54.8],[1.9,y+57.4,GLASS,LATTICE,8],[1.4,y+59,COPPER],[.3,y+60,COPPER],[.12,y+h,IRON]],10)
  },
  // Dancing House: a tower of glass, drawn in at its waist, leans on one of stone. Frank Gehry and Vlado Milunić.
  dancing(m,parts,h,y,o){
    const f=here(o,parts),ring=[[-11,-2],[-3,-4],[3,-5],[12,-4],[12,17],[4,17],[4,9],[-11,17]].map(p=>at2(f,...p));extrude(m,{ring,holes:[]},y-skirt,y+26,hex('#cfc6b4'),STEEL,FRAMED,3.2,3.5,y)
    // Windows that rise and fall like notes.
    const bulge=v=>4.5+.9*Math.max(0,(v-14)/12),A=at2(f,-7.6,-7.2);lathe(m,...A,range(9,i=>{const v=i*3.4;return [bulge(v),y+v+(i?0:-skirt),hex('#d8d0be'),i?WINDOWS:PLAIN,11]}),20);for(let i=0;i<34;i++){const t=i*.62,v=y+4+i*.66%24;const g=turned({...f,x:A[0],z:A[1]},t),r=bulge(v-y)+.12;pane(m.posts||m,side(back(g)),-.55,.55,r,v,v+1.5,GLASS)}
    // The net of wire on its top.
    const q=put(f,-7.6,-7.2,y+31);for(let i=0;i<9;i++){const t=i/9*tau;for(let k=0;k<6;k++){const at=j=>{const u=j/6*Math.PI-Math.PI/2;return [q[0]+4*Math.cos(u)*Math.cos(t),q[1]+3.4*Math.sin(u),q[2]+4*Math.cos(u)*Math.sin(t)]};limb(m,at(k),at(k+1),.1,.1,STEEL,4)}}
    // The glass dress on slender legs.
    const G=[.3,-8.6],waist=v=>v<4?1.6:2.7+2.3*Math.pow(Math.abs((v-15)/12),1.7),lean=v=>[G[0]-1.6*Math.sin(v/27*Math.PI)-(v<9?(9-v)*.12:0),G[1]-(27-v)*.04-1.2*Math.sin(v/27*Math.PI)],N=18,ringAt=(v,k=0)=>range(N,i=>{const [a,b]=lean(v),t=i/N*tau;return put(f,a+(waist(v)+k)*Math.cos(t),b+(waist(v)+k)*Math.sin(t),y+v)})
    for(let i=0;i<9;i++){const v0=4+i*2.6,v1=v0+2.6,[r0,r1]=[ringAt(v0),ringAt(v1)];for(let j=0;j<N;j++){const k=(j+1)%N;m.quad(r0[k],r0[j],r1[j],r1[k],GLASS,LATTICE,1,1)}}for(let j=0;j<N;j+=2){const [a,b]=[ringAt(4,.35)[j],put(f,...lean(0).map((v,i)=>v+[1,1][i]*[Math.cos(j/N*tau),Math.sin(j/N*tau)][i]*2.6),y)];limb(m,b,a,.3,.3,CONCRETE,5)}{const r=ringAt(27.4),c=put(f,...lean(27.4),y+27.6);for(let j=0;j<N;j++)m.tri(r[(j+1)%N],r[j],c,STEEL)}
  },
  // The television tower in Žižkov, 216 metres: three tubes and nine cabins, with David Černý's babies on them since 2000.
  television(m,parts,h,y,o){
    const f=here(o,parts),P=[[5.4,0],[-4.2,-6.6],[-4.2,6.6]],tube=(p,r,rows)=>lathe(m,...at2(f,...p),rows.map(([v,k=1])=>[r*k,y+v,STEEL]),14)
    tube(P[0],3.2,[[-4],[134],[134.1,.85],[160,.8],[160.1,.55],[190,.5],[190.1,.28],[h-3,.2],[h,.05]]);for(const p of P.slice(1))tube(p,2.4,[[-4],[132],[134,.5]])
    const cabin=(p,t,v,l,k,tall)=>{const g=turned(move(f,...p),t);box(m,g,-l,l,-k,k,y+v,y+v+tall,hex('#b9bdbf'),STEEL,LATTICE,2.2,tall/2);box(m,g,-l-.25,l+.25,-k-.25,k+.25,y+v-.5,y+v,CONCRETE);box(m,g,-l-.25,l+.25,-k-.25,k+.25,y+v+tall,y+v+tall+.6,CONCRETE)}
    for(const [i,v,tall] of [[0,63,7.5],[1,63,7.5],[2,63,7.5],[0,93,7.5],[1,93,7.5],[2,93,7.5],[0,107,6.5],[1,107,6.5],[2,107,6.5]]){const t=i*tau/3+Math.PI/3;cabin([Math.cos(t)*9.6,Math.sin(t)*9.6],t,v,7.4,5.4,tall)}
    if(o.year>=2000)range(10,i=>{const p=P[i%3],t=i*2.1,v=22+i*9.6,c=at2(f,p[0]+Math.cos(t)*(i%3?2.7:3.5),p[1]+Math.sin(t)*(i%3?2.7:3.5));lathe(m,...c,[[.1,y+v],[.75,y+v+.7,DARK],[.6,y+v+2,DARK],[.35,y+v+2.2,DARK],[.75,y+v+2.8,DARK],[0,y+v+3.6,DARK]],8)});drum(m,f.x,f.z,17,16,y-4,y+4,CONCRETE,6)
  },
  // Main station: the building of 1909 by Josef Fanta before two halls of iron. Until then a smaller one in Renaissance forms stood here.
  station(m,parts,h,y,o){
    const f=here(o,parts),late=o.year>=1909
    if(late){
      both(s=>{block(m,f,[s>0?12:-88,s>0?88:-12,-62,-42],y,15,5,CREAM,{bay:4.6,floors:3});const t=move(f,s*98,-53);block(m,t,[-13,13,-11,11],y,20,0,CREAM,{bay:4.6,floors:3,roof:TILE});for(const e of [-1,1])tower(m,move(t,e*9,-7),2.6,y,24,34,{end:'dome',floors:3,ink:CREAM})})
      const g=move(f,-3,-52);box(m,g,-15,15,-12,12,y-skirt,y+20,CREAM,TILE);drum(m,...at2(g,0,1),12,12,y+18,y+22,CREAM,28,ARCADE,14);dome(m,...at2(g,0,1),12.4,y+22,9,TILE,28);const e=back(move(g,0,-12)),at=flat(e,.2);for(let i=0;i<16;i++){const t0=i/16*Math.PI,t1=(i+1)/16*Math.PI,p=(r,t)=>at(r*Math.cos(t),y+8+r*Math.sin(t),0);m.quad(p(8.6,t0),p(10.4,t0),p(10.4,t1),p(8.6,t1),WHITE);m.tri(at(0,y+8,.1),p(8.6,t0),p(8.6,t1),GLASS,LATTICE+.1,[0,0],[1,0],[1,1])}pane(m,e,-10,10,.25,y,y+7,'shade',ARCADE,5,1)
      both(s=>{const t=move(g,s*13.4,-11.6);tower(m,t,3.6,y,30,h,{end:'dome',floors:4,ink:CREAM});lathe(m,t.x,t.z,[[3.2,y+h-4],[3.4,y+h-2.6,GLASS,LATTICE,10],[0,y+h-1,COPPER]],12)})
    }else block(m,f,[-100,100,-64,-46],y,13,4,CREAM,{bay:4.6,floors:2}),block(m,f,[-14,14,-68,-44],y,18,5,CREAM,{bay:4.6,floors:3})
    // Two halls with round roofs; the glass runs in bands along them.
    if(o.year>=1905)for(const b of [-20.5,17.5]){const c=move(f,0,b),r=17.8,n=14,p=(a,i)=>{const t=i/n*Math.PI;return put(c,a,-r*Math.cos(t),y+4+15.5*Math.sin(t))};for(let i=0;i<n;i++)m.quad(p(-114,i+1),p(114,i+1),p(114,i),p(-114,i),i>4&&i<9?GLASS:LEAD,i>4&&i<9?LATTICE:SHINGLES,60,1);for(const a of [-114,114])for(let i=0;i<n;i++){const q=[put(c,a,0,y+5),p(a,i),p(a,i+1)];m.tri(...(a>0?q:[q[0],q[2],q[1]]),GLASS,LATTICE+.1,[0,0],[1,0],[1,1])}both(s=>range(20,i=>limb(m.posts||m,put(c,-112+i*11.8,s*r,y-1),put(c,-112+i*11.8,s*r,y+4.4),.3,.3,IRON,5)))}
  },
  // Vítkov: the hall of the national monument, and since 1950 Jan Žižka on his horse, nine metres high.
  vitkov(m,parts,h,y,o){const f=here(o,parts),ink=hex('#c2b9a5');box(m,f,-34,58,-12,14,y-skirt,y+5,ink,'paving',ASHLAR,2,1,y);box(m,f,-31,20,-9,11,y+5,y+27,ink,LEAD,LATTICE,4,22,y+5);box(m,f,20,34,-7,9,y+5,y+17,ink,LEAD,LATTICE,4,12,y+5);cornice(m,f,-31,20,-9,11,y+26,.4,1,ink);if(o.year>=1950){const g=move(f,-58,1);box(m,g,-8,8,-3.4,3.4,y-skirt,y+9,ink,ink,ASHLAR,2,1,y);rider(m,side(back(g)),y+8,15,y+7)}},
  // A figure or rider on a base: [height of the base, half its width].
  figure(m,parts,h,y,o){const f=here(o,parts),[b,w]=o.stand,q=o.ground(f.x,f.z);box(m,f,-w*1.4,w*1.4,-w*1.4,w*1.4,q-2,q+.8,SAND);box(m,f,-w,w,-w,w,q,q+b,o.ink||SAND);if(o.rider){box(m,f,-w*1.5,w*1.5,-w,w,q,q+b,SAND);rider(m,f,q+b,h-b,q+b-.4);for(const i of [-1,1])for(const j of [-1,1])statue(m,...at2(f,i*w*2.1,j*w*1.7),q+1.2,2.5,DARK)}else if(o.group)for(const [i,j,k] of [[0,0,1],[2.4,1,.6],[-2.6,.6,.62],[1.2,-2,.55],[-1.4,2.2,.5],[4,-.6,.5]])statue(m,...at2(f,i,j),q+b,(h-b)*k,DARK);else{column(m,f.x,f.z,.75,q+b,q+h-3,SAND,12);statue(m,f.x,f.z,q+h-3,3,'gilt')}},
  // A slab of stone with Stalin before workers and soldiers: 15 metres high, 22 long, blown up in 1962. The metronome stands there since 1991.
  stalin(m,parts,h,y,o){const f=here(o,parts),q=o.ground(f.x,f.z);box(m,f,-24,24,-9,9,q-14,q+1,hex('#b3aa98'),'paving',ASHLAR,2,1);if(o.year<1963){box(m,f,-12,10,-3.2,3.2,q+1,q+11,hex('#c0b6a2'));statue(m,...at2(f,11,0),q+1,15.5,hex('#c0b6a2'),{turn:looks(side(f))});both(s=>range(4,i=>statue(m,...at2(f,6-i*4.2,s*3.4),q+1,11,hex('#b8ae9a'))))}else{const g=move(f,0,0),a=.32;limb(m,put(g,0,0,q),put(g,Math.sin(a)*23,0,q+Math.cos(a)*23),.7,.45,hex('#b3392e'),6);lathe(m,g.x,g.z,[[4,q],[1.2,q+5,IRON],[.6,q+7,IRON]],4)}},
  // The summer palace of Queen Anne: arcades all round, and a roof like the keel of a ship.
  belvedere(m,parts,h,y,o){const f=here(o,parts);box(m,f,-24,24,-7.4,7.4,y-skirt,y+13,WHITE,null,LATTICE,5,6.5,y);box(m,f,-28,28,-11,11,y-skirt,y+.6,SAND,'paving');for(const [g,l,w] of [[f,28,11],[back(f),28,11],[side(f),11,28],[side(back(f)),11,28]]){const n=Math.round(l/2.05),d=2*l/n,at=flat(g,w),holes=range(n,i=>arched(-l+(i+.5)*d,d*.4,y+.7,y+5.4,d*.4,8));face(m,at,[[-l,y+.6],[l,y+.6],[l,y+6.6],[-l,y+6.6]],holes,WHITE);balusters(m,g,-l,l,w,y+6.8,1.1,WHITE,.42,1.1)}lid(m,{ring:[[-28,-11],[28,-11],[28,11],[-28,11]].map(p=>at2(f,...p)),holes:[[[-24,-7.4],[24,-7.4],[24,7.4],[-24,7.4]].map(p=>at2(f,...p))]},y+6.7,SAND)
    const rows=[[8,13],[7.7,15],[6.2,17.5],[3.8,19.4],[1.6,21],[.15,h]].map(([s,v])=>[[-16.6-s,-s],[16.6+s,-s],[16.6+s,s],[-16.6-s,s]].map(([a,b])=>put(f,a,b,y+v)));for(let i=1;i<rows.length;i++)for(let k=0;k<4;k++)m.quad(rows[i-1][(k+1)%4],rows[i-1][k],rows[i][k],rows[i][(k+1)%4],COPPER,SHINGLES,30,3)},
  // The church of the Most Sacred Heart by Jože Plečnik: clinker set with stones, and a tower as wide as the church with a clock of glass.
  heart(m,parts,h,y,o){const f=here(o,parts),brick=hex('#94705c');box(m,f,-28,11,-13,13,y-skirt,y+14,brick,null,ASHLAR,2.4,1.2,y);box(m,f,-28.6,11.4,-13.6,13.6,y+14,y+19,WHITE,null,WINDOWS,3.2,5);gable(m,f,-29,12,-14.4,14.4,y+19,4.6,COPPER,WHITE);box(m,f,11,18.6,-11,11,y-skirt,y+38,brick,null,ASHLAR,2.4,1.2,y);box(m,f,10.8,18.8,-11.2,11.2,y+38,y+39,WHITE);gable(m,side(move(f,14.8,0)),-11.4,11.4,-4.2,4.2,y+39,3,COPPER,WHITE);for(const g of [fore(move(f,18.6,0)),aft(move(f,11,0))]){for(let i=0;i<20;i++){const p=t=>put(g,3.8*Math.cos(t/20*tau),.15,y+31+3.8*Math.sin(t/20*tau));m.tri(put(g,0,.15,y+31),p(i),p(i+1),hex('#dfe5e2'),LATTICE+.1,[0,0],[1,0],[1,1])}pane(m,g,-.15,.15,.25,y+31,y+34,IRON)}lathe(m,...at2(f,14.8,0),[[2,y+41.6],[1.9,y+43,COPPER],[0,y+45,'gilt']],12)},
  // Nusle Bridge over its valley, and the railway viaduct of 1850.
  nusle(m,parts,h,y,o){const f=here(o,parts),top=a=>239.2-a/243*1.8;for(const s of [1])for(let i=0;i<24;i++){const a0=-243+i*20.25,a1=a0+20.25;box(m,f,a0,a1,-13.2,13.2,top(a0)-1,top(a0),CONCRETE,'paving');box(m,f,a0,a1,-6.5,6.5,top(a0)-6.2,top(a0)-1,CONCRETE);both(s=>box(m,f,a0,a1,s*13-.15,s*13+.15,top(a0),top(a0)+1.6,STEEL,null,OPEN,6,1.6))}for(const a of [-173,-58,58,173])both(s=>{const p=at2(f,a,s*4.6);box(m,move(f,a,s*4.6),-2.4,2.4,-1.4,1.4,o.ground(...p)-3,top(a)-5,CONCRETE)})},
  viaduct(m,parts,h,y,o){arches(m,o.line.map(([a,b])=>[o.centre[0]+a,o.centre[1]+b]),o,{tops:()=>194.3,span:13,thick:2.4,half:4,walls:1})}
}
