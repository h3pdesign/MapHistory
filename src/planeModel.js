import * as T from 'three'
import {joined} from './navalPlaneParts.js'
import {planeForms} from './planeForms.js'

// Aircraft of the bombing war as models. src/planeForms.js holds the measures of each in metres. The skin gets its paint from
// four drawn sheets: from above, from below, and from both sides. x counts from the nose to the tail, y up, z to starboard.
const lerp=(a,b,k)=>a+(b-a)*k
const mixed=(list,k)=>{
  const at=list.findIndex(row=>row[0]>=k),b=list[at<0?list.length-1:at],a=list[Math.max(0,(at<0?list.length:at)-1)],part=b[0]===a[0]?0:(k-a[0])/(b[0]-a[0])
  return a.map((v,i)=>lerp(v,b[i],Math.min(1,Math.max(0,part))))
}
/** A seeded row of numbers, so that a model looks the same each time. */
function dice(seed){let s=seed;return ()=>(s=(s*16807)%2147483647)/2147483647}

/** Cuts the corners p of a triangle by a box [x0,x1,y0,y1,z0,z1] and gives back the pieces outside it. A corner is a list that begins with x, y, z. */
function outside(p,box){
  const out=[]
  let rest=p
  for(let k=0;k<6&&rest.length;k++){
    const axis=k>>1,far=v=>k%2?v[axis]-box[k]:box[k]-v[axis],away=[],within=[]
    rest.forEach((a,i)=>{
      const b=rest[(i+1)%rest.length],u=far(a),v=far(b)
      ;(u>0?away:within).push(a)
      if(u>0!==v>0){const m=a.map((q,j)=>lerp(q,b[j],u/(u-v)));away.push(m);within.push(m)}
    })
    if(away.length>2)out.push(away)
    rest=within
  }
  return out.flatMap(q=>q.slice(2).map((_,i)=>[q[0],q[i+1],q[i+2]]))
}
/** Builds the model with its nose towards +x, from a name in src/planeForms.js or from a form such as those of src/navalPlaneForms.js. Gives back {group,props,box,dispose}. */
export function buildPlane(id,{sharp=1}={}){
  const form=typeof id==='string'?planeForms[id]:id,{L,span,paint}=form,middle=L*.44,group=new T.Group(),props=[],trash=[]
  const at=(x,y,z)=>[middle-x,y,z]
  const sheets=drawSheets(form,sharp),skins={},own=thing=>{trash.push(thing);return thing}
  for(const [key,canvas] of Object.entries(sheets.canvases)){
    const map=own(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    skins[key]=own(new T.MeshStandardMaterial({map,metalness:paint.metal?.72:.05,roughness:paint.metal?.36:.58,side:T.DoubleSide}))
  }
  const plain=(colour,more={})=>own(new T.MeshStandardMaterial({color:colour,roughness:.55,metalness:.1,...more}))
  const materials={
    glass:own(new T.MeshPhysicalMaterial({color:'#1a2a30',roughness:.06,metalness:.1,transparent:true,opacity:.62,clearcoat:1,envMapIntensity:1.7,side:T.DoubleSide})),
    dark:plain('#15181a'),black:plain('#1d1f20',{roughness:.7}),steel:plain('#6b7072',{metalness:.7,roughness:.35}),tip:plain('#e2b21f'),frame:plain(paint.frame||paint.top[0]),
    inner:plain('#2c3a30',{side:T.DoubleSide}),spinner:plain(paint.spinner||'#1d1f20'),engine:plain('#3a3d3e',{metalness:.6,roughness:.45})
  }
  const add=(geometry,material)=>{const mesh=new T.Mesh(own(geometry),material);mesh.castShadow=mesh.receiveShadow=material!==materials.glass;group.add(mesh);return mesh}
  function solid(points,index){
    const g=new T.BufferGeometry(),flat=points.flatMap(p=>at(...p))
    // Every shape is closed, so the sign of its volume tells whether its triangles face outwards.
    let volume=0
    for(let i=0;i<index.length;i+=3){
      const [a,b,c]=[0,1,2].map(k=>flat.slice(index[i+k]*3,index[i+k]*3+3))
      volume+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])
    }
    if(volume<0)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    g.setAttribute('position',new T.Float32BufferAttribute(flat,3));g.setIndex(index);g.computeVertexNormals()
    return g
  }
  // Every triangle takes the sheet that it faces. `bare` leaves the signs and letters of the body off, for engines and booms.
  const buckets={}
  function skin(points,index,bare,flat){
    const g=solid(points,index),p=g.attributes.position,n=g.attributes.normal,rear=new Map()
    // The trailing edge of a wing belongs to its upper and its lower side. Each keeps its own light there.
    if(flat)for(let i=0;i<index.length;i+=3){
      const [a,b,c]=index.slice(i,i+3).map(v=>new T.Vector3().fromBufferAttribute(p,v)),way=b.sub(a).cross(c.sub(a))
      for(const v of index.slice(i,i+3))if(n.getX(v)<0){const key=v+(way.y>0?'t':'u');rear.set(key,(rear.get(key)||new T.Vector3()).add(way))}
    }
    for(let i=0;i<index.length;i+=3){
      const [a,b,c]=index.slice(i,i+3),up=(n.getY(a)+n.getY(b)+n.getY(c))/3,out=(n.getZ(a)+n.getZ(b)+n.getZ(c))/3
      // A wing goes by the way its own triangle faces, so that no colour runs around its edge. The fine bodies take the side sheets nearly to the top.
      const over=flat?(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a)):up
      const key=flat||Math.abs(up)>(form.draw?.93:.66)?(over>0?'top':'under')+(flat&&bare&&form.second?'Bare':''):(out>0?'right':'left')+(bare?'Bare':'')
      const bucket=buckets[key]??={pos:[],nor:[],uv:[]}
      let parts=[[a,b,c].map(v=>[middle-p.getX(v),p.getY(v),p.getZ(v),...rear.has(v+(over>0?'t':'u'))?rear.get(v+(over>0?'t':'u')).clone().normalize().toArray():[n.getX(v),n.getY(v),n.getZ(v)]])]
      if(!bare)for(const hole of form.holes||[])parts=parts.flatMap(t=>outside(t,hole))
      for(const [x,y,z,...way] of parts.flat()){bucket.pos.push(middle-x,y,z);bucket.nor.push(...way);bucket.uv.push(...sheets.uv(key,x,y,z))}
    }
    g.dispose()
  }
  // A body of rings. Square is the power of the outline: 2 is an ellipse, more is nearer to a box. A station may bring its own as a fifth number.
  function rings(stations,{z=0,square=2,around=32,close=true,fine=5}={}){
    const rows=[]
    stations.forEach((a,i)=>{
      const b=stations[i+1]
      if(!b)return rows.push(a)
      // Between the stations the outline follows a smooth curve.
      const before=stations[i-1]||a,after=stations[i+2]||b
      for(let k=0;k<fine;k++){
        const u=k/fine
        rows.push(a.map((v,j)=>{
          if(j===0)return lerp(v,b[0],u)
          const w=b[0]-a[0],m0=i?(b[j]-before[j])/(b[0]-before[0])*w:b[j]-v,m1=stations[i+2]?(after[j]-v)/(after[0]-a[0])*w:b[j]-v
          const h=(2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*m1
          return j<3?Math.max(.01,Math.min(Math.max(v,b[j])*1.03,h)):h
        }))
      }
    })
    const points=[],index=[]
    for(const [x,w,h,y,own] of rows)for(let i=0;i<around;i++){
      const q=i/around*2*Math.PI,s=Math.sin(q),c=Math.cos(q),e=2/(own||square)
      points.push([x,y+h*Math.sign(s)*Math.abs(s)**e,z+w*Math.sign(c)*Math.abs(c)**e])
    }
    for(let r=0;r<rows.length-1;r++)for(let i=0;i<around;i++){
      const j=(i+1)%around,a=r*around+i,b=r*around+j,c=a+around,d=b+around
      index.push(a,b,d,a,d,c)
    }
    if(close)for(const r of close==='tail'?[rows.length-1]:[0,rows.length-1]){
      const [x,,,y]=rows[r],m=points.push([x,y,z])-1
      for(let i=0;i<around;i++){const a=r*around+i,b=r*around+(i+1)%around;index.push(...r?[a,b,m]:[b,a,m])}
    }
    return [points,index]
  }
  // A wing or a fin: sections along its length, with a rounded end. A row is [out, front, depth, height].
  function blade(rows,{thick=.14,round=.8,start=0,upright=false,z=0,side=1}={}){
    const first=rows[0][0],last=rows.at(-1)[0],cuts=[],steps=26
    for(let i=0;i<=steps;i++)cuts.push(lerp(first,last-round,i/steps))
    for(let i=1;i<=9;i++)cuts.push(last-round+round*Math.sin(i/9*Math.PI/2))
    if(start)for(let i=1;i<=9;i++)cuts.unshift(first-start*Math.sin(i/9*Math.PI/2))
    for(const row of rows.slice(1,-1))if(!cuts.some(c=>Math.abs(c-row[0])<.05))cuts.push(row[0])
    cuts.sort((a,b)=>a-b)
    const section=[[0,0],[.012,.32],[.05,.6],[.13,.86],[.3,1],[.5,.86],[.75,.45],[1,.02]],outline=[...section,...section.slice(1,-1).reverse().map(([x,y])=>[x,-y*.72])]
    const points=[],index=[],n=outline.length
    for(const k of cuts){
      const row=mixed(rows,Math.min(last,Math.max(first,k))),over=k>last-round?(k-last+round)/round:k<first?(first-k)/start:0
      const kept=Math.sqrt(Math.max(.0025,1-over*over)),deep=row[2]*kept,front=row[1]+row[2]*(1-kept)*.42,half=(row[4]??thick)*row[2]/2*Math.min(1,kept*1.05)
      for(const [u,v] of outline)points.push(upright?[front+deep*u,k,z+v*half*(v<0?1/.72:1)]:[front+deep*u,row[3]+v*half,side*k])
    }
    for(let r=0;r<cuts.length-1;r++)for(let i=0;i<n;i++){
      const a=r*n+i,b=r*n+(i+1)%n,c=a+n,d=b+n
      index.push(...(upright?false:side>0)?[a,b,d,a,d,c]:[a,d,b,a,c,d])
    }
    const end=(cuts.length-1)*n
    for(let i=1;i<n-1;i++)index.push(...(upright?false:side>0)?[end,end+i,end+i+1]:[end,end+i+1,end+i])
    return [points,index]
  }
  const muzzles=[]
  const rod=(from,to,r,material=materials.dark,sides=8)=>{
    const a=new T.Vector3(...at(...from)),b=new T.Vector3(...at(...to)),g=new T.CylinderGeometry(r,r,a.distanceTo(b),sides)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())).translate(...a.add(b).multiplyScalar(.5).toArray())
    return add(g,material)
  }
  // Windows of a cabin with their frames: bars along the given parts of the outline and hoops at each station.
  function cabin({s,square=2.2,bars=[.12,.25,.38],hoops=true,z=0}){
    add(solid(...rings(s,{z,square,around:28,fine:4})),materials.glass)
    const edge=([x,w,h,y],q)=>{const a=q*2*Math.PI,m=Math.sin(a),c=Math.cos(a),e=2/square;return [x,y+h*Math.sign(m)*Math.abs(m)**e,z+w*Math.sign(c)*Math.abs(c)**e]}
    const thin=form.fine||.022
    for(const bar of bars)for(let i=0;i<s.length-1;i++)rod(edge(s[i],bar),edge(s[i+1],bar),thin,materials.frame,5)
    if(hoops)for(const row of s.slice(1,-1))for(let i=0;i<14;i++){const a=i/28,b=(i+1)/28;rod(edge(row,a),edge(row,b),thin,materials.frame,5)}
  }
  function turret([x,y,r,kind='dome',guns=2,turn=0,z=0]){
    const ball=new T.SphereGeometry(r,24,16)
    if(kind==='dome')ball.scale(1.12,.92,1)
    ball.translate(...at(x,y,z));add(ball,materials.glass)
    for(let i=0;i<4;i++){const ring=new T.TorusGeometry(r*1.005,.022,5,30);if(kind==='dome')ring.scale(1.12,.92,1);ring.rotateY(i*Math.PI/4).translate(...at(x,y,z));add(ring,materials.frame)}
    const belt=new T.TorusGeometry(r*1.01,.035,5,30).rotateX(Math.PI/2);if(kind==='dome')belt.scale(1.12,1,1);add(belt.translate(...at(x,y-(kind==='dome'?r*.25:0),z)),materials.frame)
    // turn: 0 forward, 1 back, 2 down, 3 up and back
    const [dx,dy]=[[-1,.05],[1,.05],[.35,-.85],[.8,.5]][turn]
    for(let i=0;i<guns;i++){
      const s=(guns===1?0:i%2?1:-1)*r*.42,lift=guns>2?(i<2?.12:-.12):0
      rod([x+dx*r*.5,y+dy*r*.5+lift,z+s],[x+dx*(r+.85),y+dy*(r+.85)+lift,z+s],.032)
      muzzles.push({at:at(x+dx*(r+.85),y+dy*(r+.85)+lift,z+s),way:[-dx,dy,0],cal:.013,kind:'mg'})
    }
  }
  function propeller({x,y,z,r,blades=3,wide=1,spin=1,hub=.24,cone=.5}){
    const wheel=new T.Group(),piece=(g,m)=>{const mesh=new T.Mesh(own(g),m);mesh.castShadow=true;wheel.add(mesh)}
    piece(new T.SphereGeometry(hub,20,12,0,2*Math.PI,0,Math.PI/2).rotateZ(-Math.PI/2).scale(cone/hub,1,1),materials.spinner)
    for(let i=0;i<blades;i++){
      const turn=i/blades*2*Math.PI+.35,build=(from,to,material)=>{
        const points=[],index=[],cuts=8
        for(let k=0;k<=cuts;k++){
          const u=lerp(from,to,k/cuts),q=u*r,half=r*.052*wide*Math.min(1,.45+u*2.4)*Math.sqrt(Math.max(.02,1-Math.max(0,(u-.86)/.14)**2)),twist=.95-u*.62,cx=Math.sin(twist)*half,cz=Math.cos(twist)*half
          points.push([cx,q,cz],[-cx,q,-cz],[cx*.1+.022*(1-u),q,cz*.1])
          if(k)for(const [a,b] of [[0,1],[1,2],[2,0]]){const p=(k-1)*3;index.push(p+a,p+b,p+3+b,p+a,p+3+b,p+3+a)}
        }
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(index);g.computeVertexNormals()
        g.rotateX(turn);piece(g,material)
      }
      build(.06,.93,materials.black);build(.93,1,materials.tip)
    }
    for(const m of [materials.black,materials.tip])m.side=T.DoubleSide
    wheel.position.set(...at(x,y,z));wheel.userData.spin=spin
    group.add(wheel);props.push(wheel)
  }
  function engine({z,y=0,x,l,r:[w,h],kind='I',prop,blades,wide,hub,cone,under}){
    const shape={
      R:[[0,.74],[.1,.9],[.35,1],[1.15,1],[1.25,.93],[l*.45,.9],[l*.75,.62],[l,.07]],
      I:[[0,.4],[.12,.55],[.5,.78],[1.3,.95],[l*.45,1],[l*.7,.8],[l,.07]],
      J:[[0,.66],[.12,.78],[.6,1],[l*.6,1],[l*.85,.78],[l,.5]]
    }[kind].map(([at,k])=>[x+at,w*k,h*k,y+(kind==='I'&&at<.6?h*.12*(1-at):0)])
    for(const s of z?[1,-1]:[1]){
      skin(...rings(shape,{z:s*z,square:kind==='I'?2.5:2,around:28,close:kind==='I',fine:4}),true)
      if(kind==='R'){
        const disc=new T.CircleGeometry(w*.86,28).rotateY(Math.PI/2);disc.translate(...at(x+.3,y,s*z));add(disc,materials.dark)
        for(let i=0;i<9;i++){const q=i/9*2*Math.PI;rod([x+.2,y+Math.sin(q)*w*.25,s*z+Math.cos(q)*w*.25],[x+.2,y+Math.sin(q)*w*.74,s*z+Math.cos(q)*w*.74],w*.12,materials.engine,10)}
        add(new T.SphereGeometry(w*.3,16,10).translate(...at(x+.15,y,s*z)),materials.engine)
        const lip=new T.TorusGeometry(w*.79,.045,8,36).rotateY(Math.PI/2).scale(1,h/w,1);add(lip.translate(...at(x,y,s*z)),paint.lip?plain(paint.lip):materials.frame)
      }
      if(kind==='J')for(const [px,k] of [[x+.25,.72],[x+l-.12,.52]]){const disc=new T.CircleGeometry(w*k,24).rotateY(Math.PI/2);add(disc.translate(...at(px,y,s*z)),materials.dark).material.side=T.DoubleSide;add(new T.ConeGeometry(w*.24,.55,16).rotateZ(px<x+1?-Math.PI/2:Math.PI/2).translate(...at(px+(px<x+1?-.1:.2),y,s*z)),materials.steel)}
      // Exhausts along the side of an engine in line
      if(kind==='I')for(const out of [1,-1])for(let i=0;i<6;i++)rod([x+.75+i*.2,y+h*.38,s*z+out*w*.86],[x+.9+i*.2,y+h*.34,s*z+out*(w*.86+.13)],.042,materials.engine,6)
      if(under)skin(...rings([[x+.15,w*.35,h*.3,y-h*.72],[x+.3,w*.6,h*.38,y-h*.78],[x+1.4,w*.6,h*.36,y-h*.8],[x+2.6,w*.3,h*.15,y-h*.7]],{z:s*z,around:18,fine:3}),true)
      if(prop)propeller({x:x-(kind==='R'?.28:.12),y:y+(kind==='I'?h*.12:0),z:s*z,r:prop,blades,wide,hub:hub??(kind==='R'?.17:w*.42),cone:cone??(kind==='R'?.3:.55)})
    }
  }
  skin(...rings(form.body,{square:form.square||2,around:form.around||36,close:form.open?'tail':true}))
  for(const s of [1,-1]){
    skin(...blade(form.wing,{thick:form.thick||.16,round:form.round??1,side:s}),false,!!form.draw)
    if(form.tail)skin(...blade(form.tail,{thick:.11,round:form.tailRound??.6,side:s}),false,!!form.draw)
  }
  for(const {z=0,s,start=0,round=.5,bare} of form.fins)for(const side of z?[1,-1]:[1])skin(...blade(s,{thick:.1,round,start,upright:true,z:side*z}),bare)
  for(const {z,s,square} of form.pods||[])for(const side of z?[1,-1]:[1])skin(...rings(s,{z:side*z,square,around:24}),true)
  for(const e of form.engines)engine(e)
  for(const c of form.cabins||[])cabin(c)
  for(const row of form.turrets||[])turret(row)
  for(const [x,y,z,long,r=.03] of form.guns||[])for(const s of z?[1,-1]:[1]){rod([x,y,s*z],[x-long,y,s*z],r);muzzles.push({at:at(x-long,y,s*z),way:[1,0,0],cal:r>.05?.05:.02,kind:'burst'})}
  // Aerials of a night fighter's radar
  if(form.radar){
    const {x,y,wide,high,long=.9}=form.radar
    for(const s of [1,-1])for(const v of [1,-1]){
      rod([x+.5,y+v*high*.5,s*wide*.5],[x-long,y+v*high,s*wide],.022,materials.steel)
      for(const k of [.35,1])rod([lerp(x+.5,x-long,k),y+v*high*lerp(.5,1,k)-.3,s*wide*lerp(.5,1,k)],[lerp(x+.5,x-long,k),y+v*high*lerp(.5,1,k)+.3,s*wide*lerp(.5,1,k)],.016,materials.steel)
    }
  }
  form.extra?.({form,at,add,own,plain,solid,rings,blade,skin,rod,cabin,turret,propeller,materials,muzzles,group,props})
  if(form.mast)rod([form.mast[0],form.mast[1],0],[form.mast[0]+.15,form.mast[1]+form.mast[2],0],.03,materials.frame)
  for(const [key,{pos,nor,uv}] of Object.entries(buckets)){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    add(g,skins[key])
  }
  const made={group,props,muzzles,length:L,span,belly:Math.min(...form.body.map(([,,h,y])=>y-h)),box:new T.Box3().setFromObject(group),dispose(){for(const thing of trash)thing.dispose()}}
  return form.draw?joined(made,trash):made
}

