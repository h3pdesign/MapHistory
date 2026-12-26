import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Tools for the models of soldiers, tanks and cannons. x points forward, y up, z to the right hand, all in metres.
const finishes={cloth:{roughness:.94},leather:{roughness:.6},metal:{metalness:.82,roughness:.34},iron:{metalness:.6,roughness:.55},paint:{roughness:.72,metalness:.08},wood:{roughness:.62},skin:{roughness:.68},fur:{roughness:1},rubber:{roughness:.88}}
const v=p=>p.isVector3?p.clone():new T.Vector3(...p)
/** A seeded row of numbers, so that a model looks the same each time. */
export const dice=seed=>{let s=seed;return ()=>(s=(s*16807)%2147483647)/2147483647}

/** Paint with patches of other colours, brush marks and dust, as a sheet of 4 m by 4 m that repeats. */
function camouflage([base,...patches],seed=7){
  const size=512,canvas=Object.assign(document.createElement('canvas'),{width:size,height:size}),c=canvas.getContext('2d'),roll=dice(seed)
  c.fillStyle=base;c.fillRect(0,0,size,size)
  const everywhere=draw=>{for(const x of [-size,0,size])for(const y of [-size,0,size]){c.save();c.translate(x,y);draw();c.restore()}}
  patches.forEach(colour=>{
    for(let i=0;i<5;i++){
      const x=roll()*size,y=roll()*size,turn=roll()*6,points=Array.from({length:9},(_,k)=>{const a=k/9*Math.PI*2,r=(.5+roll()*.7)*size*.15;return [Math.cos(a)*r*1.9,Math.sin(a)*r*.8]})
      everywhere(()=>{c.translate(x,y);c.rotate(turn);c.beginPath();points.forEach((p,k)=>{const q=points[(k+1)%9],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];k?c.quadraticCurveTo(...p,...m):c.moveTo(...m)});c.quadraticCurveTo(...points[0],(points[0][0]+points[1][0])/2,(points[0][1]+points[1][1])/2);c.fillStyle=colour;c.filter='blur(3px)';c.fill();c.filter='none'})
    }
  })
  for(let i=0;i<900;i++){c.fillStyle=roll()>.5?'#ffffff':'#1a1408';c.globalAlpha=.012+roll()*.03;c.fillRect(roll()*size,roll()*size,2+roll()*26,1+roll()*7)}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
  return map
}

