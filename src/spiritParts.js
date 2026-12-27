import * as T from 'three'
import {merged,stamped,start} from './partMarks.js'

// What only the Spirit of St. Louis has, for src/earlyPlaneDetails.js: the Wright Whirlwind, the steel propeller with its spinner, the wide undercarriage,
// the lettering, the door, the skylight, the periscope and the instruments that stand in the wind. Its body, wing and tail are in src/earlyPlaneForms.js.
// Measured from the drawing Ryan_NYP.svg of Wikimedia Commons and from photographs of 1927 and of the museum in Washington. x counts from the nose, z to starboard.
// It is shown as on the day of the flight, so the flags of the countries it visited later are missing on the cowling.

/** Polished aluminium: rows of small overlapping circles, each with the bright and dark fans that a turning brush leaves. */
export function swirls(){
  const make=(w,h)=>{const c=Object.assign(document.createElement('canvas'),{width:w,height:h});return [c,c.getContext('2d')]}
  const [canvas,c]=make(1536,512),r=13
  c.fillStyle='#b9b7ae';c.fillRect(0,0,1536,512)
  const stamps=[0,1,2].map(k=>{
    const [stamp,s]=make(r*2+2,r*2+2),fans=20
    for(let i=0;i<fans;i++){
      const a=i/fans*2*Math.PI,l=Math.round(184+20*Math.cos(2*a-.8-k*.35))
      s.fillStyle=`rgb(${l},${l-2},${l-11})`;s.beginPath();s.moveTo(r+1,r+1);s.arc(r+1,r+1,r,a-.02,a+2*Math.PI/fans+.02);s.closePath();s.fill()
    }
    s.strokeStyle='rgba(70,66,54,.16)';s.lineWidth=1;s.beginPath();s.arc(r+1,r+1,r-.6,0,2*Math.PI);s.stroke()
    return stamp
  })
  for(let j=0;j*18<540;j++)for(let i=-1;i*19.2<1560;i++)c.drawImage(stamps[((i+80)%80*5+j*7)%3],i*19.2+(j%2)*9.6-r,j*18-r)
  return canvas
}
// The painted name, as strokes of a broad brush. Every letter stands on 0 and is 100 high, with curls as on the cowling.
const letter={
  S:[62,'M56 78C50 96 14 100 12 74C10 52 58 56 56 28C54 2 14 0 9 22','o18 26','o50 76'],
  p:[58,'M4 62C10 66 14 60 14 50L14 -26','M14 40C20 74 52 70 50 34C48 2 22 0 15 20'],
  i:[26,'M4 60C10 64 14 58 14 50L14 12C14 4 18 2 24 6','o13 84'],
  r:[42,'M4 62C10 66 14 60 14 50L14 2','M14 38C18 60 30 68 38 58','o36 55'],
  t:[40,'M16 92L16 16C16 2 26 0 36 8','M2 64L34 64'],
  o:[54,'M27 63C4 63 4 3 27 3C50 3 50 63 27 63'],
  f:[36,'M34 88C24 98 15 90 15 76L15 2','M2 60L30 60'],
  '.':[20,'o9 7'],
  L:[54,'M12 94L12 8L48 8'],
  u:[56,'M10 64L10 24C10 0 42 0 42 26L42 64','M42 26L42 2'],
  s:[46,'M38 50C34 66 8 66 9 47C10 32 40 38 39 18C38 0 10 0 6 15']
}
function brush(c,text,x,y,size,{weight=15,turn=0,gap=6,wide=1}={}){
  c.save();c.translate(x,y);c.rotate(turn);c.scale(size/100*wide,-size/100);c.lineWidth=weight;c.lineCap='round';c.lineJoin='round'
  let at=0
  for(const sign of text){
    const [advance,...strokes]=letter[sign]
    for(const line of strokes){
      const n=line.match(/-?[\d.]+/g).map(Number)
      c.beginPath()
      if(line[0]==='o'){c.arc(at+n[0],n[1],weight*.66,0,2*Math.PI);c.fill();continue}
      let k=0
      for(const step of line.match(/[MLC]/g)){
        const p=n.slice(k,k+=step==='C'?6:2).map((v,i)=>i%2?v:v+at)
        if(step==='M')c.moveTo(...p);else if(step==='L')c.lineTo(...p);else c.bezierCurveTo(...p)
      }
      c.stroke()
    }
    at+=advance+gap
  }
  c.restore()
}
export const widthOf=(text,gap=6)=>[...text].reduce((sum,sign)=>sum+letter[sign][0]+gap,-gap)

