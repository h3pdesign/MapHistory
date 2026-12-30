import * as T from 'three'
import {joinedMarks,named,stamped} from './partMarks.js'
// The parts that a tap on a model can name
radial=named('engine',radial);gills=named('engine',gills);airscrew=named('airscrew',airscrew);canopy=named('cockpit',canopy);tub=named('cockpit',tub)
board=named('cockpit',board);airman=named('crew',airman);flexible=named('mg',flexible);fixed=named('mg',fixed);gunTurret=named('gunturret',gunTurret)
exhausts=named('exhaust',exhausts);wheel=named('gear',wheel);well=named('gear',well);bomb=named('bomb',bomb);torpedo=named('torpedo',torpedo)
float=named('float',float);lamps=named('headlamp',lamps);wires=named('wires',wires)

// Parts that the fine models of the naval aircraft share: engines, glazing, crew, wheels, floats and weapons. Every function takes the tools
// that buildPlane of src/planeModel.js hands to `extra` of a form. x counts from the nose to the tail, y up, z to starboard, all in metres.
const lerp=(a,b,k)=>a+(b-a)*k,TAU=2*Math.PI
/** The colours of parts, made once for each model. */
function palette(kit){
  return kit.colours??={
    zinc:kit.plain('#4c5a3a',{side:T.DoubleSide,roughness:.7}),red:kit.plain('#8c2a20',{side:T.DoubleSide}),tyre:kit.plain('#191a1a',{roughness:.9}),metal:kit.plain('#9da3a5',{metalness:.75,roughness:.32}),
    crank:kit.plain('#5d6467',{metalness:.45,roughness:.45}),fins:kit.plain('#4b5053',{metalness:.45,roughness:.5}),brass:kit.plain('#a5823f',{metalness:.7,roughness:.4}),
    suit:kit.plain('#7a6a48',{roughness:.9}),vest:kit.plain('#c79a2a',{roughness:.8}),leather:kit.plain('#4a3020',{roughness:.7}),face:kit.plain('#c08e6d',{roughness:.7}),strap:kit.plain('#c9bd98',{roughness:.9}),
    bomb:kit.plain('#4c5135',{roughness:.6}),torpedo:kit.plain('#7d8487',{metalness:.5,roughness:.38}),yellow:kit.plain('#c79a22'),belt:kit.plain('#b08a3c',{metalness:.6,roughness:.4}),
    lampRed:kit.plain('#b0281f',{roughness:.2}),lampGreen:kit.plain('#1f8a52',{roughness:.2}),lamp:kit.plain('#e6ecec',{roughness:.1,metalness:.3}),skin:kit.plain(kit.form.paint.side||kit.form.paint.top[0],{side:T.DoubleSide}),under:kit.plain(kit.form.paint.under,{side:T.DoubleSide}),cowl:kit.plain(kit.form.paint.cowl||kit.form.paint.side||kit.form.paint.top[0],{side:T.DoubleSide})
  }
}
export const colour=(kit,name)=>palette(kit)[name]||kit.materials[name]
/** A turned body along the aircraft: rows of [x, radius]. */
export function turned(kit,rows,{y=0,z=0,material,sides=24,flat=1}){
  if(kit.mounted)sides=Math.min(16,sides)
  const g=new T.LatheGeometry(rows.map(([x,r])=>new T.Vector2(Math.max(.0005,r),-x)),sides).rotateZ(-Math.PI/2).scale(1,flat,1)
  const [x0]=kit.at(0,0,0);material.side=T.DoubleSide
  return kit.add(g.translate(x0,y,z),material)
}
export const ball=(kit,x,y,z,[a,b,c],material,turn=0)=>kit.add(new T.SphereGeometry(1,kit.mounted?8:16,kit.mounted?6:12).scale(a,b,c).rotateZ(turn).translate(...kit.at(x,y,z)),material)
export const box=(kit,x,y,z,[l,h,w],material,turn=0,roll=0)=>kit.add(new T.BoxGeometry(l,h,w).rotateX(roll).rotateZ(turn).translate(...kit.at(x,y,z)),material)
/** A flat sheet with a thickness through the corners given, for struts, doors and fins. */
export function sheet(kit,corners,thick,material){
  const [a,b,c]=corners.map(p=>new T.Vector3(...p)),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize().multiplyScalar(thick/2),k=corners.length,index=[]
  const points=[1,-1].flatMap(s=>corners.map(p=>[p[0]+n.x*s,p[1]+n.y*s,p[2]+n.z*s]))
  for(let i=1;i<k-1;i++)index.push(0,i,i+1,k,k+i+1,k+i)
  for(let i=0;i<k;i++){const j=(i+1)%k;index.push(i,k+i,j,j,k+i,k+j)}
  const g=kit.solid(points,index).toNonIndexed();g.computeVertexNormals()
  return kit.add(g,material)
}
/** A faired strut of an oval section from a to b, deep along the flight. */
export function strut(kit,a,b,deep,thick,material,deepEnd=deep){
  const n=12,points=[],index=[]
  for(const [p,d] of [[a,deep],[b,deepEnd]])for(let i=0;i<n;i++){const q=i/n*TAU,c=Math.cos(q);points.push([p[0]+d*(c*.5+(c>0?.12*c:0)),p[1],p[2]+Math.sin(q)*thick/2])}
  for(let i=0;i<n;i++){const j=(i+1)%n;index.push(i,j,n+j,i,n+j,n+i)}
  for(let i=1;i<n-1;i++)index.push(0,i+1,i,n,n+i,n+i+1)
  return kit.add(kit.solid(points,index),material)
}
/**
 * A radial engine behind the lip of its cowling. r is the radius of the opening, deep how far one looks in.
 * rows 2 sets a second star of cylinders between those of the first.
 */
