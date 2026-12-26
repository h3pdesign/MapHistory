import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {earlyPlaneForms} from './earlyPlaneForms.js'
import {spiritParts,swirls} from './spiritParts.js'

// Aircraft from the first gliders to the airliners of 1939 as models: cloth and corrugated metal, struts, wires, floats and wheels.
// src/earlyPlaneForms.js holds the measures of each in metres. x counts from the nose to the tail, y up, z to starboard.
// The fighters and bombers of the Second World War come from src/planeModel.js.
// Parts that only one aircraft has.
const special={spirit:spiritParts}
const lerp=(a,b,k)=>a+(b-a)*k
const along=(rows,k)=>{
  const i=Math.max(1,rows.findIndex(r=>r[0]>=k)),b=rows[rows.at(-1)[0]<k?rows.length-1:i],a=rows[rows.indexOf(b)-1]||b,part=a===b?0:Math.min(1,Math.max(0,(k-a[0])/(b[0]-a[0])))
  return a.map((v,j)=>lerp(v,b[j],part))
}
// How a skin looks: `cloth` shows its ribs, `ridged` the corrugated metal of Junkers and Ford, `metal` its sheets.
function sheet(kind){
  const c=Object.assign(document.createElement('canvas'),{width:128,height:128}),x=c.getContext('2d')
  x.fillStyle='#fff';x.fillRect(0,0,128,128)
  if(kind==='cloth')for(const at of [0,43,86]){const g=x.createLinearGradient(at-5,0,at+5,0);g.addColorStop(0,'rgba(70,45,10,0)');g.addColorStop(.5,'rgba(70,45,10,.26)');g.addColorStop(1,'rgba(70,45,10,0)');x.fillStyle=g;x.fillRect(at-5,0,10,128)}
  if(kind==='metal'){x.strokeStyle='rgba(20,28,34,.3)';x.lineWidth=1.4;x.strokeRect(0,0,128,128)}
  if(kind==='ridged')for(let i=0;i<8;i++){const g=x.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'#3a3a3a');g.addColorStop(.5,'#fff');g.addColorStop(1,'#3a3a3a');x.fillStyle=g;x.fillRect(i*16,0,16,128)}
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
  return map
}
function polished(){const map=new T.CanvasTexture(swirls());map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map}
/** Builds the model with its nose towards +x. Gives back {group,props,length,span,belly,box,dispose} for src/planeStage.js. */
export function buildEarlyPlane(id){
  const form=earlyPlaneForms[id],{L,span}=form,middle=form.middle??L*.44,group=new T.Group(),props=[],trash=[],heaps=new Map(),maps={}
  const own=thing=>{trash.push(thing);return thing},at=([x,y,z])=>new T.Vector3(middle-x,y,z)
  const plain=(color,more={})=>own(new T.MeshStandardMaterial({color,roughness:.6,metalness:.05,side:T.DoubleSide,...more}))
  const skins={}
  for(const [key,[colour,kind='paint']] of Object.entries(form.skins)){
    const map=['paint','wood','dope'].includes(kind)?null:maps[kind]??=own(kind==='swirl'?polished():sheet(kind))
    skins[key]=plain(colour,{
      cloth:{map,roughness:.82},wood:{roughness:.5},paint:{roughness:.42},metal:{map,metalness:.75,roughness:.34},dope:{roughness:.46,metalness:.4},swirl:{map,metalness:.7,roughness:.36},
      ridged:{bumpMap:map,bumpScale:2.2,map,metalness:.6,roughness:.42}
    }[kind])
  }
  const basic={
    wood:plain('#8a6238'),steel:plain('#8d9499',{metalness:.7,roughness:.35}),wire:plain('#565b5e',{metalness:.5}),dark:plain('#17191a'),rubber:plain('#26272a',{roughness:.9}),
    engine:plain('#3c4042',{metalness:.6,roughness:.42}),brass:plain('#c9a24a',{metalness:.9,roughness:.28}),glass:plain('#1b2c33',{roughness:.08,metalness:.35}),
    cloth:plain('#3b3d46',{roughness:.9}),skin:plain('#c99a78',{roughness:.8}),prop:plain('#6e4524',{roughness:.35}),blade:plain('#b9bec1',{metalness:.8,roughness:.3})
  }
  const stuff=name=>typeof name==='object'?name:skins[name]||basic[name]
  const add=(geometry,name)=>{
    const material=stuff(name)
    if(!material)throw Error(id+': no skin '+name)
    if(!heaps.has(material))heaps.set(material,[])
    heaps.get(material).push(geometry)
  }
  const mirrored=(z,run)=>{for(const s of z?[1,-1]:[1])run(s)}
  function solid(points,index,uv){
    const flat=points.flatMap(p=>at(p).toArray()),g=new T.BufferGeometry()
    let volume=0
    for(let i=0;i<index.length;i+=3){
      const [a,b,c]=[0,1,2].map(k=>flat.slice(index[i+k]*3,index[i+k]*3+3))
      volume+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])
    }
    if(volume<0)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    g.setAttribute('position',new T.Float32BufferAttribute(flat,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));g.setIndex(index);g.computeVertexNormals()
    return g
  }
  const edge=([x,w,h,y,own],q,square,z=0)=>{const a=q*2*Math.PI,s=Math.sin(a),c=Math.cos(a),e=2/(own??square);return [x,y+h*Math.sign(s)*Math.abs(s)**e,z+w*Math.sign(c)*Math.abs(c)**e]}
  // Bodies, boats, floats and nacelles: rows of [x, half width, half height, height of the middle], and a fifth for its own `square`. `wrap` lays one picture around it. `parts` gives [skin, test] for a second colour, where test(x, y) is above 0.
  // The painted edge between two parts is cut through the triangles, so that it stays clean.
  const smoothed=(s,smooth)=>{
    const rows=[]
    s.forEach((a,i)=>{
      const b=s[i+1]
      if(!b)return rows.push(a)
      const before=s[i-1]||a,after=s[i+2]||b
      for(let k=0;k<smooth;k++){
        const u=k/smooth,w=b[0]-a[0]
        rows.push(a.map((v,j)=>{
          if(!j)return lerp(v,b[0],u)
          const m0=i?(b[j]-before[j])/(b[0]-before[0])*w:b[j]-v,m1=s[i+2]?(after[j]-v)/(after[0]-a[0])*w:b[j]-v,h=(2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*m1
          return j<3?Math.max(.01,Math.min(Math.max(v,b[j])*1.02,h)):h
        }))
      }
    })
    return rows
  }
  function body({s,z=0,square=2,skin,smooth=4,parts=[],shift=0,wrap,around=36}){
    const rows=smoothed(s,smooth)
    mirrored(z,side=>{
      const points=[],uv=[],index=[],n=around+1
      for(const row of rows)for(let i=0;i<=around;i++){points.push(edge(row,i/around,square,side*z+shift));uv.push([i/around*(row[1]+row[2])*3.6,row[0]])}
      if(wrap)rows.forEach((row,r)=>{
        let far=0
        const way=points.slice(r*n,r*n+n).map((p,i,all)=>far+=i&&Math.hypot(p[1]-all[i-1][1],p[2]-all[i-1][2]))
        way.forEach((w,i)=>{uv[r*n+i]=[w/far,(row[0]-rows[0][0])/(rows.at(-1)[0]-rows[0][0])]})
      })
      for(let r=0;r<rows.length-1;r++)for(let i=0;i<around;i++){const a=r*n+i;index.push(a,a+1,a+n+1,a,a+n+1,a+n)}
      for(const r of [0,rows.length-1]){
        const [x,,,y]=rows[r],m=points.push([x,y,side*z+shift])-1;uv.push([0,x])
        for(let i=0;i<around;i++){const a=r*n+i;index.push(...r?[a,a+1,m]:[a+1,a,m])}
      }
      const g=solid(points,index,uv)
      if(!parts.length)return add(g,skin)
      const flat=g.toNonIndexed(),{position,uv:maps,normal}=flat.attributes
      let faces=[]
      for(let i=0;i<position.count;i+=3)faces.push([0,1,2].map(k=>[position,maps,normal].flatMap(a=>[...a.array.slice((i+k)*a.itemSize,(i+k+1)*a.itemSize)])))
      const paint=(list,name)=>{
        if(!list.length)return
        const p=new T.BufferGeometry(),all=list.flat()
        for(const [key,from,size] of [['position',0,3],['uv',3,2],['normal',5,3]])p.setAttribute(key,new T.Float32BufferAttribute(all.flatMap(v=>v.slice(from,from+size)),size))
        p.setIndex(all.map((_,i)=>i));add(p,name)
      }
      for(const [name,inside] of parts){
        const kept=[],taken=[]
        for(const face of faces){
          const far=face.map(v=>inside(middle-v[0],v[1]))
          for(const [side,list] of [[1,taken],[-1,kept]]){
            const cut=[]
            face.forEach((v,i)=>{const w=face[(i+1)%3],a=far[i]*side,b=far[(i+1)%3]*side;if(a>=0)cut.push(v);if(a>0!==b>0&&a!==b)cut.push(v.map((n,j)=>lerp(n,w[j],a/(a-b))))})
            for(let i=1;i<cut.length-1;i++)list.push([cut[0],cut[i],cut[i+1]])
          }
        }
        paint(taken,name);faces=kept
      }
      paint(faces,skin);flat.dispose()
      g.dispose()
    })
  }
  // Wings and tails: rows of [out, front edge, depth, height]. upright: rows of [height, front edge, depth] for fins.
  const profile=[[0,0],[.012,.32],[.05,.6],[.13,.86],[.3,1],[.5,.86],[.75,.45],[1,.02]],outline=[...profile,...profile.slice(1,-1).reverse().map(([x,y])=>[x,-y*.72])]
  // `crisp` rounds the section more finely, keeps the light on top and below apart at the rear edge, for thin tails with curved outlines, and leaves the wing open in the middle, where both halves meet.
  const fine=smoothed(profile,3),sharp=[...fine,[1,-.02],...fine.slice(1,-1).reverse().map(([x,y])=>[x,-y*.72])]
  function blade({r,thick=.05,camber=.045,round=.4,skin,crisp},{upright,z=0,side=1}={}){
    if(crisp&&r.length>5)r=smoothed(r,4)
    const first=r[0][0],last=r.at(-1)[0],ring=crisp?sharp:outline,points=[],uv=[],index=[],n=ring.length
    let cuts=[]
    for(let i=0;i<=24;i++)cuts.push(lerp(first,last-round,i/24))
    for(let i=1;i<=8;i++)cuts.push(last-round+round*Math.sin(i/8*Math.PI/2))
    for(const row of r.slice(1,-1))if(row[0]<last-round)cuts.push(row[0])
    cuts.sort((a,b)=>a-b)
    if(crisp)cuts=cuts.filter((k,i)=>!i||k-cuts[i-1]>1e-3)
    for(const k of cuts){
      const row=along(r,k),over=round&&k>last-round?(k-last+round)/round:0,kept=Math.sqrt(Math.max(.003,1-over*over)),deep=row[2]*kept,front=row[1]+row[2]*(1-kept)*.42,half=(row[4]??thick)*row[2]/2*kept
      for(const [u,v] of ring){
        points.push(upright?[front+deep*u,k,z+v*half]:[front+deep*u,row[3]+v*half+camber*4*u*(1-u)*deep,side*k])
        uv.push([k,front+deep*u])
      }
    }
    for(let i=0;i<cuts.length-1;i++)for(let j=0;j<n;j++)if(!crisp||j!==fine.length-1){const a=i*n+j,b=i*n+(j+1)%n;index.push(a,b,b+n,a,b+n,a+n)}
    for(const row of crisp&&!first?[cuts.length-1]:[0,cuts.length-1])for(let j=1;j<n-1;j++)index.push(...row?[row*n,row*n+j,row*n+j+1]:[0,j+1,j])
    add(solid(points,index,uv),skin)
  }
  const bar=(a,b,r,name,sides=6,flat=1)=>{
    const from=at(a),to=at(b),way=to.clone().sub(from),g=new T.CylinderGeometry(r,r,way.length(),sides)
    if(flat!==1)g.scale(flat,1,1)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.normalize())).translate(...from.add(to).multiplyScalar(.5).toArray())
    add(g,name)
  }
  const ball=(p,r,name,scale=[1,1,1])=>add(new T.SphereGeometry(r,18,12).scale(...scale).translate(...at(p).toArray()),name)
  function propeller({x,y,z,r,blades=2,name='prop',hub=.13}){
    const wheel=new T.Group(),piece=(g,m)=>{const mesh=new T.Mesh(own(g),stuff(m));mesh.castShadow=true;wheel.add(mesh)}
    piece(new T.CylinderGeometry(hub,hub*1.1,hub*2.2,14).rotateZ(Math.PI/2),name==='prop'?'brass':'steel')
    for(let i=0;i<blades;i++){
      const points=[],index=[],cuts=10
      for(let k=0;k<=cuts;k++){
        const u=lerp(.03,1,k/cuts),half=r*.075*Math.min(1,.4+u*2.2)*Math.sqrt(Math.max(.03,1-Math.max(0,(u-.82)/.18)**2)),twist=1-u*.7,cx=Math.sin(twist)*half,cz=Math.cos(twist)*half
        points.push([cx,u*r,cz],[-cx,u*r,-cz],[cx*.1+.02*(1.2-u),u*r,cz*.1])
        if(k)for(const [a,b] of [[0,1],[1,2],[2,0]]){const p=(k-1)*3;index.push(p+a,p+b,p+3+b,p+a,p+3+b,p+3+a)}
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(index);g.computeVertexNormals();g.rotateX(i/blades*2*Math.PI+.45);piece(g,name)
    }
    wheel.position.copy(at([x,y,z]));group.add(wheel);props.push(wheel)
  }
  // kind R: cylinders in a star, open, in a ring or under a hood (`cowl`). I: in line under a hood. V: an open block with its cylinders.
  // l is the length of the housing behind it, 0 for none. push turns the engine round, so that it pushes from behind.
  function engine({x,y=0,z=0,kind='R',r=.6,l=2,prop,blades,name,push,cowl,skin,high=1,ring}){
    const d=push?-1:1
    mirrored(z,s=>{
      const Z=s*z,rows=list=>push?list.map(([a,...rest])=>[x-a,...rest]).reverse():list.map(([a,...rest])=>[x+a,...rest])
      if(kind==='R'){
        for(let i=0;i<9;i++){
          const q=i/9*2*Math.PI,c=Math.cos(q),v=Math.sin(q),X=x+d*.28
          bar([X,y+v*r*.3,Z+c*r*.3],[X,y+v*r*.95,Z+c*r*.95],r*.12,'engine',10)
          for(const k of [.55,.68,.81])bar([X,y+v*r*k,Z+c*r*k],[X,y+v*r*(k+.04),Z+c*r*(k+.04)],r*.155,'steel',10)
        }
        body({s:rows([[0,r*.12,r*.12,y],[.12,r*.34,r*.34,y],[.45,r*.36,r*.36,y]]),skin:'engine',shift:Z})
        if(cowl||ring){const long=cowl?Math.max(.8,r*1.15):.42;add(new T.LatheGeometry([[r*.9,-.02],[r*1.02,-.05],[r*1.1,.05],[r*1.12,long*.5],[r*1.06,long],[r*1.03,long],[r*1.03,.05],[r*.9,-.02]].map(p=>new T.Vector2(...p)),32).rotateZ(push?-Math.PI/2:Math.PI/2).translate(...at([x,y,Z]).toArray()),skin)}
        if(l)body({s:rows([[.42,r*.55,r*.55,y],[.75,r*.82,r*.82*high,y],[l*.6,r*.7,r*.75*high,y],[l,r*.12,r*.16,y]]),skin,square:2,shift:Z})
      }
      if(kind==='I'){
        body({s:rows([[0,r*.42,r*.5,y],[.15,r*.62,r*.8*high,y],[l*.35,r*.72,r*high,y],[l*.7,r*.6,r*.8*high,y],[l,r*.1,r*.2,y]]),skin,square:3.4,shift:Z})
        for(const out of [1,-1])for(let i=0;i<6;i++)bar([x+d*(.45+i*.2),y+r*.45*high,Z+out*r*.6],[x+d*(.55+i*.2),y+r*.5*high,Z+out*(r*.7+.1)],.035,'engine')
      }
      if(kind==='V'){
        add(new T.BoxGeometry(l,r*.7,r*.55).translate(...at([x+d*(l/2+.1),y-r*.1,Z]).toArray()),'engine')
        for(let i=0;i<4;i++)for(const out of high===1?[0]:[1,-1])bar([x+d*(.25+(i+.5)*(l-.2)/4),y+r*.2,Z+out*r*.12],[x+d*(.25+(i+.5)*(l-.2)/4),y+r*.85,Z+out*r*.55],r*.16,'steel',10)
      }
      if(prop)propeller({x:x-d*.12,y,z:Z,r:prop,blades,name,hub:Math.max(.06,r*.2)})
    })
  }
  function wheel([x,y,z,r,wide=.12,disc]){
    mirrored(z,s=>{
      add(new T.TorusGeometry(r-wide/2,wide/2,10,30).translate(...at([x,y,s*z]).toArray()),'rubber')
      if(disc)add(new T.CylinderGeometry(r-wide*.7,r-wide*.7,wide*.5,24).rotateX(Math.PI/2).translate(...at([x,y,s*z]).toArray()),disc)
      else for(let i=0;i<8;i++){const q=i/8*Math.PI;bar([x-Math.cos(q)*(r-wide),y-Math.sin(q)*(r-wide),s*z],[x+Math.cos(q)*(r-wide),y+Math.sin(q)*(r-wide),s*z],.008,'steel',4)}
      bar([x,y,s*z-.08],[x,y,s*z+.08],.035,'steel')
    })
  }
  // People for scale, 1.75 m tall: hanging in the wing, lying, sitting or standing. x and y are those of the hips.
  function person([x,y,z=0,pose='sit']){
    const p=(a,b,c=0)=>[x+a,y+b,z+c],limb=(a,b,r,name='cloth')=>{bar(a,b,r,name,8);ball(b,r,name)}
    if(pose==='lie'){limb(p(0,.12),p(-.55,.16),.16);ball(p(-.82,.3),.12,'skin');for(const s of [.12,-.12]){limb(p(0,.1,s),p(.85,.08,s),.075);limb(p(-.5,.16,s*1.5),p(-.85,.08,s*2.4),.05)}return}
    const lean=pose==='hang'?.12:0
    limb(p(0,.05),p(-lean,.5),.17);ball(p(-lean-.03,.83),.125,'skin',[1,1.2,1]);ball(p(-lean-.02,.9),.13,'dark',[1.05,.75,1.05])
    for(const s of [.13,-.13]){
      if(pose==='sit'){limb(p(0,.02,s),p(-.45,.05,s),.085);limb(p(-.45,.05,s),p(-.6,-.4,s),.065)}
      else{limb(p(0,0,s),p(pose==='hang'?-.12:0,-.45,s),.085);limb(p(pose==='hang'?-.12:0,-.45,s),p(pose==='hang'?.15:0,-.88,s),.065)}
      if(pose==='hang'){limb(p(-lean,.5,s*1.7),p(-.1,.32,s*3.4),.05);limb(p(-.1,.32,s*3.4),p(-.42,.38,s*2.6),.045)}
      else{limb(p(0,.48,s*1.6),p(-.15,.2,s*2),.055);limb(p(-.15,.2,s*2),p(-.45,.28,s*1.3),.045)}
    }
  }
  // What lies on the side of a body follows its curve: half width at x and y of body number `of`.
  const shells=(form.bodies||[]).map(b=>smoothed(b.s,b.smooth??4))
  const flank=(of,X,Y)=>{const [,W,H,mid,square=form.bodies[of].square??2]=along(shells[of],X),k=Math.min(.999,Math.abs(Y-mid)/H);return W*(1-k**square)**(1/square)}
  // flank.side is set while something lies on one side only.
  flank.side=0
  function patch(of,points,index,far,name){
    for(const side of flank.side?[flank.side]:[1,-1]){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,y])=>at([x,y,side*(flank(of,x,y)+far)]).toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(points.flat(),2))
      g.setIndex(side>0?index.toReversed():index);g.computeVertexNormals();add(g,name)
    }
  }
  const field=(many,high,place)=>{
    const points=[],index=[]
    for(let i=0;i<=many;i++)for(let j=0;j<=high;j++){points.push(place(i/many,j/high));if(i&&j){const a=(i-1)*(high+1)+j-1,b=a+high+1;index.push(a,b,b+1,a,b+1,a+1)}}
    return [points,index]
  }
  // Windows and doors: {of: number of the body, x, y, n, step, w, h}. `round` makes portholes.
  function windows({of=0,x,y,n=1,step=.8,w=.4,h=.4,round,name='glass',frame='steel'}){
    for(let i=0;i<n;i++)for(const [grow,far,m] of [[.035,.012,frame],[0,.024,name]]){
      const X=x+i*step,a=w/2+grow,b=h/2+grow
      patch(of,...field(round?16:4,round?3:5,(u,v)=>round?[X+Math.cos(u*2*Math.PI)*a*v,y+Math.sin(u*2*Math.PI)*b*v]:[X+(u*2-1)*a,y+(v*2-1)*b]),far,m)
    }
  }
  // A painted line along the body from x to `to`: {x, to, y, h, skin}.
  const line=({of=0,x,to,y,h,skin})=>patch(of,...field(60,2,(u,v)=>[lerp(x,to,u),(typeof y==='function'?y(lerp(x,to,u)):y)+(v-.5)*h]),.01,skin)
  // Letters on the side of the body, or with `wing` on the wing from above and below, read from behind the aircraft.
  function letters({text,x,y=0,h,z=0,of=0,wing,colour='#17191a',fin}){
    const c=document.createElement('canvas'),d=c.getContext('2d'),font='700 160px "Arial Narrow",Arial,sans-serif'
    d.font=font;c.width=Math.ceil(d.measureText(text).width)+16;c.height=176;d.font=font;d.fillStyle=colour;d.textBaseline='middle';d.textAlign='center';d.fillText(text,c.width/2,92)
    const map=own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    const material=own(new T.MeshStandardMaterial({map,transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})),long=h*c.width/c.height
    const put=(g,p)=>{const mesh=new T.Mesh(own(g),material);mesh.position.copy(at(p));group.add(mesh)}
    if(wing!==undefined){
      const {r,thick=.05,camber=.045}=form.wings[wing],row=along(r,z),mid=row[1]+row[2]*.5
      mirrored(z,s=>put(new T.PlaneGeometry(long,h).rotateX(-Math.PI/2).rotateY(-Math.PI/2),[mid,row[3]+(row[4]??thick)*row[2]/2+camber*row[2]+.03,s*z]))
      return
    }
    for(const side of [1,-1]){
      let out=fin
      if(out===undefined){out=Math.max(...[-1,-.5,0,.5,1].flatMap(e=>[-.4,0,.4].map(v=>flank(of,x+e*long/2,y+v*h))))}
      put(new T.PlaneGeometry(long,h).rotateY(side>0?0:Math.PI),[x,y,side*(out+.03)])
    }
  }
  // Two wings one above the other with their struts and crossed wires. bays: distances from the middle at which struts stand.
  function cell({lower,upper,bays,front=.12,rear=.75,r=.03,name='wood',wires=true}){
    const [a,b]=[form.wings[lower],form.wings[upper]],point=(wing,z,k)=>{const row=along(wing.r,z);return [row[1]+row[2]*k,row[3],z]}
    const turn=([x,y,z],s)=>[x,y,s*z]
    bays.forEach((z,i)=>mirrored(z,s=>{
      for(const k of [front,rear]){
        bar(turn(point(a,z,k),s),turn(point(b,z,k),s),r,name,8,1.7)
        const next=bays[i+1]
        if(wires&&next!==undefined){bar(turn(point(a,z,k),s),turn(point(b,next,k),s),.007,'wire',4);bar(turn(point(b,z,k),s),turn(point(a,next,k),s),.007,'wire',4)}
      }
      if(wires)bar(turn(point(a,z,front),s),turn(point(b,z,rear),s),.007,'wire',4)
    }))
  }
  // An open frame of four bars with frames between them, from [x, half width, half height, height] to another.
  function truss({from,to,n=6,r=.022,name='wood'}){
    const corner=(k,i)=>{const [x,w,h,y]=from.map((v,j)=>lerp(v,to[j],k));return [x,y+(i<2?h:-h),i%3?w:-w]}
    for(let i=0;i<4;i++)bar(corner(0,i),corner(1,i),r,name)
    for(let k=1;k<=n;k++)for(let i=0;i<4;i++){bar(corner(k/n,i),corner(k/n,(i+1)%4),r*.8,name);bar(corner((k-1)/n,i),corner(k/n,(i+1)%4),.006,'wire',4)}
  }
  for(const b of form.bodies||[])body(b)
  for(const w of form.wings||[])for(const side of [1,-1])blade(w,{side})
  for(const f of form.fins||[])mirrored(f.z,s=>blade({camber:0,thick:.07,...f,r:f.s},{upright:true,z:s*(f.z||0)}))
  for(const e of form.engines||[])engine(e)
  for(const [x,y,z,r,blades=2,name='prop'] of form.props||[])mirrored(z,s=>propeller({x,y,z:s*z,r,blades,name}))
  for(const [x,y,z,long,wide,high,skin] of form.spats||[])mirrored(z,s=>ball([x,y,s*z],1,skin,[long,high,wide]))
  for(const c of form.cells||[])cell(c)
  for(const c of form.trusses||[])truss(c)
  // Struts and wires: [x, y, z, x, y, z, radius, material], on both sides unless both ends lie in the middle.
  for(const [a,b,c,d,e,f,r=.03,name='steel'] of form.struts||[])mirrored(c||f,s=>bar([a,b,s*c],[d,e,s*f],r,name,8,r>.02?1.6:1))
  for(const [a,b,c,d,e,f] of form.wires||[])mirrored(c||f,s=>bar([a,b,s*c],[d,e,s*f],.007,'wire',4))
  for(const {p,z=0,r=.03,name='wood'} of form.tubes||[])mirrored(z,s=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(([x,y])=>at([x,y,s*z]))),40,r,8),name))
  for(const w of form.wheels||[])wheel(w)
  for(const p of form.people||[])person(p)
  for(const l of form.lines||[])line(l)
  for(const w of form.windows||[])windows(w)
  // Open cockpits: a dark hollow with a padded rim and a small screen.
  for(const [x,y,z,long,wide,screen=.22] of form.cockpits||[]){
    add(new T.CylinderGeometry(1,1,.02,28).scale(long/2,1,wide/2).translate(...at([x,y,z]).toArray()),'dark')
    add(new T.TorusGeometry(1,.09,8,32).rotateX(Math.PI/2).scale(long/2,.5,wide/2).translate(...at([x,y,z]).toArray()),'cloth')
    if(screen)add(new T.CylinderGeometry(wide*.42,wide*.5,screen,16,1,true,Math.PI*.25-Math.PI/4+.4,Math.PI-.8).translate(...at([x-long*.35,y+screen/2,z]).toArray()),'glass')
  }
  for(const l of form.letters||[])letters(l)
  special[id]?.({add,at,bar,ball,own,plain,group,props,form,patch,field,flank,along,shells,section:sharp})
  for(const [material,list] of heaps){
    const g=own(mergeGeometries(list));for(const part of list)part.dispose()
    const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  }
  // The stage lifts the nose by 3 degrees. The post leans against that, so that it stands upright on its foot.
  // The post of the stand reaches up between the wheels or floats to the body.
  const box=new T.Box3().setFromObject(group),belly=box.min.y,size=Math.max(span,L)
  if(form.hold>belly){const post=new T.Mesh(own(new T.CylinderGeometry(size*.0065,size*.0065,form.hold-belly,20)),basic.brass);const y=(form.hold+belly)/2,lift=Math.PI/60;post.rotation.z=-lift;post.position.set(y*Math.sin(lift),y*Math.cos(lift),0);group.add(post)}
  return {group,props,length:L,span,belly,box,dispose(){for(const thing of trash)thing.dispose()}}
}