/** The sheets of paint in one scale, and the place of a point on them. */
function drawSheets(form,sharp){
  const {L,span,paint,signs={}}=form,scale=(form.scale||Math.min(130,1900/Math.max(span,L)))*sharp,edge=1
  const wide=Math.round((L+2*edge)*scale),deep=Math.round((span+2*edge)*scale),low=form.low??-3.2,tall=form.high??4.2,high=Math.round((tall-low)*scale)
  const X=x=>(x+edge)*scale,Z=z=>(z+span/2+edge)*scale,Y=y=>(tall-y)*scale
  const canvases={},sheet=(name,h)=>{const c=Object.assign(document.createElement('canvas'),{width:wide,height:h});canvases[name]=c;return c.getContext('2d')}
  const random=dice(form.seed||7),{top:[first,...others],under,pattern}=paint
  const top=sheet('top',deep),below=sheet('under',deep)
  top.fillStyle=first;top.fillRect(0,0,wide,deep)
  below.fillStyle=under;below.fillRect(0,0,wide,deep)
  function blotch(c,x,y,r,flat=1){
    c.beginPath()
    const n=9,shape=Array.from({length:n},(_,i)=>{const q=i/n*2*Math.PI,k=r*(.65+random()*.6);return [x+Math.cos(q)*k,y+Math.sin(q)*k*flat]})
    shape.forEach((p,i)=>{const b=shape[(i+1)%n],m=[(p[0]+b[0])/2,(p[1]+b[1])/2];if(i)c.quadraticCurveTo(...p,...m);else c.moveTo(...m)})
    c.quadraticCurveTo(...shape[0],(shape[0][0]+shape[1][0])/2,(shape[0][1]+shape[1][1])/2);c.fill()
  }
  if(pattern==='bands')for(let z=-span/2;z<span/2;z+=span/7){
    // Broad waving bands of two colours, as on British aircraft
    top.fillStyle=others[0];top.beginPath()
    const shift=random()*L*.3-L*.15,w=L*.17
    for(let i=0;i<2;i++)for(const [side,list] of [[-1,[0,1,2,3,4]],[1,[4,3,2,1,0]]])for(const k of list){
      const px=L*(.18+i*.42)+shift+side*w*(.75+random()*.5)+Math.sin(k*1.7+z)*L*.03,pz=z+k/4*span/7*1.02;if(side<0&&!k)top.moveTo(X(px),Z(pz));else top.lineTo(X(px),Z(pz))
    }
    top.fill()
  }
  if(pattern==='splinter')for(let z=-span/2;z<span/2;z+=span/6){
    top.fillStyle=others[0];top.beginPath()
    const s=(random()-.5)*L*.2
    for(const [px,pz] of [[.1,0],[.42,.18],[.3,.62],[.72,1],[1.05,.8],[.7,.35]]){const q=[X(L*px+s),Z(z+pz*span/6)];top.lineTo(...q)}
    top.fill()
  }
  // Weather on the paint
  for(const c of [top,below])for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(255,255,255,.025)':'rgba(0,0,0,.03)';const r=scale*(.1+random()*.5);c.fillRect(random()*wide,random()*deep,r*2.4,r*.4)}
  const line=(c,...points)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  function panels(c){
    c.strokeStyle=paint.metal?'rgba(40,46,50,.42)':'rgba(0,0,0,.26)';c.lineWidth=Math.max(1,scale*.014)
    for(const [rows,step,flap] of [[form.wing,span/26,.74],[form.tail||[],span/22,.62]]){
      if(!rows.length)continue
      const last=rows.at(-1)[0]
      for(const s of [1,-1]){
        for(let z=step;z<last;z+=step){const r=mixed(rows,z);line(c,[X(r[1]),Z(s*z)],[X(r[1]+r[2]),Z(s*z)])}
        for(const k of [.14,.42,flap])line(c,...Array.from({length:12},(_,i)=>{const z=last*i/11,r=mixed(rows,z);return [X(r[1]+r[2]*k),Z(s*z)]}))
        // The gap before the ailerons and rudders is darker.
        c.save();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth*=2
        line(c,...Array.from({length:12},(_,i)=>{const z=last*(rows===form.wing?.52:.1)+last*(rows===form.wing?.42:.82)*i/11,r=mixed(rows,z);return [X(r[1]+r[2]*(flap+.04)),Z(s*z)]}))
        c.restore()
      }
    }
  }
  if(!form.draw){panels(top);panels(below)}
  // Soot behind the exhausts
  for(const e of form.engines)if(e.kind!=='J')for(const s of e.z?[1,-1]:[1])for(const c of [top,below]){
    const from=X(e.x+1.6),to=X(e.x+(e.l||5)+1.6)
    for(const o of [-1,1]){const g=c.createLinearGradient(from,0,to,0);g.addColorStop(0,'rgba(18,15,12,.42)');g.addColorStop(1,'rgba(18,15,12,0)');c.fillStyle=g;c.fillRect(from,Z(s*e.z+o*e.r[0]*.62)-scale*.13,to-from,scale*.26)}
  }
  // The sides take the colours of the top along the edge of the body.
  function side(name,s,marked){
    const c=sheet(name,high),row=Math.round(Z(s*form.body.reduce((m,r)=>Math.max(m,r[1]),0)*.8))
    if(others.length)c.drawImage(canvases.top,0,row,wide,1,0,0,wide,high)
    else{c.fillStyle=paint.side||first;c.fillRect(0,0,wide,high)}
    // The dark back of the later American paint runs softly into the sides, and these into the white below.
    if(paint.deck!==undefined)for(let i=0;i<wide;i+=6){const y=paint.deck+(paint.deckRise||0)*Math.max(0,i/wide-.4)+Math.sin(i*.02)*.03,g=c.createLinearGradient(0,Y(y+.16),0,Y(y-.16));g.addColorStop(0,first);g.addColorStop(1,paint.side);c.fillStyle=g;c.fillRect(i,0,6,Y(y-.16))}
    // Where the colour of the underside begins, as a height for each place along the body
    const limit=paint.limit
    if(limit!==undefined){
      c.fillStyle=under
      if(paint.mottle){c.fillStyle=under;c.fillRect(0,Y(limit),wide,high);for(let i=0;i<L*26;i++){c.fillStyle=i%3?paint.mottle:first;c.globalAlpha=.42;blotch(c,X(random()*L),Y(limit-random()*(random()<.4?1.3:.55)),scale*(.05+random()*.1))}c.globalAlpha=1}
      else if(paint.deck!==undefined)for(let i=0;i<wide;i+=6){const y=limit+(paint.rise||0)*Math.max(0,i/wide-.45)+Math.sin(i*.017)*.03,g=c.createLinearGradient(0,Y(y+.14),0,Y(y-.14));g.addColorStop(0,paint.side+'00');g.addColorStop(1,under);c.fillStyle=g;c.fillRect(i,Y(y+.14),6,high)}
      else{c.beginPath();c.moveTo(0,high);for(let i=0;i<=60;i++)c.lineTo(wide*i/60,Y(limit+Math.sin(i*.9)*.05+(paint.rise||0)*Math.max(0,i/60-.45)));c.lineTo(wide,high);c.fill()}
      if(paint.fin){c.fillStyle=paint.fin;c.fillRect(X(L*.8),0,wide,Y(limit+.75));for(let i=0;i<110;i++){c.fillStyle=paint.mottle||first;c.globalAlpha=.45;blotch(c,X(L*(.82+random()*.2)),Y(limit+.4+random()*2.6),scale*(.06+random()*.11))}c.globalAlpha=1}
    }
    c.strokeStyle=paint.metal?'rgba(40,46,50,.42)':'rgba(0,0,0,.26)';c.lineWidth=Math.max(1,scale*.014)
    if(!form.draw){
      for(let x=L*.08;x<L*.98;x+=L/16)line(c,[X(x),0],[X(x),high])
      for(const y of [-.55,.05,.6])line(c,[0,Y(y)],[wide,Y(y)])
    }
    if(!marked)return
    if(signs.nose){c.fillStyle=signs.nose;c.fillRect(0,0,X(signs.noseTo),high)}
    for(const {x,y=0,w=.34,h=.3,n=1,step=.8,round} of form.windows||[])for(let i=0;i<n;i++){
      c.fillStyle='#10181b';c.strokeStyle='rgba(0,0,0,.6)';c.beginPath()
      if(round)c.arc(X(x+i*step),Y(y),w/2*scale,0,7);else c.roundRect(X(x+i*step-w/2),Y(y+h/2),w*scale,h*scale,.05*scale)
      c.fill();c.stroke();c.fillStyle='rgba(190,215,225,.3)';c.fillRect(X(x+i*step-w*.3),Y(y+h*.3),w*.2*scale,h*.5*scale)
    }
    // Stripes of the days of the landing in Normandy or of a group
    for(const {x,w,colours} of signs.bands||[])colours.forEach((k,i)=>{c.fillStyle=k;c.fillRect(X(x+i*w),0,w*scale+1,high)})
    if(signs.body)sign(c,signs.kind,X(signs.body[0]),Y(signs.body[1]),signs.body[2]*scale,true,s)
    for(const {text,x,y,h,colour='#b03024',only,face='bold'} of signs.letters||[]){
      if(only&&only!==s)continue
      c.save();c.translate(X(x),Y(y));if(s>0)c.scale(-1,1)
      c.fillStyle=colour;c.font=`${face} ${h*scale*1.36}px "Arial Narrow","Liberation Sans Narrow",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,0);c.restore()
    }
    if(signs.flash){const [x,y,w,h,colours]=signs.flash;colours.forEach((k,i)=>{const j=i;c.fillStyle=k;c.fillRect(X(x+w*j/colours.length),Y(y+h/2),w/colours.length*scale+1,h*scale)})}
    if(signs.tail)signs.tail(c,{X,Y,scale,s})
  }
  side('leftBare',-1);side('rightBare',1);side('left',-1,true);side('right',1,true)
  // The second wing of a biplane has sheets of its own, without the signs and with its own lines.
  const second=form.second&&['top','under'].map(name=>{const c=sheet(name+'Bare',deep);c.drawImage(canvases[name],0,0);return c})
  if(signs.wing)for(const s of [1,-1])for(const over of [true,false]){
    const [z,k,r]=signs.wing,row=mixed(form.wing,z)
    if(signs.kind==='usa'&&(over?s>0:s<0)||signs.kind==='raf'&&!over&&!signs.day)continue
    sign(over?top:below,signs.kind==='raf'&&over?'rafB':signs.kind,X(row[1]+row[2]*k),Z(s*z),r*scale,false,s)
  }
  for(const {z,w,colours} of signs.wingBands||[])for(const s of [1,-1])for(const c of [top,below])colours.forEach((k,i)=>{c.fillStyle=k;c.fillRect(X(mixed(form.wing,z)[1]-.4),Z(s*(z+i*w))-(s<0?w*scale:0),(mixed(form.wing,z)[2]+.8)*scale,w*scale+1)})
  form.draw?.({top,below,left:canvases.left.getContext('2d'),right:canvases.right.getContext('2d'),X,Y,Z,scale,wide,deep,high,random,line,form})
  if(second){const [spare,other]=[1,2].map(()=>document.createElement('canvas').getContext('2d'));form.draw?.({top:second[0],below:second[1],left:spare,right:other,X,Y,Z,scale,wide,deep,high,random,line,form:{...form,...form.second,paint:{},soot:[],profile:{}}})}
  const heights={top:deep,under:deep,topBare:deep,underBare:deep}
  return {canvases,uv:(key,x,y,z)=>heights[key]?[X(x)/wide,1-Z(z)/deep]:[X(x)/wide,1-Y(y)/high]}
}
/** Signs of the air forces. The nose of the aircraft points to the left of every sheet. */
export function sign(c,kind,x,y,r,upright,s){
  const disc=(k,colour)=>{c.beginPath();c.arc(x,y,r*k,0,7);c.fillStyle=colour;c.fill()}
  if(kind==='raf'){disc(1.12,'#c9a227');disc(1,'#1f2f57');disc(.46,'#e8e6df');disc(.36,'#8f2a23')}
  else if(kind==='rafB'){disc(1,'#1f2f57');disc(.4,'#8f2a23')}
  else if(kind==='star'){
    // The star as it was between May 1942 and June 1943
    disc(1,'#1c2c50');c.save();c.translate(x,y);if(!upright)c.rotate(-Math.PI/2)
    c.beginPath();for(let i=0;i<10;i++){const q=i/10*2*Math.PI-Math.PI/2,k=(i%2?.382:1)*r*.985;c.lineTo(Math.cos(q)*k,Math.sin(q)*k)}c.fillStyle='#e6e5de';c.fill();c.restore()
  }else if(kind==='sun'||kind==='sunRim'){if(kind==='sunRim')disc(1.13,'#dcdad0');disc(1,'#a3271f')}
  else if(kind==='usa'){
    c.save();c.translate(x,y);if(!upright)c.rotate(-Math.PI/2)
    const bar=(e,colour)=>{c.fillStyle=colour;c.fillRect(-r*2-e,-r*.25-e,r*4+2*e,r*.5+2*e)}
    bar(r*.12,'#1b2d52');c.beginPath();c.arc(0,0,r*1.12,0,7);c.fillStyle='#1b2d52';c.fill();bar(0,'#e9e8e2');c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#1b2d52';c.fill()
    c.beginPath();for(let i=0;i<10;i++){const q=i/10*2*Math.PI-Math.PI/2,k=i%2?r*.382:r;c.lineTo(Math.cos(q)*k,Math.sin(q)*k)}c.fillStyle='#e9e8e2';c.fill();c.restore()
  }else if(kind==='cross'){
    const cross=(a,b,colour)=>{c.fillStyle=colour;c.fillRect(x-a,y-b,2*a,2*b);c.fillRect(x-b,y-a,2*b,2*a)}
    cross(r,r*.36,'#ece9e0');cross(r,r*.25,'#1a1a1a')
  }
}