export function radial(kit,{x,y=0,z=0,r,rows=1,cylinders=9,deep=.55,lip=.045,nose=.34,shaft=.2}){
  const c=palette(kit),{rod}=kit,big=r*1.04,off=(q,k)=>[y+Math.cos(q)*k,z+Math.sin(q)*k]
  turned(kit,[[x+.01,r+lip],[x-lip*.35,r+lip*.5],[x+lip*.2,r+.003],[x+.12,r*1.04]],{y,z,material:c.cowl,sides:48})
  turned(kit,[[x+.12,r*1.04],[x+deep,r*1.1],[x+deep,.02]],{y,z,material:kit.materials.black,sides:36})
  for(let row=0;row<rows;row++)for(let i=0;i<cylinders;i++){
    const q=(i+row*.5)/cylinders*TAU,px=x+.17+row*.2,thick=Math.min(.105,big*Math.PI/cylinders*.36)
    rod([px,...off(q,r*.34)],[px,...off(q,big*.98)],thick*.72,c.fins,10)
    if(kit.mounted)continue
    for(let k=0;k<9;k++){const from=lerp(r*.5,big*.94,k/8);rod([px,...off(q,from)],[px,...off(q,from+.007)],thick*(k>5?1.12:1),k>5?c.crank:c.fins,14)}
    // Rods to the valves and the lead to the plug
    for(const s of [-1,1]){rod([px-.1,...off(q+s*.05,r*.42)],[px-.075,...off(q+s*thick*.85/big,big*.93)],.011,c.metal,6);box(kit,px-.03,...off(q+s*thick*.7/big,big*.97),[.12,.05,.05],c.crank,0,q)}
    rod([px-.13,...off(q,r*.52)],[px-.05,...off(q,big*.8)],.006,c.brass,5)
  }
  turned(kit,[[x+.3,r*.44],[x+.12,r*.44],[x+.05,r*.38],[x+.02,r*.3],[x-nose*.35,r*.2],[x-nose*.62,.075],[x-shaft-nose*.4,.06]],{y,z,material:c.crank,sides:32})
  if(kit.mounted)return
  kit.add(new T.TorusGeometry(r*.5,.016,8,40).rotateY(Math.PI/2).translate(...kit.at(x+.045,y,z)),c.brass)
  for(let i=0;i<cylinders;i++){const q=i/cylinders*TAU;rod([x+.03,...off(q,r*.35)],[x+.015,...off(q,r*.35)],.017,c.metal,6)}
}
/** A propeller with the barrels in which its blades turn. shape: breadth of a blade at the root, in the middle and near the tip, in parts of r. spinner null leaves the hub bare. */
export function airscrew(kit,{x,y=0,z=0,r,blades=3,shape=[.055,.135,.105],spinner=[.19,.38],paint='#1d1f20',tip='#d9a81f',tipLong=.055,spin=1,back}){
  const c=palette(kit),wheel=new T.Group(),piece=(g,m)=>{const mesh=new T.Mesh(kit.own(stamped(g)),m);mesh.castShadow=mesh.receiveShadow=true;wheel.add(mesh)},skins=[kit.plain(paint,{roughness:.5}),kit.plain(tip)]
  const half=u=>r*.5*(u<.45?lerp(shape[0],shape[1],Math.sin(u/.45*Math.PI/2)):lerp(shape[1],shape[2],(u-.45)/.45))*Math.sqrt(Math.max(.03,1-Math.max(0,(u-.86)/.14)**2.4))
  function part(from,to,material){
    const rows=kit.mounted?5:10,n=kit.mounted?6:14,pos=[],index=[]
    for(let k=0;k<=rows;k++){
      const u=lerp(from,to,k/rows),w=half(u),t=Math.max(.006,lerp(u<.18?.05:.032,.007,u)),a=1.02-u*.68
      for(let i=0;i<n;i++){const q=i/n*TAU,p=Math.cos(q)*w,o=Math.sin(q)*t*(Math.sin(q)>0?1:.45);pos.push(p*Math.sin(a)+o*Math.cos(a),u*r,p*Math.cos(a)-o*Math.sin(a))}
      if(k)for(let i=0;i<n;i++){const j=(i+1)%n,b=(k-1)*n;index.push(b+i,b+n+i,b+n+j,b+i,b+n+j,b+j)}
    }
    const end=rows*n;for(let i=1;i<n-1;i++)index.push(end,end+i+1,end+i)
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return [g,material]
  }
  const hub=spinner?spinner[0]:.13
  for(const m of skins)m.side=T.DoubleSide
  for(let i=0;i<blades;i++){
    const turn=i/blades*TAU+.35
    for(const [g,m] of [part(hub*.8/r,1-tipLong,skins[0]),part(1-tipLong,1,skins[1])])piece(g.rotateX(turn),m)
    piece(new T.CylinderGeometry(r*.034,r*.042,.22,16).translate(0,hub+.02,0).rotateX(turn),c.metal)
  }
  if(spinner){
    const [a,l]=spinner
    piece(new T.LatheGeometry(Array.from({length:15},(_,i)=>{const u=i/14;return new T.Vector2(Math.max(.0005,a*Math.sqrt(1-(u)**2)**(spinner[2]||1)),u*l)}),32).rotateZ(-Math.PI/2),kit.materials.spinner)
    piece(new T.CylinderGeometry(a,a*.94,back??.09,32).rotateZ(-Math.PI/2).translate(-(back??.09)/2,0,0),kit.materials.spinner)
  }else{
    piece(new T.SphereGeometry(.135,20,14),c.metal);piece(new T.CylinderGeometry(.062,.075,.34,18).rotateZ(-Math.PI/2).translate(.17,0,0),c.metal);piece(new T.SphereGeometry(.062,14,10).translate(.34,0,0),c.metal)
    piece(new T.CylinderGeometry(.09,.1,.05,18).rotateZ(-Math.PI/2).translate(.13,0,0),c.metal)
  }
  piece(new T.CylinderGeometry(.07,.08,.3,16).rotateZ(-Math.PI/2).translate(-.2,0,0),c.metal)
  wheel.position.set(...kit.at(x,y,z));wheel.userData.spin=spin;kit.group.add(wheel);kit.props.push(wheel)
}
/** Flaps around the end of a cowling that let the air out. from and to in parts of a turn, 0 on top. */
export function gills(kit,{x,y=0,z=0,r:[w,h],long=.2,open=.06,n=20,skip=[],material}){
  const c=palette(kit)
  for(let i=0;i<n;i++){
    const u=(i+.5)/n
    if(skip.some(([a,b])=>u>a&&u<b))continue
    const p=(k,px,o)=>{const q=k*TAU;return [px,y+Math.cos(q)*(h+o),z+Math.sin(q)*(w+o)]}
    sheet(kit,[p((i+.06)/n,x,.012),p((i+.94)/n,x,.012),p((i+.94)/n,x+long,open),p((i+.06)/n,x+long,open)],.012,material||c.cowl)
  }
}
/**
 * A glazed canopy that is open below. s: rows of [x, half width, height of the glass, height of the sill]; bars: places of the frames along
 * its outline, 0 to starboard, .5 on top, 1 to port. open: ranges of x without glass, for a gunner.
 */
