import * as T from 'three'
import {named,stamped} from './partMarks.js'
// The parts that a tap on a model can name
inline=named('engine',inline);star=named('engine',star);wheel=named('gear',wheel);airscrew=named('airscrew',airscrew);pit=named('cockpit',pit)
windscreen=named('cockpit',windscreen);person=named('crew',person);stay=named('wires',stay);door=named('door',door);lamps=named('headlamp',lamps)
radiator=named('radiator',radiator)

// Parts that the early aircraft share: engines, wheels, cockpits, people and fittings. Every function takes the tools (`k`) of src/earlyPlaneModel.js.
// x counts from the nose to the tail, y up, z to starboard, all in metres. All parts of one material become one mesh, so detail costs few drawing steps.
const TAU=2*Math.PI,lerp=(a,b,u)=>a+(b-a)*u
export const sides=(z,run)=>{for(const s of z?[1,-1]:[1])run(s)}

/** A turned part along the flight: rows of [x, radius] from [x, y, z]. */
export function lathe(k,[x,y,z],rows,name,around=20){k.add(new T.LatheGeometry(rows.map(([a,r])=>new T.Vector2(Math.max(.0005,r),-a)),around).rotateZ(-Math.PI/2).translate(...k.at([x,y,z]).toArray()),name)}
export function pipe(k,points,r,name,bend=5,around=8){k.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>k.at(p))),Math.max(2,(points.length-1)*bend),r,around),name)}
export const block=(k,p,[l,h,w],name,turn=0,roll=0)=>k.add(new T.BoxGeometry(l,h,w).rotateX(roll).rotateZ(turn).translate(...k.at(p).toArray()),name)
export const hoop=(k,p,r,thick,name,axis='x',around=28)=>{const g=new T.TorusGeometry(r,thick,6,around);if(axis==='x')g.rotateY(Math.PI/2);if(axis==='y')g.rotateX(Math.PI/2);k.add(g.translate(...k.at(p).toArray()),name)}
/** A flat plate through the corners given. */
export function plate(k,corners,thick,name){
  const [a,b,c]=corners.map(p=>new T.Vector3(...p)),n=b.clone().sub(a).cross(c.clone().sub(a)).setLength(thick/2),m=corners.length,points=[],index=[]
  // Every face has corners of its own, so that the edges stay sharp.
  const face=list=>{const first=points.length;points.push(...list);for(let i=1;i<list.length-1;i++)index.push(first,first+i,first+i+1)},p=(i,s)=>[corners[i%m][0]+n.x*s,corners[i%m][1]+n.y*s,corners[i%m][2]+n.z*s]
  face(corners.map((_,i)=>p(i,1)));face(corners.map((_,i)=>p(m-1-i,-1)))
  for(let i=0;i<m;i++)face([p(i,1),p(i,-1),p(i+1,-1),p(i+1,1)])
  k.add(k.solid(points,index,points.map(q=>[q[2],q[0]])),name)
}
/** Joins points at x along the engine, u along its cylinders and w across, turned by `roll` about its axis. */
const frame=([x,y,z],roll,d=1)=>(a,u,w=0)=>[x+d*a,y+u*Math.cos(roll)-w*Math.sin(roll),z+u*Math.sin(roll)+w*Math.cos(roll)]
/** One cylinder from a to b with cooling fins, or smooth with a water jacket. */
function pot(k,a,b,r,{fins=8,name='engine',around=12}={}){
  const from=k.at(a),way=k.at(b).sub(from),h=way.length(),rows=[[r*.8,0]]
  if(fins)for(let i=0;i<fins;i++){const u=h*(.16+.8*i/fins),d=h*.8/fins;rows.push([r*.8,u],[r,u+d*.12],[r,u+d*.42],[r*.8,u+d*.55])}
  else rows.push([r*.84,h*.12],[r,h*.18],[r,h*.86],[r*.8,h*.97])
  rows.push([r*.8,h],[.001,h])
  k.add(new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),around).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.normalize())).translate(...from.toArray()),name)
}
/** Rows of standing cylinders. rolls: the lean of each bank in radians, 0 for an engine in line, two for a V. d -1 lets it push. */
export function inline(k,{x,y,z=0,n=4,pitch=.17,r=.07,h=.32,rolls=[0],l=n*pitch+.2,base=.13,jacket='steel',cap='brass',fins=0,out='rust',pipes=true,feed='copper',d=1,shaft=.16}){
  sides(z,s=>{
    const o=[x,y,s*z]
    // Crankcase with its flange and feet, and the shaft towards the airscrew
    const f=frame(o,0,d);k.body({s:[[0,base*.55,base*.6,y],[.05,base*.92,base*.95,y],[l-.05,base*.92,base*.95,y],[l,base*.6,base*.65,y]].map(([a,...q])=>[x+d*a,...q]).sort((p,q)=>p[0]-q[0]),shift:s*z,square:3,smooth:1,around:20,skin:'alloy'})
    k.bar(f(-shaft,0),f(.02,0),.032,'steel',12);block(k,f(l/2,-.01),[l*.98,.018,base*2.2],'alloy');for(let i=0;i<n;i++)for(const e of [1,-1])k.ball(f(.1+pitch*(i+.5),.01,e*base*1.02),.012,'steel',[1,1,1],6)
    for(const roll of rolls){
      const p=frame(o,roll,d),e=rolls.length>1?Math.sign(roll):1,top=base*.8+h
      for(let i=0;i<n;i++){
        const a=.1+pitch*(i+.5);pot(k,p(a,base*.7),p(a,top),r,{fins,name:jacket,around:14})
        for(const v of [-.35,.35]){k.bar(p(a+v*pitch*.75,top-.01),p(a+v*pitch*.75,top+.045),.011,'steel',6);k.bar(p(a+v*pitch*.75,base*.6,-e*(r+.018)),p(a+v*pitch*.75,top+.045,-e*(r*.45)),.006,'steel',5)}
        k.bar(p(a,top+.035,-r*.7),p(a,top+.05,r*.7),.012,cap,6);k.bar(p(a,top-.02),p(a+.02,top+.08),.009,'white',6)
        if(out)k.bar(p(a,top-.055,e*r*.8),p(a+.02,top-.065,e*(r+.09)),r*.32,out,9)
      }
      if(out&&pipes)pipe(k,[p(.1,top-.065,e*(r+.09)),p(l*.6,top-.065,e*(r+.1)),p(l+.12,top-.1,e*(r+.11)),p(l+.42,top-.2,e*(r+.13))],r*.42,out,5,10)
      if(feed)pipe(k,[p(.1+pitch*.5,top-.09,-e*(r+.03)),p(l*.5,top-.1,-e*(r+.06)),p(.1+pitch*(n-.5),top-.09,-e*(r+.03))],r*.3,feed,5,8)
    }
    // Magneto, carburettor and oil pump
    block(k,f(l+.05,.02),[.12,.1,.09],'dark');lathe(k,f(l+.02,-base*.7),[[0,.001],[0,.04],[.08,.04],[.08,.001]],'brass',12)
  })
}
/** Cylinders in a star, open to the wind, as the Whirlwind, Wasp and Jupiter. fan: angles of the cylinders in degrees from the top. */
export function star(k,{x,y=0,z=0,r=.6,n=9,fan,d=1,fins=8,ring,deep=.36,case:body='alloy',fine=true,out=true,jacket='engine'}){
  sides(z,s=>{
    const angles=fan?fan.map(a=>a/360*TAU):Array.from({length:n},(_,i)=>i/n*TAU),o=[x+d*.26,y,s*z],thick=Math.min(r*.145,r*.55*Math.PI/angles.length)
    lathe(k,o,[[-.26,.03],[-.2,r*.13],[-.14,r*.17],[-.1,r*.27],[-.03,r*.32],[.05,r*.33],[.1,r*.3],[deep*.7,r*.28],[deep,r*.2],[deep,.001]].map(([a,q])=>[d*a,q]).sort((a,b)=>a[0]-b[0]),body,24)
    for(const q of angles){
      const p=frame(o,q,d);pot(k,p(0,r*.27),p(0,r*.86),thick,{fins,name:jacket,around:fine?14:9});k.bar(p(0,r*.85),p(0,r*.91),thick*.72,'alloy',fine?12:8)
      for(const v of [-1,1]){k.bar(p(-.03*v-.01,r*.88,v*thick*.45),p(.06*v,r*.985,v*thick*.62),thick*.3,'alloy',7);k.bar(p(-.115,r*.3,v*thick*.32),p(-.05,r*.95,v*thick*.62),.0095,'steel',6)}
      if(fine){pipe(k,[p(deep*.62,r*.26,thick*.5),p(deep*.62,r*.6,thick*.55),p(thick*.8,r*.86,thick*.5)],thick*.24,'steel',4,7);for(const v of [-1,1])pipe(k,[p(-.02,r*.36,v*thick*.3),p(-thick*1.1,r*.6,v*thick*.4),p(-thick*.65,r*.82,v*thick*.25)],.0045,'brass',4,4);k.ball(p(-thick*.7,r*.82,0),.013,'white',[1,1,1],6)
        k.ball(p(-.12,r*.24),.014,'steel',[1,1,1],6)}
      if(out)pipe(k,[p(.05,r*.84,-thick*.7),p(.12,r*.86,-thick*.9),p(.22,r*.78,-thick*.95)],thick*.34,'rust',3,fine?8:6)
    }
    if(fine)hoop(k,[o[0]-d*.09,y,s*z],r*.3,.008,'brass')
    if(ring){const at=[o[0]+d*.24,y,s*z];hoop(k,at,r*.76,r*.052,'rust','x',36)}
  })
}
/** Spoked wheel with a tyre, or covered with a disc of cloth. */
export function wheel(k,[x,y,z,r,wide=.12,disc]){
  sides(z,s=>{
    const c=s*z,thin=wide<.075,p=[x,y,c]
    k.add(new T.TorusGeometry(r-wide/2,wide/2,12,40).translate(...k.at(p).toArray()),'rubber');k.add(new T.TorusGeometry(r-wide*.98,wide*.17,8,36).scale(1,1,2).translate(...k.at(p).toArray()),disc&&typeof disc==='string'&&disc!=='dark'?disc:'steel')
    if(disc)for(const e of [1,-1]){const g=new T.LatheGeometry([[.04,wide*.62],[r*.3,wide*.5],[r-wide*.95,wide*.16]].map(q=>new T.Vector2(...q)),28).rotateX(e*Math.PI/2);k.add(g.translate(...k.at(p).toArray()),disc);k.bar([x+r*.42,y-r*.42,c+e*wide*.4],[x+r*.42,y-r*.42,c+e*wide*.47],.022,'steel',8)}
    else for(let i=0;i<28;i++){const q=i/28*TAU,e=i%2?1:-1,w=q+(i%4<2?.5:-.5);k.bar([x-Math.cos(q)*(r-wide),y-Math.sin(q)*(r-wide),c],[x-Math.cos(w)*.03,y-Math.sin(w)*.03,c+e*(thin?.055:wide*.5)],thin?.003:.0045,'steel',3)}
    k.bar([x,y,c-wide*.8],[x,y,c+wide*.8],r>.2?.032:.02,'alloy',12);k.bar([x,y,c-wide*.95],[x,y,c+wide*.95],r>.2?.018:.01,'steel',8)
  })
}
/** Wooden or metal airscrew as one mesh with colours of its own, which costs one drawing step. */
export function airscrew(k,{x,y=0,z=0,r,blades=2,wood=true,hub=.09,cone,way=1,tips=wood,wide=1}){
  const pos=[],col=[],index=[],put=(rows,n,paint)=>{const first=pos.length/3;rows.forEach((row,i)=>row.forEach((p,j)=>{pos.push(...p);col.push(...paint(i/(rows.length-1),j/n))}));for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){const a=first+(i-1)*n+j,b=first+(i-1)*n+(j+1)%n;index.push(a,b,b+n,a,b+n,a+n)}const e=first+(rows.length-1)*n;for(let j=1;j<n-1;j++)index.push(e,e+j,e+j+1,first,first+j+1,first+j)}
  const shade=(hex,f=1)=>{const c=new T.Color(hex);return [c.r*f,c.g*f,c.b*f]},dark=shade('#4b2a12'),light=shade('#8d5a2c'),brass=shade('#b8923f'),steel=shade('#aab0b4'),n=14
  for(let b=0;b<blades;b++){
    const turn=b/blades*TAU+.45,cs=Math.cos(turn),sn=Math.sin(turn),rows=[]
    for(let i=0;i<=16;i++){
      const u=i/16,m=lerp(hub*.35/r,1,u),w=r*wide*(wood?.092:.075)*(.42+.58*Math.min(1,m/.42)**1.3)*Math.sqrt(Math.max(.02,1-Math.max(0,(m-.8)/.2)**2.3)),t=lerp(wood?.045:.032,.007,Math.min(1,m*1.15)),a=1.25-m*.95
      rows.push(Array.from({length:n},(_,j)=>{const q=j/n*TAU,c=Math.cos(q)*w,o=Math.sin(q)*t*(Math.sin(q)>0?1:.35),px=c*Math.sin(a)*way+o*Math.cos(a),pz=c*Math.cos(a)*way-o*Math.sin(a);return [px,m*r*cs-pz*sn,m*r*sn+pz*cs]}))
    }
    put(rows,n,(u,v)=>wood?tips&&u>.9?brass:Math.floor((Math.cos(v*TAU)+1.02)*3.2)%2?dark:light:steel)
  }
  const drum=(rows,paint)=>put(rows.map(([a,q])=>Array.from({length:18},(_,j)=>[a,Math.cos(j/18*TAU)*q,Math.sin(j/18*TAU)*q])),18,paint)
  if(cone)drum(Array.from({length:9},(_,i)=>[-.06+(cone+.06)*i/8,hub*1.5*Math.sqrt(1-(i/8)**2*.995)]),()=>shade(wood?'#8d9296':'#b5babd'))
  else{
    drum([[-hub*.9,hub*.98],[hub*.9,hub*.98]],()=>wood?light:steel);drum([[hub*.9,hub*.9],[hub*1.06,hub*.9],[hub*1.07,hub*.4],[hub*1.5,hub*.36],[hub*1.55,.001]],()=>steel)
    for(let i=0;i<6;i++){const q=i/6*TAU;put([[1.05,.13],[1.24,.13]].map(([a,w])=>Array.from({length:6},(_,j)=>[hub*a,Math.cos(q)*hub*.68+Math.cos(j/6*TAU)*hub*w,Math.sin(q)*hub*.68+Math.sin(j/6*TAU)*hub*w])),6,()=>shade('#5b6063'))}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals()
  k.screw??=k.own(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:wood?.1:.65,side:T.DoubleSide}))
  const mesh=new T.Mesh(k.own(stamped(g)),k.screw);mesh.castShadow=true;mesh.position.copy(k.at([x,y,z]));k.group.add(mesh);k.props.push(mesh)
}
/** Opening of a cockpit in body number `of`: padded rim along the skin, walls, floor, seat, panel and controls. The hole itself is cut by the body. */
export function pit(k,{of=0,x,z=0,long,wide,deep=.62,screen=.22,panel=true,seat='wicker',wheel:steer,rim='leather'}){
  const n=36,ridge=(u,grow=1)=>{const q=u*TAU,X=x+Math.cos(q)*long/2*grow,Z=z+Math.sin(q)*wide/2*grow;return [X,k.crown(of,X,Z),Z]}
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:n},(_,i)=>k.at(ridge(i/n))),true),n*2,.026,7,true),rim)
  const wall=[],index=[],uv=[],low=Math.min(...Array.from({length:n},(_,i)=>ridge(i/n)[1]))-deep
  for(let i=0;i<=n;i++){const p=ridge(i/n,.99);wall.push(p,[p[0],low,p[2]]);uv.push([i/6,0],[i/6,.6]);if(i<n){const a=i*2;index.push(a,a+1,a+3,a,a+3,a+2)}}
  k.add(k.solid(wall,index,uv),'inside');k.add(new T.CylinderGeometry(1,1,.02,n).scale(long/2,1,wide/2).translate(...k.at([x,low,z]).toArray()),'floor')
  const front=x-long*.36,top=k.crown(of,front,z)
  if(panel){
    block(k,[front,top-.16,z],[.025,.24,wide*.72],'floor',.12)
    for(let i=0;i<5;i++){const w=(i-2)*wide*.135,h=top-.15+(i%2?.045:-.03);k.bar([front+.012,h,z+w],[front+.03,h,z+w],.034,'brass',14);k.bar([front+.02,h,z+w],[front+.033,h,z+w],.028,'white',14);k.bar([front+.034,h,z+w],[front+.035,h+.02,z+w+.008],.003,'dark',4)}
  }
  if(steer){k.bar([front+.1,low,z],[front+.26,top-.12,z],.016,'wood',8);const g=new T.TorusGeometry(.15,.014,7,26).rotateY(Math.PI/2).rotateZ(-.5);k.add(g.translate(...k.at([front+.28,top-.1,z]).toArray()),'wood');for(let i=0;i<3;i++){const q=i/3*Math.PI;k.bar([front+.28-Math.sin(q)*.07,top-.1+Math.sin(q)*.13,z+Math.cos(q)*.145],[front+.28+Math.sin(q)*.07,top-.1-Math.sin(q)*.13,z-Math.cos(q)*.145],.007,'steel',6)}}
  else k.bar([front+.32,low,z],[front+.24,top-.22,z],.014,'steel',8),k.ball([front+.24,top-.21,z],.024,'dark')
  if(seat){const b=x+long*.34;for(let i=0;i<5;i++)hoop(k,[b-.2,low+.16+i*.075,z],wide*.34,.014,seat,'y',18);for(let i=0;i<12;i++){const q=i/12*TAU;k.bar([b-.2+Math.cos(q)*wide*.34,low+.1,z+Math.sin(q)*wide*.34],[b-.2+Math.cos(q)*wide*.34,low+.47,z+Math.sin(q)*wide*.34],.009,seat,5)}}
  // A bent pane in a frame of brass, held by two stays
  if(screen){
    const g=new T.CylinderGeometry(wide*.36,wide*.46,screen,16,1,true,Math.PI/2-1.05,2.1).rotateZ(-.32),px=x-long*.5+wide*.34;k.add(g.translate(...k.at([px,top+screen*.48,z]).toArray()),'pane')
    const arc=(h,r,o)=>Array.from({length:13},(_,i)=>{const q=-1.05+2.1*i/12;return [px-Math.cos(q)*r+o,top+h,z+Math.sin(q)*r]});pipe(k,arc(screen*.95,wide*.36,screen*.16),.0065,'brass',2,5);pipe(k,arc(.01,wide*.46,-screen*.16),.009,'brass',2,5)
  }
}
/** People for scale, 1.75 m tall, at the hips [x, y, z]: hanging in the wing, lying, sitting or standing. dress: suit and cap of the pioneers, or leather with goggles. */
export function person(k,[x,y,z=0,pose='sit',dress='leather',reach=[.42,.24]]){
  const p=(a,b,c=0)=>[x+a,y+b,z+c],coat=dress==='suit'?'suit':'coat'
  const limb=(a,b,r,q,name)=>{const from=k.at(a),to=k.at(b),way=to.clone().sub(from),g=new T.CylinderGeometry(q,r,way.length(),10);k.add(g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.clone().normalize())).translate(...from.add(to).multiplyScalar(.5).toArray()),name);k.ball(b,q,name,[1,1,1],9)}
  const lie=pose==='lie',turn=(a,b,c)=>lie?p(-b,a*-.9+.12,c):p(a,b,c),lean=pose==='hang'?.14:pose==='sit'?.03:0
  // Trunk, shoulders and neck
  for(const [b,r,w,d] of [[.02,.13,.17,.125],[.16,.15,.158,.118],[.3,.15,.175,.122],[.42,.12,.19,.112]]){const a=-lean*b*2;k.ball(turn(a,b,0),1,b<.1&&dress==='suit'?'trousers':coat,lie?[r,d,w]:[d,r,w],14)}
  for(const s of [1,-1])k.ball(turn(-lean,.46,s*.165),.072,coat,[1,1,1],10)
  const head=(a,b,c=0)=>lie?p(-.68+a,.27+b,c):p(-lean-.03+a,.68+b,c),neck=lie?[p(-.5,.16),p(-.62,.25)]:[p(-lean,.5),p(-lean-.02,.62)]
  limb(...neck,.056,.052,dress==='suit'?'white':'scarf');k.ball(head(0,.03),1,'skin',[.088,.116,.078],14);k.ball(head(-.09,.01),.02,'skin',[1,1.1,.8],7);for(const s of [1,-1])k.ball(head(.01,.015,s*.078),.022,'skin',[.8,1.3,.4],7)
  if(dress==='suit'){k.ball(head(.02,.065),1,'hair',[.088,.082,.081],12);k.ball(head(-.002,.115),1,'trousers',[.118,.04,.108],14);k.ball(head(-.095,.09),1,'dark',[.05,.01,.065],10);k.ball(head(-.088,-.02),1,'hair',[.014,.012,.036],7)}
  else{k.ball(head(.012,.045),1,'leather',[.1,.115,.09],14);for(const s of [1,-1]){k.ball(head(-.082,.055,s*.034),1,'brass',[.018,.028,.031],9);k.ball(head(-.092,.055,s*.034),1,'glass',[.014,.021,.024],9)}k.ball(head(-.02,.05),1,'dark',[.086,.012,.094],10)}
  const [fx,fy]=reach
  for(const s of [1,-1]){
    const hip=turn(0,-.02,s*.09),leg=dress==='suit'?'trousers':'coat'
    if(pose==='sit'){limb(hip,p(-.42,.09,s*.11),.082,.062,leg);limb(p(-.42,.09,s*.11),p(-.6,-.33,s*.1),.058,.045,leg);k.ball(p(-.65,-.38,s*.1),1,'dark',[.12,.045,.045],10)}
    else if(lie){limb(hip,p(.42,.06,s*.1),.08,.06,leg);limb(p(.42,.06,s*.1),p(.84,.08,s*.09),.056,.043,leg);k.ball(p(.91,.05,s*.09),1,'dark',[.05,.11,.042],10)}
    else{const f=pose==='hang';limb(hip,p(f?-.14+s*.03:0,-.44,s*.1),.082,.06,leg);limb(p(f?-.14+s*.03:0,-.44,s*.1),p(f?.12:0,-.84,s*.1),.056,.043,leg);k.ball(p(f?.1:-.05,-.9,s*.1),1,'dark',[.11,.045,.045],10)}
    const shoulder=turn(-lean,.46,s*.18),hand=lie?p(-.86,.05,s*.2):p(-fx,fy,s*(pose==='hang'?.36:.1)),elbow=[(shoulder[0]+hand[0])/2+(lie?0:.1),(shoulder[1]+hand[1])/2-.07,(shoulder[2]+hand[2])/2+s*.07]
    limb(shoulder,elbow,.058,.046,coat);limb(elbow,hand,.045,.034,coat);k.ball(hand,1,dress==='suit'?'skin':'leather',[.05,.036,.036],9)
  }
}
/** A wire with its turnbuckle, a short thick piece near the lower end. */
export function stay(k,a,b,r=.0045){k.bar(a,b,r,'wire',3);const low=a[1]<b[1]?[a,b]:[b,a],at=u=>low[0].map((v,i)=>lerp(v,low[1][i],u)),l=Math.hypot(...a.map((v,i)=>v-b[i]));if(l>.9)k.bar(at(.1/l),at(.24/l),r*2.6,'brass',5)}
/** The seam of two sheets around body number `of` at x. */
export function seam(k,of,x,name='dark',r=.0045){
  const n=18,low=k.floorOf(of,x),top=k.crown(of,x,0),mid=(low+top)/2,h=(top-low)/2,ring=[]
  for(let i=0;i<=n;i++){const y=mid+h*.985*Math.sin((i/n-.5)*Math.PI);ring.push([y,k.flank(of,x,y)+.002])}
  for(const s of [1,-1])for(let i=0;i<n;i++)k.bar([x,ring[i][0],s*ring[i][1]],[x,ring[i+1][0],s*ring[i+1][1]],r,name,3)
}
/** A door with its handle and step on one side (s 1 starboard, -1 port) or on both. */
export function door(k,{of=0,x,y,w=.7,h=1.2,s=-1,step=true,name='dark'}){
  const p=(a,b)=>[x+a*w/2,y+b*h/2,s*(k.flank(of,x+a*w/2,y+b*h/2)+.006)],n=5
  for(let i=0;i<n;i++){const a=lerp(-1,1,i/n),b=lerp(-1,1,(i+1)/n);k.bar(p(a,1),p(b,1),.007,name,4);k.bar(p(a,-1),p(b,-1),.007,name,4);k.bar(p(1,a),p(1,b),.007,name,4);k.bar(p(-1,a),p(-1,b),.007,name,4)}
  const g=p(.72,0);k.bar(g,[g[0]+.11,g[1],g[2]+s*.03],.012,'alloy',7);for(const b of [.6,-.6])k.bar(p(-1,b-.05),p(-1,b+.05),.016,'steel',6)
  if(step){const z=k.flank(of,x,y-h/2)*s;for(const a of [-.16,.16])k.bar([x+a,y-h/2,z],[x+a,y-h/2-.38,z+s*.12],.01,'steel',6);k.bar([x-.16,y-h/2-.38,z+s*.12],[x+.16,y-h/2-.38,z+s*.12],.014,'steel',6)}
}
/** Panes in front of the pilots, laid on the skin of body number `of`: x from and to, half width, number of panes. */
export function windscreen(k,{of=0,x:[a,b],w,n=4,name='steel'}){
  const p=(u,v,o)=>{const z=lerp(-w,w,v),x=lerp(a,b,u)+(z/w)**2*(b-a)*.35;return [x-o,k.crown(of,x,z)+o,z]}
  for(let i=0;i<n;i++){const c=(i+.5)/n,l=c-.42/n,r=c+.42/n;for(let j=0;j<6;j++){const u=[(j>>1)/3,(j>>1)/3+1/3],v=j%2?[c,r]:[l,c];plate(k,[p(u[0],v[0],.014),p(u[0],v[1],.014),p(u[1],v[1],.014),p(u[1],v[0],.014)],.012,'glass')}}
  for(let i=0;i<=n;i++)for(let j=0;j<3;j++)k.bar(p(j/3,i/n,.014),p((j+1)/3,i/n,.014),.014,name,5)
  for(const u of [0,1])for(let i=0;i<n;i++)k.bar(p(u,i/n,.012),p(u,(i+1)/n,.012),.014,name,5)
}
/** Lamps at the wing tips, red to port and green to starboard, and the tube that takes the speed. */
export function lamps(k,wing,out,pitot){
  for(const s of [1,-1]){const p=k.onWing(wing,out,.06,true,.012,s);k.ball(p,.045,s>0?'green':'red',[1.6,.7,.7],10)}
  if(pitot){const p=k.onWing(wing,pitot,.02,false,0,-1);k.bar(p,[p[0]-.42,p[1]-.05,p[2]],.013,'steel',7);k.bar([p[0]-.42,p[1]-.05,p[2]],[p[0]-.6,p[1]-.05,p[2]],.008,'brass',6)}
}
/** A honeycomb radiator with its tanks, w wide and h high, facing the flight. */
export function radiator(k,{x,y,z=0,w,h,deep=.09,name='brass',round}){
  sides(z,s=>{
    if(round){lathe(k,[x,y,s*z],[[0,.05],[0,w*.94],[-.02,w],[deep,w],[deep,.05]].sort((a,b)=>a[0]-b[0]),name,30);k.add(new T.RingGeometry(.09,w*.95,30).rotateY(Math.PI/2).translate(...k.at([x-.022,y,s*z]).toArray()),'comb');return}
    block(k,[x,y,s*z],deep>w?[deep*.9,h*.84,w*1.06]:[deep*.8,h*.86,w*.94],'comb');for(const e of [1,-1]){block(k,[x,y+e*h*.46,s*z],[deep,h*.1,w],name);block(k,[x,y,s*z+e*w*.485],[deep,h,w*.035],name)}
    k.bar([x,y+h*.5,s*z],[x,y+h*.56,s*z],.035,name,12)
  })
}
/** Thin dark lines on a wing, the gaps before its rudders: gaps is rows of [z from, z to, share of the depth], hinges and horns on them. */
export function gaps(k,wing,rows,{horns=true}={}){
  for(const [from,to,u,inner=true] of rows)for(const s of [1,-1])for(const over of [true,false]){
    const n=Math.max(2,Math.ceil((to-from)*2)),line=[]
    for(let i=0;i<=n;i++)line.push(k.onWing(wing,lerp(from,to,i/n),u,over,.003,s))
    for(let i=0;i<n;i++)k.bar(line[i],line[i+1],.011,'dark',4)
    if(over&&inner)for(const z of [from,to]){const a=k.onWing(wing,z,u,true,.003,s),b=k.onWing(wing,z,.985,true,.003,s);k.bar(a,b,.009,'dark',4)}
    if(horns){const z=lerp(from,to,.5),a=k.onWing(wing,z,u+.06,over,0,s);plate(k,[[a[0],a[1],a[2]],[a[0]+.1,a[1],a[2]],[a[0]-.02,a[1]+(over?.17:-.17),a[2]]],.012,'steel')}
  }
}