/** fine below 1 draws round shapes with fewer sides, for models that are only seen small. */
export function landKit(fine=1){
  const sides=n=>fine<1?Math.max(6,Math.round(n*fine)):n
  const bins=new Map(),trash=[]
  let place=new T.Matrix4()
  /** Draws with another origin: at a place, turned by angles around x, y and z. */
  function at(position,[a=0,b=0,c=0]=[],draw,scale=1){
    const before=place
    place=before.clone().multiply(new T.Matrix4().compose(v(position),new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YZX')),new T.Vector3(...[scale].flat().length===3?scale:[scale,scale,scale])))
    draw()
    place=before
  }
  /** look is [colour, finish]; a list of colours is camouflage paint. */
  function add(geometry,[colour,finish='cloth']){
    let g=geometry.index?geometry.toNonIndexed():geometry
    if(g!==geometry)geometry.dispose()
    g.applyMatrix4(place)
    const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2)
    for(let i=0;i<p.count;i++){
      const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
      uv[i*2]=(x>y&&x>z?p.getZ(i):p.getX(i))/4;uv[i*2+1]=(y>x&&y>z?p.getZ(i):p.getY(i))/4
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2))
    for(const name of Object.keys(g.attributes))if(!['position','normal','uv'].includes(name))g.deleteAttribute(name)
    const key=JSON.stringify([colour,finish])
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push(g)
  }
  // Every shape is closed, so the sign of its volume tells whether its triangles face outwards.
  function closed(points,index,smooth){
    let volume=0
    for(let i=0;i<index.length;i+=3){const [a,b,c]=[0,1,2].map(k=>points[index[i+k]]);volume+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])}
    if(volume<0)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    let g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(index)
    if(!smooth)g=g.toNonIndexed()
    g.computeVertexNormals()
    return g
  }
  /** A body between outlines of the same number of points, each a list of [x,y,z]. */
  function loft(rings,look,{smooth=false}={}){
    const n=rings[0].length,points=rings.flat(),index=[]
    for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=a+n,d=b+n;index.push(a,b,c,b,d,c)}
    for(const [r,flip] of [[0,1],[rings.length-1,0]]){
      const ring=rings[r],middle=[0,1,2].map(k=>ring.reduce((s,p)=>s+p[k],0)/n),m=points.length
      // The lids have points of their own, so that their edge stays sharp.
      points.push(middle,...ring)
      for(let i=0;i<n;i++){const a=m+1+i,b=m+1+(i+1)%n;flip?index.push(m,b,a):index.push(m,a,b)}
    }
    add(closed(points,index,smooth),look)
  }
  const rect=(x0,x1,w,y,cut=0)=>cut?[[x0+cut,y,-w],[x1-cut,y,-w],[x1,y,-w+cut],[x1,y,w-cut],[x1-cut,y,w],[x0+cut,y,w],[x0,y,w-cut],[x0,y,-w+cut]]:[[x0,y,-w],[x1,y,-w],[x1,y,w],[x0,y,w]]
  /** A block with a sloped side all around: from x0 to x1 and half width w below, X0 to X1 and W above. */
  const wedge=([x0,x1,w],y0,[X0,X1,W],y1,look,cut=0)=>loft([rect(x0,x1,w,y0,cut),rect(X0,X1,W,y1,cut)],look)
  const oval=(x,y,z,a,b,n=28,power=2)=>Array.from({length:n},(_,i)=>{const q=i/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q),e=2/power;return [x+a*Math.sign(c)*Math.abs(c)**e,y,z+b*Math.sign(s)*Math.abs(s)**e]})
  const box=(centre,size,look,turn=[])=>at(centre,turn,()=>add(new T.BoxGeometry(...size),look))
  /** A round bar between two places. */
  function bar(from,to,r,look,r2=r,n=12){
    const a=v(from),b=v(to),d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),sides(n))
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...a.add(b).multiplyScalar(.5).toArray())
    add(g,look)
  }
  /** A soft tube along places. radii: one for each place, a number or [across, deep]. */
  function tube(places,radii,look,{n=12,steps=4,across=[0,0,1]}={}){
    const curve=new T.CatmullRomCurve3(places.map(v),false,'centripetal'),many=(places.length-1)*steps,rings=[]
    for(let i=0;i<=many;i++){
      const u=i/many,k=u*(places.length-1),j=Math.min(places.length-2,Math.floor(k)),f=k-j,e=f*f*(3-2*f),r=[0,1].map(m=>{const of=q=>Array.isArray(q)?q[m]:q;return of(radii[j])*(1-e)+of(radii[j+1])*e})
      const p=curve.getPoint(u),d=curve.getTangent(u),s=v(across).addScaledVector(d,-v(across).dot(d)).normalize(),q=new T.Vector3().crossVectors(d,s)
      rings.push(Array.from({length:n},(_,m)=>{const w=m/n*Math.PI*2;return p.clone().addScaledVector(s,Math.cos(w)*r[0]).addScaledVector(q,Math.sin(w)*r[1]).toArray()}))
    }
    loft(rings,look,{smooth:true})
  }
  const ball=(centre,size,look,{turn=[],from=0,to=Math.PI,n=20}={})=>at(centre,turn,()=>add(new T.SphereGeometry(1,sides(n),Math.ceil(sides(n)*.7),0,Math.PI*2,from,to-from),look),[size].flat().length===3?size:[size,size,size])
  /** A turned body along x: rows of [x, radius]. */
  function turned(rows,look,{n=28,centre=[0,0,0],turn=[]}={}){
    at(centre,turn,()=>{const g=new T.LatheGeometry(rows.map(([x,r])=>new T.Vector2(Math.max(r,.0001),x)),sides(n));g.rotateZ(-Math.PI/2);add(g,look)})
  }
  const ring=(centre,r,thick,look,turn=[],n=32)=>at(centre,turn,()=>add(new T.TorusGeometry(r,thick,fine<1?4:8,sides(n)),look))
  function made(scale=1){
    const group=new T.Group()
    for(const [key,list] of bins){
      const [colour,finish]=JSON.parse(key),map=Array.isArray(colour)?camouflage(colour):null
      // The stage is bright. Cloth and paint are toned down for it, so that they keep their colour.
      const material=new T.MeshStandardMaterial({color:new T.Color(map?'#ffffff':colour).multiplyScalar(['cloth','paint'].includes(finish)?.62:1),map,side:T.DoubleSide,...finishes[finish]}),geometry=mergeGeometries(list)
      list.forEach(g=>g.dispose())
      const mesh=new T.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true
      group.add(mesh);trash.push(geometry,material);if(map)trash.push(map)
    }
    group.scale.setScalar(scale);group.updateMatrixWorld(true)
    const box=new T.Box3().setFromObject(group),foot=new T.Box3(),p=new T.Vector3(),low=box.min.y+(box.max.y-box.min.y)*.25
    // The base carries what stands on the ground. Lances and gun barrels reach beyond it.
    for(const mesh of group.children){const all=mesh.geometry.attributes.position;for(let i=0;i<all.count;i++){p.fromBufferAttribute(all,i).multiplyScalar(scale);if(p.y<low)foot.expandByPoint(p)}}
    return {group,props:[],box,foot,length:box.max.x-box.min.x,span:box.max.z-box.min.z,belly:0,footed:true,dispose(){for(const t of trash)t.dispose()}}
  }
  return {at,add,loft,rect,wedge,oval,box,bar,tube,ball,turned,ring,made}
}