export function canopy(kit,{s,square=2.4,bars=[.2,.38,.62,.8],hoops,open=[],frame=.012,material}){
  const {rod}=kit,paint=material||kit.materials.frame,n=kit.mounted?8:24
  const edge=([x,w,h,y],u)=>{const q=u*Math.PI,m=Math.sin(q),c=Math.cos(q),e=2/square;return [x,y+h*Math.abs(m)**e,w*Math.sign(c)*Math.abs(c)**e]}
  for(let k=0;k<s.length-1;k++){
    if(open.some(([a,b])=>s[k][0]>=a-.001&&s[k+1][0]<=b+.001))continue
    const g=new T.BufferGeometry(),pos=[],index=[]
    for(const row of [s[k],s[k+1]])for(let i=0;i<=n;i++)pos.push(...kit.at(...edge(row,i/n)))
    for(let i=0;i<n;i++)index.push(i,i+1,n+2+i,i,n+2+i,n+1+i)
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
    kit.add(g,kit.materials.glass)
    for(const u of bars)rod(edge(s[k],u),edge(s[k+1],u),frame,paint,6)
  }
  s.forEach((row,k)=>{if(hoops&&!hoops.includes(k))return;for(let i=0;i<n;i++)rod(edge(row,i/n),edge(row,(i+1)/n),frame*1.25,paint,6)})
  // The rails on which it slides
  for(const u of [0,1])for(let k=0;k<s.length-1;k++)rod(edge(s[k],u),edge(s[k+1],u),frame*1.5,paint,6)
}
/** Walls and floor of an open cockpit: x from and to, half width, height of the rim (or of its front and back) and of the floor. */
export function tub(kit,[a,b,w,rims,floor],paint='zinc'){
  if(kit.mounted)return
  const m=colour(kit,paint),[rim,back]=[rims].flat().length>1?rims:[rims,rims]
  for(const s of [1,-1])sheet(kit,[[a,rim,s*w],[b,back,s*w],[b,floor,s*w*.9],[a,floor,s*w*.9]],.02,m)
  for(const [x,top] of [[a,rim],[b,back]])sheet(kit,[[x,top,w],[x,top,-w],[x,floor,-w*.9],[x,floor,w*.9]],.02,m)
  sheet(kit,[[a,floor,w*.9],[b,floor,w*.9],[b,floor,-w*.9],[a,floor,-w*.9]],.02,m)
}
/** One of the crew from the seat up. way 1 looks forward, -1 aft. y is the height of the seat. */
export function airman(kit,{x,y,way=1,vest=true,cap='leather',seat=true}){
  if(kit.mounted)return
  const c=palette(kit),{rod}=kit,f=way
  if(seat){box(kit,x+f*.17,y+.32,0,[.04,.72,.42],c.crank,f*.12);box(kit,x-f*.02,y,0,[.4,.05,.42],c.crank)}
  ball(kit,x+f*.04,y+.3,0,[.15,.29,.2],vest?c.vest:c.suit);ball(kit,x+f*.05,y+.5,0,[.12,.1,.23],c.suit)
  for(const s of [1,-1]){rod([x+f*.04,y+.51,s*.21],[x-f*.1,y+.27,s*.27],.058,c.suit,10);rod([x-f*.1,y+.27,s*.27],[x-f*.34,y+.24,s*.12],.048,c.suit,10);ball(kit,x-f*.36,y+.24,s*.11,[.05,.045,.04],c.leather);rod([x-f*.06,y+.58,s*.1],[x-f*.12,y+.2,s*.09],.018,c.strap,6)
    rod([x-f*.05,y+.08,s*.1],[x-f*.46,y+.12,s*.12],.075,c.suit,10)}
  rod([x+f*.02,y+.52,0],[x,y+.68,0],.052,c.face,10)
  ball(kit,x-f*.01,y+.75,0,[.092,.118,.08],c.face);ball(kit,x+f*.016,y+.775,0,[.1,.118,.09],c[cap]||kit.plain(cap))
  for(const s of [1,-1]){ball(kit,x+f*.01,y+.74,s*.088,[.034,.04,.016],c.tyre);ball(kit,x-f*.088,y+.785,s*.034,[.016,.026,.031],kit.materials.dark)}
}
/** Instrument panel with dials, stick and a sight on top. */
export function board(kit,{x,y,w=.36,h=.34,stick=true}){
  if(kit.mounted)return
  const c=palette(kit),{rod}=kit
  box(kit,x,y,0,[.03,h,w*2],kit.materials.black)
  for(let i=0;i<8;i++){const u=(i%4-1.5)*w*.44,v=(i>3?-.22:.2)*h;rod([x+.014,y+v,u],[x+.026,y+v,u],.042,c.metal,14);rod([x+.02,y+v,u],[x+.028,y+v,u],.036,kit.materials.dark,14)}
  if(stick)rod([x+.36,y-h*1.6,0],[x+.3,y-h*.45,0],.014,kit.materials.black,8)
}
/** Guns on a ring in the rear cockpit. way: elevation in radians above straight aft. */
export function flexible(kit,{x,y,guns=2,rise=.35,long=1,gap=.09,cal=.0076,ring=.3}){
  const c=palette(kit),{rod}=kit,d=[Math.cos(rise),Math.sin(rise)],p=(k,s,up=0)=>[x+d[0]*k-d[1]*up,y+d[1]*k+d[0]*up,s]
  if(ring)kit.add(new T.TorusGeometry(ring,.018,8,36).rotateX(Math.PI/2).translate(...kit.at(x-.1,y-.12,0)),kit.materials.black)
  rod([x-.05,y-.3,0],[x,y-.03,0],.026,kit.materials.black,8)
  for(let i=0;i<guns;i++){
    const s=guns>1?(i?1:-1)*gap:0
    rod(p(-.34,s),p(.18,s),.036,kit.materials.black,8);rod(p(.18,s),p(long*.78,s),.021,kit.materials.steel,10)
    for(let k=0;k<5;k++)rod(p(.24+k*long*.1,s),p(.275+k*long*.1,s),.025,kit.materials.black,10)
    rod(p(long*.7,s),p(long,s),.011,kit.materials.dark,8)
    rod(p(-.34,s,-.02),p(-.46,s,-.05),.013,c.leather,6)
    box(kit,...p(-.06,s+(i||guns===1?1:-1)*.1,-.02),[.2,.15,.1],c.bomb)
    kit.muzzles.push({at:kit.at(...p(long,s)),way:[-d[0],d[1],0],cal,kind:'mg'})
  }
  rod(p(.14,0,.03),p(.14,0,.13),.006,c.metal,5);kit.add(new T.TorusGeometry(.042,.004,6,24).rotateY(Math.PI/2).translate(...kit.at(...p(-.1,0,.12))),c.metal)
}
/** Fixed guns that fire forward, on both sides when z is not 0. */
export function fixed(kit,{x,y,z=0,long=.35,r=.018,cal=.0127,jacket=true}){
  for(const s of z?[1,-1]:[1]){
    kit.rod([x,y,s*z],[x-long,y,s*z],r,kit.materials.dark,12)
    if(jacket)kit.rod([x,y,s*z],[x-long*.55,y,s*z],r*1.55,kit.materials.steel,12)
    kit.muzzles.push({at:kit.at(x-long,y,s*z),way:[1,0,0],cal,kind:'burst'})
  }
}
/** The same tools for parts that lie dz to starboard and dy higher, such as a crew side by side or the engines on a wing. */
export function beside(kit,dz,dy=0){
  palette(kit)
  const move=([x,y,z])=>[x,y+dy,z+dz]
  return {...kit,at:(x,y,z)=>kit.at(x,y+dy,z+dz),rod:(a,b,...rest)=>kit.rod(move(a),move(b),...rest),solid:(points,index)=>kit.solid(points.map(move),index),
    skin:(points,index,...rest)=>kit.skin(points.map(move),index,...rest)}
}
/**
 * A glazed gun turret that turns on a ring. y is the height of the ring, r its radius, high the height of the glass above it and deep the glass below it.
 * face: 0 looks forward, Math.PI aft, Math.PI/2 to starboard; rise lifts the guns. gap: half the distance between the guns, a second pair stands above.
 */