export function spiritParts({add,at,bar,ball,own,plain,group,props,form,patch,field,flank,along,shells,section}){
  const both=run=>{for(const s of [1,-1])run(s)}
  const black=plain('#1b1d1f',{metalness:.35,roughness:.45}),fin=plain('#45484a',{metalness:.55,roughness:.5}),pipe=plain('#3a3633',{metalness:.45,roughness:.6}),rod=plain('#2b2d2f',{metalness:.55,roughness:.4})
  const dope='dope',seam=plain('#74787a',{roughness:.7}),cord=plain('#4b4c4b',{roughness:.9})
  const wing=form.wings[0].r[0],[,LE,chord,high]=wing,{thick,camber}=form.wings[0]
  /** A strut with the section of a drop, its depth along the aircraft. deep may differ at both ends. */
  function foil(a,b,deep,wide,name,far=deep){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),n=new T.Vector3().subVectors(B,A).cross(new T.Vector3(1,0,0)).normalize(),points=[],index=[],m=14
    for(const [end,d] of [[A,deep],[B,far]])for(let i=0;i<m;i++){
      const q=i/m*2*Math.PI,u=Math.cos(q),across=Math.sin(q)*wide/2*(u<0?1:1-u*u*.35)*(d/deep)**.5
      points.push(at([end.x+u*d/2,end.y+n.y*across,end.z+n.z*across]).toArray())
    }
    for(let i=0;i<m;i++){const j=(i+1)%m;index.push(i,j,m+j,i,m+j,m+i)}
    for(let i=1;i<m-1;i++)index.push(0,i+1,i,m,m+i,m+i+1)
    mesh(points,index,name)
  }
  /** Adds triangles whose winding may be either way: they are turned so that the volume is positive. */
  function mesh(points,index,name,uv){
    let volume=0
    for(let i=0;i<index.length;i+=3){const [a,b,c]=[0,1,2].map(k=>points[index[i+k]]);volume+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])}
    if(volume<0)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv||points.flatMap(()=>[0,0]),2));g.setIndex(index);g.computeVertexNormals()
    if(!name)return g
    add(g,name)
  }
  const tube=(list,r,name,sides=8,steps=14)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(list.map(p=>at(p))),steps,r,sides),name)

  start('engine')
  // The nine cylinders of the Whirlwind, one of them straight down, each with its fins, two rocker boxes, two rods in front and a stub of exhaust behind.
  for(let i=0;i<9;i++){
    const q=-Math.PI/2+i/9*2*Math.PI,c=Math.cos(q),s=Math.sin(q),X=.625,p=(x,out,side=0)=>[x,s*out+c*side,c*out-s*side]
    bar(p(X,.24),p(X,.5),.056,black,16)
    for(let k=0;k<10;k++)bar(p(X,.335+k*.0165),p(X,.341+k*.0165),k>6?.086:.078,fin,18)
    for(const e of [1,-1]){
      const lid=p(X-.01,.535,e*.075)
      bar(p(X,.47,e*.04),lid,.03,black,10)
      const box=new T.CapsuleGeometry(.029,.125,5,12).rotateZ(Math.PI/2).translate(...at(lid).toArray());add(box,black)
      bar(p(.505,.27,e*.05),p(.545,.52,e*.075),.0125,rod,8)
      ball(p(.59,.468,e*.088),.009,'brass');bar(p(.585,.455,e*.085),p(.575,.41,e*.1),.008,'steel',6)
    }
    tube([p(X+.03,.47,-.035),p(X+.1,.5,-.045),p(X+.17,.475,-.045),p(X+.27,.47,-.045)],.024,pipe,10)
    tube([p(X+.03,.45,.04),p(X+.09,.44,.05),p(X+.12,.39,.05),p(X+.12,.33,.04)],.021,black,8)
  }

  start('airscrew')
  // Spinner and propeller turn together. The blades of steel are broad in the middle, with a round neck and less and less pitch towards the tip.
  const wheel=new T.Group(),shine=plain('#c4c8ca',{metalness:.85,roughness:.32}),blade=plain('#c9cdcf',{metalness:.85,roughness:.27}),axis=.244
  const turned=new Map(),turning=(g,m)=>{if(!turned.has(m))turned.set(m,[]);turned.get(m).push(stamped(g))}
  const lathe=list=>new T.LatheGeometry(list.map(([x,r])=>new T.Vector2(r,x-axis)),40).rotateZ(Math.PI/2)
  turning(lathe([[.318,.001],[.318,.262],[.25,.24],[.177,.208]].reverse()),shine);turning(lathe([[0,.001],[.004,.03],[.02,.066],[.055,.112],[.105,.16],[.172,.205],[.177,.201]]),shine)
  turning(new T.TorusGeometry(.2065,.0022,6,48).rotateY(Math.PI/2).translate(axis-.175,0,0),rod)
  for(const [x,r,n] of [[.19,.215,18],[.3,.257,26],[.16,.198,10]])for(let i=0;i<n;i++){const q=(i+.5)/n*2*Math.PI;turning(new T.SphereGeometry(.0052,6,4).translate(axis-x,Math.sin(q)*r,Math.cos(q)*r),rod)}
  for(const s of [1,-1]){
    const points=[],index=[],m=16,rows=[[.12,.05,.046,.9],[.24,.052,.044,.85],[.32,.075,.034,.75],[.45,.118,.027,.62],[.6,.148,.022,.5],[.78,.157,.017,.4],[.95,.146,.013,.33],[1.12,.115,.01,.28],[1.24,.078,.007,.25],[1.3,.046,.005,.24],[1.333,.012,.003,.24]]
    for(let k=0;k<=40;k++){
      const [R,wide,deep,turn]=along(rows,.12+(1.333-.12)*Math.sin(k/40*Math.PI/2))
      for(let i=0;i<m;i++){
        const q=i/m*2*Math.PI,u=Math.cos(q)*wide/2*(R<.24?1:1.12),v=Math.sin(q)*deep*(R>.32&&Math.sin(q)<0?.35:1)*(R<.24?1:.8)
        points.push([Math.cos(turn)*v+Math.sin(turn)*u,s*R,s*(Math.cos(turn)*u-Math.sin(turn)*v)])
      }
      if(k)for(let i=0;i<m;i++){const a=(k-1)*m+i,b=(k-1)*m+(i+1)%m;index.push(a,b,b+m,a,b+m,a+m)}
    }
    for(let i=1;i<m-1;i++)index.push(0,i+1,i,40*m,40*m+i,40*m+i+1)
    turning(mesh(points,index),blade)
    turning(new T.CylinderGeometry(.062,.068,.02,24).scale(1.15,1,1).translate(0,s*.236,0),rod)
  }
  for(const [m,list] of turned){const part=new T.Mesh(own(merged(list)),m);for(const g of list)g.dispose();part.castShadow=true;wheel.add(part)}
  wheel.rotation.x=.52;wheel.position.copy(at([axis,0,0]));group.add(wheel);props.push(wheel)
  add(new T.CylinderGeometry(.245,.245,.03,32).rotateZ(Math.PI/2).translate(...at([.322,0,0]).toArray()),'dark')

  start('struts')
  // Struts of the wing and the undercarriage. The front strut of the wing meets the leg of the wheel far out, and the leg springs inside its broad housing.
  const outer=3.915,under=high-.012,node=[1.93,-.3,1.317]
  both(s=>{
    const m=([x,y,z])=>[x,y,s*z],strut=(a,b,deep,wide,name=dope,far)=>foil(m(a),m(b),deep,wide,name,far)
    strut([1.915,under-.03,outer-.02],node,.25,.062);strut([2.84,under-.03,outer-.02],[2.84,-.6,.49],.2,.055)
    for(const [x,deep] of [[1.915,.25],[2.84,.2]])strut([x,under+.02,outer+.09],[x,under-.075,outer-.13],deep*1.7,.13,dope,deep*1.02)
    strut(node,[1.9,-.585,.49],.075,.045);strut(node,[1.8,.6,.49],.1,.05);strut([1.8,.52,.55],[1.8,.63,.47],.12,.07,dope,.2);strut([2.08,-.45,1.31],[2.47,-.61,.49],.05,.035)
    start('gear')
    strut([1.932,-.262,1.319],[1.932,-.89,1.285],.376,.12);strut([1.9,-.88,1.285],[1.862,-1.2,1.262],.08,.05)
    strut([1.862,-1.195,1.262],[1.87,-.595,.49],.085,.05);strut([1.875,-1.185,1.255],[2.46,-.605,.49],.11,.05)
    for(const y of [-.62,-.78])for(const x of [1.86,2])ball(m([x,y,1.363]),.008,rod)
    // Wheels lean outwards at the top. Their covers of cloth are laced to the tyre, with a hole for the valve.
    const lean=g=>g.rotateX(s*.187).translate(...at([1.857,-1.235,s*1.417]).toArray())
    add(lean(new T.TorusGeometry(.311,.067,16,56)),'rubber')
    for(const e of [1,-1]){
      const cover=new T.LatheGeometry([[.001,.078],[.1,.077],[.2,.074],[.27,.071],[.297,.066]].map(p=>new T.Vector2(...p)),48).rotateX(Math.PI/2)
      if(e<0)cover.rotateY(Math.PI);add(lean(cover),dope)
      for(let i=0;i<56;i++){const q=i/56*2*Math.PI;add(lean(new T.BoxGeometry(.026,.0045,.004).rotateY(-.12).translate(.283,0,.0715).rotateZ(q+(i%2?.018:-.018)).rotateY(e<0?Math.PI:0)),cord)}
      add(lean(new T.CylinderGeometry(.024,.024,.004,16).rotateX(Math.PI/2).translate(.03,-.215,e*.0735)),'dark')
      add(lean(new T.TorusGeometry(.05,.005,6,28).translate(0,0,e*.078)),dope)
    }
    add(lean(new T.SphereGeometry(1,18,12).scale(.072,.026,.034).translate(-.022,0,s*.084)),dope)
    start('struts')
    // The tail stands on two struts on each side.
    strut([6.93,-.07,.13],[6.93,.44,.88],.045,.024);strut([7.55,.01,.05],[7.55,.44,.88],.045,.024)
    bar(m([6.53,.44,.19]),m([7.69,.62,.035]),.004,'wire',5);bar(m([6.71,.38,.17]),m([7.6,.36,.1]),.004,'wire',5);bar(m([7.68,.53,.03]),m([7.68,.66,.075]),.01,'steel',6)
  })

  start('gear')
  // The tail skid with its sleeve and shoe.
  bar([6.9,-.08,0],[7.07,-.21,0],.02,'steel',10);bar([7.03,-.19,0],[7.28,-.35,0],.04,dope,16);bar([7.02,-.1,0],[7.17,-.06,0],.012,'steel',8);bar([7.26,-.34,0],[7.36,-.385,0],.024,'steel',10);foil([7.35,-.392,-.045],[7.35,-.392,.045],.17,.018,'steel')

  // Points on the wing and on the back of the body, for all that lies on them.
  const surface=(x,top)=>{
    const u=Math.min(1,Math.max(0,(x-LE)/chord)),half=(section.length+1)/2,side=top?section.slice(0,half):[section[0],...section.slice(half).toReversed()]
    const i=Math.max(1,side.findIndex(p=>p[0]>=u)),[a,b]=[side[i-1],side[i]],v=a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])
    let y=0
    // The skin is flat between two points of the outline, and so must be what lies on it.
    for(const [p,k] of [[a,(b[0]-u)/(b[0]-a[0])],[b,(u-a[0])/(b[0]-a[0])]])y+=k*camber*4*p[0]*(1-p[0])*chord
    return high+v*thick*chord/2+y
  }
  const back=(x,z)=>{const [,W,H,mid,square]=along(shells[1],x);return mid+H*(1-Math.min(.999,Math.abs(z)/W)**square)**(1/square)}
  const roof=(x,z)=>x<LE+chord-.004?Math.max(surface(x,true),back(x,z)):back(x,z)
  /** A sheet over a net of points. up says to which side it looks. */
  function net(many,high,place,name,uv){
    const [points,index]=field(many,high,(u,v)=>[u,v]),spots=points.map(([u,v])=>at(place(u,v)).toArray()),g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(spots.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute((uv?points:points.map(()=>[0,0])).flat(),2));g.setIndex(index);g.computeVertexNormals()
    return name?add(g,name):g
  }
  // A line along the wing or across it, above or below.
  const scratch=(x0,z0,x1,z1,top,w=.012,name=seam)=>{const e=top?.003:-.003,flat=x0===x1;net(flat?2:24,1,(u,v)=>{const x=x0+(x1-x0)*u+(flat?(v-.5)*w:0),z=z0+(z1-z0)*u+(flat?0:(v-.5)*w);return [x,surface(x,top)+e,z]},name)}
  start('wing')
  both(s=>{
    for(const top of [true,false]){
      // The ailerons sit well inside the tips, so that they strain the long wing less.
      scratch(3.27,s*4.35,3.27,s*6.2,top);for(const z of [4.35,6.2])scratch(3.27,s*z,3.645,s*z,top)
      scratch(LE+.376,s*.02,LE+.376,s*6.74,top,.008)
    }
    for(const z of [4.75,5.8])foil([3.24,surface(3.24,false)-.02,s*z-.012],[3.24,surface(3.24,false)-.02,s*z+.012],.09,.05,dope)
  })
  start('windows')
  // The skylight above the seat, with three panes in the wing and behind it.
  const light=(u,v,far)=>{const x=2.87+.97*u,z=(v-.5)*2*(.235-.045*u);return [x,roof(x,z)+far,z]}
  net(30,8,(u,v)=>light(u,v,.006),'glass')
  for(const u of [0,.31,.67,1])net(2,8,(a,v)=>light(Math.min(1,Math.max(0,u+(a-.5)*.024)),v,.011),dope)
  for(const v of [0,1])net(30,1,(u,b)=>light(u,v+(b-.5)*.05,.011),dope)
  start('wing')
  // Vents of the tanks in the wing, bent into the wind.
  for(const [z,tall] of [[.58,.09],[-.17,.12],[-.57,.09]]){const x=2.08,y=surface(x,true);tube([[x,y-.01,z],[x,y+tall*.7,z],[x-.01,y+tall*.95,z],[x-.045,y+tall,z]],.009,'steel',8)}
  // The tube for the air speed stands before the port wing.
  bar([LE+.03,high-.02,-outer],[.76,high-.02,-outer],.011,'steel',8);bar([.76,high-.02,-outer],[.62,high-.02,-outer],.005,'steel',6)
  start('fuselage')
  // The windmill of the earth inductor compass on the back.
  {
    const x=4.69,y=back(x,0);bar([x,y-.01,0],[x,y+.2,0],.016,'steel',10);bar([x,y+.2,0],[x,y+.235,0],.022,rod,12)
    for(let i=0;i<4;i++){const q=i*Math.PI/2+.4,p=[x+Math.cos(q)*.062,y+.225,Math.sin(q)*.062];bar([x,y+.225,0],p,.004,'steel',6);ball(p,.019,'steel',[1,1,1])}
  }

  // On the sides: the laced stringers under the cloth, the joints of the sheets, the vents of the cowling and the grip for lifting the tail.
  const strip=(of,list,w,name,far=of?.004:.008)=>{
    for(let i=1;i<list.length;i++){
      const [a,b]=[list[i-1],list[i]],[dx,dy]=[b[0]-a[0],b[1]-a[1]],long=Math.hypot(dx,dy),n=[-dy/long*w/2,dx/long*w/2]
      patch(of,...field(Math.max(2,Math.ceil(long*8)),1,(u,v)=>[a[0]+dx*u+n[0]*(v*2-1),a[1]+dy*u+n[1]*(v*2-1)]),far,name)
    }
  }
  const ridge=plain('#878b8c',{metalness:.25,roughness:.5})
  for(const list of [[[1.78,.345],[4.38,.338],[7.4,.33]],[[1.78,.032],[2.04,.038],[4.38,.104],[7.4,.192]],[[1.78,-.33],[2.12,-.317],[4.38,-.153],[7.4,.087]]])strip(1,list,.011,ridge,.003)
  strip(0,[[.86,-.052],[1.71,-.1]],.007,seam);strip(0,[[.86,.3],[1.15,.37],[1.4,.46],[1.6,.55]],.007,seam);strip(0,[[1.7,-.52],[1.7,.55]],.012,seam);strip(0,[[.84,-.3],[.84,.3]],.007,seam)
  for(const [x,y] of [[.93,.2],[.98,-.2],[1.06,-.3],[.9,-.17]])strip(0,[[x,y-.055],[x+.012,y+.055]],.014,'dark',.006)
  for(const [y,k] of [[-.05,1],[-.15,-1]])for(let i=0;i<3;i++)strip(0,[[.385+i*.03,y-.035],[.4+i*.03+k*.006,y+.025]],.007,'dark',.006)
  strip(1,[[6.11,-.075],[6.28,-.055],[6.28,.01],[6.11,-.005],[6.11,-.075]],.012,ridge,.006);strip(1,[[6.15,-.045],[6.24,-.034]],.035,'dark',.007)
  const one=(side,run)=>{const kept=flank.side;flank.side=side;try{run()}finally{flank.side=kept}}
  // The door is on the starboard side only: high at the seat and running to a point at the strut.
  start('door')
  one(1,()=>{strip(1,[[2.955,.6],[2.955,-.54],[3.05,-.54],[3.56,.1],[3.56,.6]],.012,seam,.006);const z=flank(1,3.47,.06);foil([3.47,.045,z+.012],[3.47,.075,z+.012],.075,.03,'steel')})
  start('cockpit')
  // The periscope looks out on the port side, at the front of the window.
  {
    const [x,y]=[2.99,.5],z=-flank(1,x,y),box=(l,h,d,p,name)=>add(new T.BoxGeometry(l,h,d).translate(...at(p).toArray()),name)
    box(.12,.12,.12,[x,y,z-.05],dope);box(.006,.085,.085,[x-.062,y,z-.055],'glass')
  }
  start('fuselage')
  // Two tubes for flares under the body.
  both(s=>{const [,,H,mid]=along(shells[1],4.25);bar([4.25,mid-H+.02,s*.07],[4.27,mid-H-.07,s*.07],.042,rod,16);bar([4.27,mid-H-.068,s*.07],[4.27,mid-H-.072,s*.07],.034,'dark',16)})

  start()
  // Lettering on sheets that follow the metal and the cloth.
  const paper=(w,h,draw)=>{
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h}),d=c.getContext('2d');d.fillStyle=d.strokeStyle='#191a1b';draw(d)
    const map=own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    return own(new T.MeshStandardMaterial({map,transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide}))
  }
  const lay=(g,m)=>group.add(new T.Mesh(own(g),m))
  both(s=>{
    // On both sides the name is read from left to right, and it falls a little towards the nose.
    const name=paper(1024,512,c=>{
      const line=(text,x,y,size,o)=>brush(c,text,x-widthOf(text)*size*o.wide/200,y,size,o)
      line('Spirit',s>0?500:490,166,150,{turn:s*.045,weight:17,wide:1.75});line('of',s>0?545:525,274,72,{weight:15,wide:1.35});line('St.Louis',512,440,156,{turn:s*.012,weight:20,wide:1.42})
    })
    lay(net(24,14,(u,v)=>{const x=s>0?1.665-.79*u:.875+.79*u,y=-.045+.395*v;return [x,y,s*(flank(0,x,y)+.007)]},'',true),name)
  })
  // The registration is on the right wing from above and under the left one, with the tops of its signs to the front.
  const sign=paper(1280,640,c=>{
    c.lineWidth=74;c.lineCap='butt';c.lineJoin='miter';c.miterLimit=3
    const shape=(...p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()},bar=(x,w=74)=>c.fillRect(x,20,w,600)
    bar(20);bar(226);shape([20,20],[106,20],[300,620],[214,620])
    c.fillRect(326,283,80,74);shape([428,20],[516,20],[716,620],[628,620]);shape([628,20],[716,20],[516,620],[428,620]);c.fillRect(738,283,80,74)
    c.beginPath();c.moveTo(877,205);c.lineTo(877,140);c.bezierCurveTo(877,30,1025,30,1025,140);c.lineTo(1025,215);c.bezierCurveTo(1025,300,877,430,877,583);c.lineTo(1062,583);c.stroke()
    bar(1090);bar(1190)
  })
  for(const [s,top] of [[1,true],[-1,false]])lay(net(20,36,(u,v)=>{const x=3.4-1.55*v,z=s*(4+2.7*u);return [x,surface(x,top)+(top?.006:-.006),z]},'',true),sign)
}