export function gunTurret(kit,{x,y,r,high=r,deep=0,face=0,rise=.12,guns=2,gap=r*.4,long=.75,cal=.0077,ribs=10,gunner=true,square=1,seat=-.62,paint}){
  palette(kit)
  const {rod}=kit,frame=paint?kit.plain(paint):kit.materials.frame,row=[]
  if(deep)row.push([r*.93,-deep],[r,-deep*.55]);row.push([r,0])
  for(let i=1;i<=9;i++){const q=i/9*Math.PI/2;row.push([Math.max(.001,r*Math.cos(q)**(1/square)),high*Math.sin(q)**(1/square)])}
  kit.add(new T.LatheGeometry(row.map(([a,b])=>new T.Vector2(a,b)),40).translate(...kit.at(x,y,0)),kit.materials.glass)
  const p=(q,k)=>[x-Math.cos(q)*row[k][0],y+row[k][1],Math.sin(q)*row[k][0]]
  for(let i=0;i<ribs;i++){const q=face+(i+.5)/ribs*TAU;for(let k=1;k<row.length-1;k++)rod(p(q,k-1),p(q,k),.012,frame,6)}
  for(const [k,t] of [[deep?2:0,.028],[deep?5:3,.012],[row.length-3,.012]])kit.add(new T.TorusGeometry(row[k][0],t,8,44).rotateX(Math.PI/2).translate(...kit.at(x,y+row[k][1],0)),frame)
  const f=[-Math.cos(face)*Math.cos(rise),Math.sin(rise),Math.sin(face)*Math.cos(rise)],side=[Math.sin(face),0,Math.cos(face)],g=(k,s,u)=>[x+f[0]*k+side[0]*s,y+high*.28+f[1]*k+u,f[2]*k+side[2]*s]
  for(let i=0;i<guns;i++){
    const s=guns===1?0:(i%2?1:-1)*gap,u=guns>2?(i<2?-.07:.07):0
    rod(g(r*.1,s,u),g(r*.95,s,u),.04,kit.materials.black,10);rod(g(r*.95,s,u),g(r+long,s,u),cal>.01?.024:.017,kit.materials.steel,10)
    for(let k=0;k<5;k++)rod(g(r*1.02+k*long*.11,s,u),g(r*1.02+k*long*.11+.03,s,u),cal>.01?.034:.026,kit.materials.black,10)
    rod(g(r*.72,s,u),g(r*1.04,s,u),.055,frame,10)
    const [ax,ay,az]=g(r+long,s,u);kit.muzzles.push({at:kit.at(ax,ay,az),way:[-f[0],f[1],f[2]],cal,kind:'mg'})
  }
  if(gunner&&Math.abs(Math.sin(face))<.5)airman(kit,{x:x+Math.cos(face)*r*.25,y:y+seat,way:Math.cos(face)>0?1:-1,seat:false,vest:false})
}
/** Exhaust stubs along an engine in line, on both sides of its cowling. z is half its width there, step the distance between two. */
export function exhausts(kit,{x,y,z,n=6,step=.2,long=.16,r=.036,drop=.02,out=.07,flat=1.5,fall=0}){
  const c=palette(kit),pipe=kit.pipe??=kit.plain('#4a3d34',{metalness:.5,roughness:.6})
  for(const s of [1,-1])for(let i=0;i<n;i++){
    const from=[x+i*step,y+i*fall,s*(z-.03)],to=[from[0]+long,from[1]-drop,s*(z+out)]
    for(const [k,m] of [[0,pipe],[.94,kit.materials.dark]]){
      const a=from.map((v,j)=>lerp(v,to[j],k)),b=to.map((v,j)=>k?v+(to[j]-from[j])*.012:v),g=new T.CylinderGeometry(r*(k?.8:1),r*(k?.8:.9),Math.hypot(...b.map((v,j)=>v-a[j])),12)
      g.scale(flat,1,1);const way=new T.Vector3(a[0]-b[0],b[1]-a[1],b[2]-a[2]).normalize()
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way)).translate(...kit.at(...a.map((v,j)=>(v+b[j])/2)));kit.add(g,m)
    }
  }
}
/** A wheel. axle z rolls along the flight, axle y lies flat in its well. */
export function wheel(kit,x,y,z,r,wide=.18,axle='z',fork=0){
  if(kit.lowering&&z)return
  const c=palette(kit),turn=g=>axle==='y'?g.rotateX(Math.PI/2):g
  kit.add(turn(new T.TorusGeometry(r-wide/2,wide/2,kit.mounted?6:14,kit.mounted?14:36)).translate(...kit.at(x,y,z)),c.tyre)
  for(const [k,m] of [[r-wide*.42,c.metal],[r*.22,c.crank]])kit.add(turn(new T.CylinderGeometry(k,k,wide*(m===c.metal?.62:.9),24).rotateX(Math.PI/2)).translate(...kit.at(x,y,z)),m)
  if(fork)for(const s of [1,-1])kit.rod([x,y,z+s*wide*.75],[x-fork*.3,y+fork,z+s*wide*.55],.016,c.metal,8)
}
/** The round well of a wheel that lies flat under the wing, with the wheel in it and its leg. y is the skin of the wing there. */
export function well(kit,{x,y,z,r,leg}){
  for(const s of [1,-1]){
    kit.add(new T.CylinderGeometry(r*1.12,r*1.12,.02,36).translate(...kit.at(x,y+.004,s*z)),kit.materials.black);wheel(kit,x,y+.03,s*z,r,.17,'y')
    if(leg)strut(kit,[x+leg[0]*.12,y,s*(z+r*.9)],[x+leg[0],y+leg[1],s*leg[2]],.11,.03,palette(kit).under)
  }
}
/** A bomb with fins and its lugs. */
export function bomb(kit,{x,y,z=0,l=1.6,r=.2,bands=true}){
  const c=palette(kit),t=x+l
  turned(kit,[[x,.01],[x+.03,r*.28],[x+.08,r*.5],[x+l*.12,r*.84],[x+l*.22,r],[x+l*.55,r],[x+l*.7,r*.82],[x+l*.86,r*.36],[t,r*.2]],{y,z,material:c.bomb,sides:28})
  if(bands)turned(kit,[[x+l*.24,r+.002],[x+l*.27,r+.002]],{y,z,material:c.yellow,sides:28})
  turned(kit,[[x-.06,.025],[x+.02,.04]],{y,z,material:c.brass,sides:12})
  const w=r*.98,a=x+l*.8
  for(const k of [0,1,2,3]){const q=k*Math.PI/2+Math.PI/4,d=(m)=>[y+Math.cos(q)*m,z+Math.sin(q)*m];sheet(kit,[[a,...d(r*.4)],[t-.16,...d(w*1.38)],[t,...d(w*1.38)],[t,...d(r*.1)]],.01,c.bomb)
    const e=q+Math.PI/2,f=m=>[y+Math.cos(e)*m,z+Math.sin(e)*m];sheet(kit,[[t-.16,...d(w*1.38)],[t,...d(w*1.38)],[t,...f(w*1.38)],[t-.16,...f(w*1.38)]],.01,c.bomb)}
  for(const k of [.35,.52])kit.rod([x+l*k,y+r,z],[x+l*k,y+r+.05,z],.016,c.metal,8)
}
/** A torpedo with its screws and rudders. */
export function torpedo(kit,{x,y,z=0,l,r,wood=false,nose}){
  const c=palette(kit),t=x+l
  turned(kit,[[x,.01],[x+.02,r*.42],[x+.08,r*.72],[x+.2,r*.95],[x+.34,r],[x+l*.2,r]],{y,z,material:nose?kit.plain(nose):c.torpedo,sides:32})
  turned(kit,[[x+l*.2,r],[x+l*.76,r],[x+l*.86,r*.8],[x+l*.94,r*.42],[t,r*.2]],{y,z,material:c.torpedo,sides:32})
  for(const k of [.2,.34,.6,.76])turned(kit,[[x+l*k,r+.004],[x+l*k+.02,r+.004]],{y,z,material:c.crank,sides:32})
  for(const k of [0,1,2,3]){const q=k*Math.PI/2,d=m=>[y+Math.cos(q)*m,z+Math.sin(q)*m];sheet(kit,[[t-.42,...d(r*.6)],[t-.2,...d(r*1.02)],[t-.05,...d(r*1.02)],[t-.05,...d(r*.2)]],.014,wood?c.leather:c.torpedo)}
  for(const [px,w] of [[t+.02,1],[t+.12,-1]]){for(let k=0;k<4;k++){const q=k*Math.PI/2+w*.4,d=(m,o)=>[y+Math.cos(q)*m-Math.sin(q)*o,z+Math.sin(q)*m+Math.cos(q)*o];sheet(kit,[[px-.03*w,...d(.03,-.05)],[px-.03*w,...d(r*.85,-.05)],[px+.03*w,...d(r*.85,.06)],[px+.03*w,...d(.03,.05)]],.008,c.brass)}}
  if(wood)for(const s of [1,-1]){const m=c.leather;box(kit,t-.18,y,z+s*r*1.25,[.5,.02,r*.7],m);for(const e of [1,-1])box(kit,t-.18,y+e*r*.55,z+s*r*1.1,[.5,r*.9,.02],m)}
}
/** A float with a keel and a step. s: rows of [x, half width, height of the deck, height of the chine, height of the keel]. over: another paint for all above the chine. */
export function float(kit,{s,z=0,material,over,both=true}){
  const m=material||palette(kit).under,rows=[]
  s.forEach((a,i)=>{const b=s[i+1];if(kit.mounted||!b||b[0]-a[0]<.05)return rows.push(a);for(let k=0;k<6;k++)rows.push(a.map((v,j)=>{const q=k/6,p=s[i-1]||a,n=s[i+2]||b;if(!j)return lerp(v,b[0],q);const w=b[0]-a[0],m0=i&&a[0]-p[0]>.05?(b[j]-p[j])/(b[0]-p[0])*w:b[j]-v,m1=s[i+2]&&n[0]-b[0]>.05?(n[j]-v)/(n[0]-a[0])*w:b[j]-v;return (2*q**3-3*q*q+1)*v+(q**3-2*q*q+q)*m0+(-2*q**3+3*q*q)*b[j]+(q**3-q*q)*m1}))})
  const shape=([x,w,top,chine,keel])=>[[0,top],[.45,top-(top-chine)*.06],[.8,top-(top-chine)*.3],[.97,top-(top-chine)*.65],[1,chine],[.55,lerp(chine,keel,.55)],[0,keel],[-.55,lerp(chine,keel,.55)],[-1,chine],[-.97,top-(top-chine)*.65],[-.8,top-(top-chine)*.3],[-.45,top-(top-chine)*.06]].map(([u,y])=>[x,y,u*w])
  const n=12,points=rows.flatMap(shape),index=[]
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,a=r*n;index.push(a+i,a+j,a+n+j,a+i,a+n+j,a+n+i)}
  const e=(rows.length-1)*n;for(let i=1;i<n-1;i++)index.push(0,i+1,i,e,e+i,e+i+1)
  for(const side of z&&both?[1,-1]:[1]){
    const g=kit.solid(points.map(([x,y,u])=>[x,y,u+side*z]),index)
    const all=crease(g)
    if(!over){kit.add(all,m);continue}
    const parts=[[],[]],strips=(rows.length-1)*n*2
    for(let t=0;t<all.attributes.position.count/3;t++){const i=(t>>1)%n;parts[t<strips&&(i<4||i>7)?1:0].push(t*3,t*3+1,t*3+2)}
    parts.forEach((list,k)=>{const part=all.clone();part.setIndex(list);kit.add(part.toNonIndexed(),k?over:m);part.dispose()})
    all.dispose()
  }
}
/** Shades edges that turn by more than about 35 degrees as edges, all others round. */
export function crease(g,limit=.82){
  const flat=g.index?g.toNonIndexed():g,p=flat.attributes.position,faces=[],at=new Map(),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
  for(let i=0;i<p.count;i+=3){
    v.forEach((q,k)=>q.fromBufferAttribute(p,i+k))
    const f=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));faces.push([f,f.clone().normalize()])
    v.forEach(q=>{const key=q.toArray().map(n=>Math.round(n*2000)).join();at.has(key)||at.set(key,[]);at.get(key).push(faces.length-1)})
  }
  const nor=[]
  for(let i=0;i<p.count;i++){const q=new T.Vector3().fromBufferAttribute(p,i),mine=faces[i/3|0][1],sum=new T.Vector3();for(const f of at.get(q.toArray().map(n=>Math.round(n*2000)).join()))if(faces[f][1].dot(mine)>limit)sum.add(faces[f][0]);nor.push(...sum.normalize().toArray())}
  flat.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  return flat
}
/** A plate with round holes, such as a dive brake. corners: hinge inside, hinge outside, edge outside, edge inside. */
export function pierced(kit,corners,{rows=3,n=16,r=.04,material,margin=.12}){
  const [a,b,c,d]=corners.map(p=>new T.Vector3(...p)),u=b.clone().sub(a),long=u.length();u.normalize()
  const w=d.clone().sub(a),v=w.clone().addScaledVector(u,-w.dot(u)),high=v.length();v.normalize()
  const flat=p=>{const q=p.clone().sub(a);return new T.Vector2(q.dot(u),q.dot(v))},shape=new T.Shape([a,b,c,d].map(flat)),[,,e,f]=[a,b,c,d].map(flat)
  if(!kit.mounted)for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=(j+.5+margin)/(rows+margin*2),left=f.x*k,right=lerp(long,e.x,k),hole=new T.Path();hole.absarc(lerp(left,right,(i+.5)/n),lerp(0,(e.y+f.y)/2,k),r,0,TAU,true);shape.holes.push(hole)}
  const g=new T.ShapeGeometry(shape,5),p=g.attributes.position
  for(let i=0;i<p.count;i++){const q=a.clone().addScaledVector(u,p.getX(i)).addScaledVector(v,p.getY(i));p.setXYZ(i,...kit.at(...q.toArray()))}
  g.computeVertexNormals();material.side=T.DoubleSide
  return kit.add(g,material)
}
/** Lamps at the tips of the wings, red to port and green to starboard, and a white one at the tail. */
export function lamps(kit,[x,y,z],tail){
  const c=palette(kit)
  ball(kit,x,y,z,[.05,.02,.016],c.lampGreen);ball(kit,x,y,-z,[.05,.02,.016],c.lampRed)
  if(tail)ball(kit,...tail,[.05,.03,.03],c.lamp)
}
/** The wire of the radio from mast to fin, and others. */
export function wires(kit,...pairs){for(const [a,b] of pairs)kit.rod(a,b,.0045,kit.materials.dark,4)}
/** Joins all parts that do not turn into one mesh for each paint, so that the graphics card has little to do. */
export function joined({group,...rest},trash){
  // Paints without a picture that shine alike share one mesh and carry their colour in its points, so that a model takes few drawing calls.
  const key=m=>m.map||m.bumpMap||m.transparent||m.flatShading||m.vertexColors?m.uuid:[m.type,m.side,Math.round(m.metalness*5),Math.round(m.roughness*4)].join()
  function join(parent){
    const sets=new Map()
    for(const m of [...parent.children])if(m.isMesh){const k=key(m.material);if(!sets.has(k))sets.set(k,[]);sets.get(k).push(m)}else if(m.isGroup)join(m)
    for(const list of sets.values())if(list.length>1){
      const {material}=list[0],mixed=list.some(m=>m.material!==material),all=list.map(m=>m.geometry),sum=of=>all.reduce((n,q)=>n+of(q),0),points=q=>q.attributes.position.count,corners=q=>q.index?.count??points(q)
      const total=sum(points),pos=new Float32Array(total*3),nor=new Float32Array(total*3),tint=mixed&&new Float32Array(total*3),index=new Uint32Array(sum(corners)),g=new T.BufferGeometry()
      let count=0,to=0
      for(const {geometry:q,material:{color}} of list){
        const many=points(q)
        pos.set(q.attributes.position.array,count*3);nor.set(q.attributes.normal.array,count*3)
        if(tint)for(let i=count*3;i<(count+many)*3;i+=3)color.toArray(tint,i)
        for(let i=0,n=corners(q);i<n;i++)index[to++]=count+(q.index?q.index.array[i]:i)
        count+=many
      }
      g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setIndex(new T.BufferAttribute(index,1));g.userData.marks=joinedMarks(all)
      let paint=material
      if(tint){g.setAttribute('color',new T.BufferAttribute(tint,3));paint=material.clone();paint.color.set('#ffffff');paint.vertexColors=true;trash.push(paint)}
      const mesh=new T.Mesh(g,paint);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow
      for(const m of list){parent.remove(m);m.geometry.dispose()}
      parent.add(mesh);trash.push(g)
    }
  }
  join(group)
  return {group,...rest}
}
/**
 * Lines on the paint of a form: plan [x, z] for both wings above and below, profile [x, y] for both sides. cuts are the gaps before
 * rudders and flaps, ribs show the cloth on them, rivets follow the lines. walk is the rough black strip beside the cockpit.
 */
export function lining({top,below,left,right,X,Y,Z,scale,wide,line,random,form}){
  const {plan={},profile={}}=form,fine=Math.max(1,scale*.008)
  const both=(points,draw)=>{for(const s of [1,-1])draw(points.map(([x,z])=>[X(x),Z(s*z)]))}
  const dots=(c,[a,b])=>{const n=Math.hypot(b[0]-a[0],b[1]-a[1])/(scale*.055);c.fillStyle='rgba(0,0,0,.17)';for(let i=1;i<n;i++)c.fillRect(a[0]+(b[0]-a[0])*i/n-fine*.7,a[1]+(b[1]-a[1])*i/n-fine*.7,fine*1.5,fine*1.5)}
  const draw=(c,list,style,width,put,rivets)=>{for(const p of list||[])put(p,q=>{c.strokeStyle=style;c.lineWidth=width;line(c,...q);c.strokeStyle='rgba(255,255,255,.09)';line(c,...q.map(([x,y])=>[x+width,y+width]));if(rivets)for(let i=0;i<q.length-1;i++)for(const o of [-1,1]){const [a,b]=[q[i],q[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[1]-a[1])/l*scale*.028*o,dy=-(b[0]-a[0])/l*scale*.028*o;dots(c,[[a[0]+dx,a[1]+dy],[b[0]+dx,b[1]+dy]])}})}
  const side=(points,f)=>f(points.map(([x,y])=>[X(x),Y(y)]))
  const stripes=(c,list,put)=>{for(const [[a,b,z0],[d,e,z1],n] of list||[])for(let i=0;i<=n;i++){const k=i/n,z=lerp(z0,z1,k),p=[[lerp(a,d,k),z],[lerp(b,e,k),z]];put(p,q=>{c.strokeStyle='rgba(0,0,0,.13)';c.lineWidth=scale*.02;line(c,...q);c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=scale*.012;line(c,...q.map(([x,y])=>[x+scale*.004,y+scale*.012]))})}}
  for(const c of [top,below]){
    if(c===top&&plan.walk)both(plan.walk,q=>{c.fillStyle='rgba(20,22,24,.72)';c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()})
    stripes(c,plan.ribs,both);draw(c,plan.lines,'rgba(0,0,0,.3)',fine,both,true);draw(c,plan.cuts,'rgba(0,0,0,.62)',fine*2.1,both)
  }
  for(const c of [left,right]){stripes(c,profile.ribs,side);draw(c,profile.lines,'rgba(0,0,0,.3)',fine,side,true);draw(c,profile.cuts,'rgba(0,0,0,.62)',fine*2.1,side)}
  // Soot and oil that the air draws aft: [x, y or z, length, breadth]
  const smear=(c,x,y,l,w,dark)=>{for(let i=0;i<26;i++){const o=(random()-.5)*w,from=x+random()*l*.15,to=from+l*(.4+random()*.6),g=c.createLinearGradient(X(from),0,X(to),0);g.addColorStop(0,`rgba(20,17,14,${dark})`);g.addColorStop(1,'rgba(20,17,14,0)');c.fillStyle=g;c.fillRect(X(from),y+o*scale,(to-from)*scale,scale*(.01+random()*.045))}}
  for(const [x,y,l,w,dark=.12] of form.soot||[])for(const c of [left,right])smear(c,x,Y(y),l,w,dark)
  for(const [x,z,l,w,dark=.12] of form.sootBelow||[])for(const s of [1,-1])smear(below,x,Z(s*z),l,w,dark)
  // Worn paint where feet and hands go, and fading
  for(const c of [top,left,right])for(let i=0;i<form.L*28;i++){c.fillStyle=random()<.6?'rgba(205,210,208,.10)':'rgba(0,0,0,.05)';c.fillRect(random()*wide,random()*c.canvas.height,scale*(.02+random()*.1),scale*(.006+random()*.02))}
  form.paint.more?.({top,below,left,right,X,Y,Z,scale,random,line})
}
