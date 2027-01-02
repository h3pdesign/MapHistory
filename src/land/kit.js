import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {merged,named,part as part2,stamped,start} from '../partMarks.js'

// Tools for the models of soldiers, tanks, cannons, trains and cars. x points forward, y up, z to the right hand, all in metres.
const finishes={cloth:{roughness:.94},leather:{roughness:.6},metal:{metalness:.82,roughness:.34},iron:{metalness:.6,roughness:.55},paint:{roughness:.72,metalness:.08},enamel:{roughness:.36,metalness:.12},glass:{roughness:.08,metalness:.3},bright:{metalness:.8,roughness:.28},wood:{roughness:.62},skin:{roughness:.68},fur:{roughness:1},rubber:{roughness:.88},mail:{metalness:.55,roughness:.5},scale:{metalness:.7,roughness:.4},tartan:{roughness:.94},jaguar:{roughness:1},
  // For cars: clear lacquer over paint, chrome and panes that are seen through
  lacquer:{clearcoat:.75,clearcoatRoughness:.04,roughness:.42,metalness:.05},metallic:{clearcoat:.8,clearcoatRoughness:.04,roughness:.32,metalness:.55},chrome:{metalness:1,roughness:.09},pane:{transparent:true,opacity:.18,roughness:.04,metalness:.2,depthWrite:false},lens:{transparent:true,opacity:.42,roughness:.06,metalness:.1,depthWrite:false},gem:{roughness:.14,transparent:true,opacity:.9},shade:{roughness:1}}
const v=p=>p.isVector3?p.clone():new T.Vector3(...p)
/** A seeded row of numbers, so that a model looks the same each time. */
export const dice=seed=>{let s=seed;return ()=>(s=(s*16807)%2147483647)/2147483647}

/** The Apple TV app has a sheet of its own for each finish it knows, and draws no others. */
const known=globalThis.native?['cloth','leather','fur','mail','scale','tartan']:null
/** Paint with patches of other colours, brush marks, dust, streaks of rain and chips, as a sheet of 4 m by 4 m that repeats. */
function camouflage([base,...patches],seed=7){
  const size=1024,q=size/512,canvas=Object.assign(document.createElement('canvas'),{width:size,height:size}),c=canvas.getContext('2d'),roll=dice(seed)
  c.fillStyle=base;c.fillRect(0,0,size,size)
  // Copies beyond the edges make the sheet repeat. Those that lie wholly outside are left out, as blurring them takes long.
  const everywhere=(x,y,reach,draw)=>{for(const dx of [-size,0,size])for(const dy of [-size,0,size])if(Math.abs(x+dx-size/2)<size/2+reach&&Math.abs(y+dy-size/2)<size/2+reach){c.save();c.translate(dx,dy);draw();c.restore()}}
  patches.forEach(colour=>{
    for(let i=0;i<5;i++){
      const x=roll()*size,y=roll()*size,turn=roll()*6,points=Array.from({length:9},(_,k)=>{const a=k/9*Math.PI*2,r=(.5+roll()*.7)*size*.15;return [Math.cos(a)*r*1.9,Math.sin(a)*r*.8]})
      everywhere(x,y,Math.max(...points.map(p=>Math.hypot(...p)))+12*q,()=>{c.translate(x,y);c.rotate(turn);c.beginPath();points.forEach((p,k)=>{const q=points[(k+1)%9],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];k?c.quadraticCurveTo(...p,...m):c.moveTo(...m)});c.quadraticCurveTo(...points[0],(points[0][0]+points[1][0])/2,(points[0][1]+points[1][1])/2);c.fillStyle=colour;c.filter=`blur(${3*q}px)`;c.fill();c.filter='none'})
    }
  })
  for(let i=0;i<700;i++){const x=roll()*size,y=roll()*size,w=(3+roll()*16)*q,g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,roll()>.5?'#ffffff':'#1a1408');g.addColorStop(1,'#00000000');c.save();c.translate(x,y);c.scale(1,.3+roll()*.5);c.fillStyle=g;c.globalAlpha=.03+roll()*.07;c.fillRect(-w,-w,w*2,w*2);c.restore()}
  // Dirt that the rain drew down, then small chips with bare metal in them
  for(let i=0;i<150;i++){const x=roll()*size,y=roll()*size,l=(14+roll()*46)*q,g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'#2a2114');g.addColorStop(1,'#2a211400');c.fillStyle=g;c.globalAlpha=.05+roll()*.12;c.fillRect(x,y,1+roll()*3,l)}
  for(let i=0;i<200;i++){const x=roll()*size,y=roll()*size,r=.5+roll()*roll()*2.4;c.globalAlpha=.35;c.fillStyle='#fff3d6';c.fillRect(x-r,y-r-.8,r*2,1);c.globalAlpha=.5+roll()*.3;c.fillStyle=roll()>.6?'#5d4433':'#3a3631';c.beginPath();c.ellipse(x,y,r*(1+roll()),r,roll()*3,0,7);c.fill()}
  c.globalAlpha=1
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
  return map
}

/** Fine surfaces: folds of cloth, hair, rings of mail, scales, grain of wood, the skin of cast and polished metal. Each is a grey sheet that shades the colour, [width in metres, relief, drawing]. */
const S=256,sheets={
  cloth:[.34,.7,(c,roll)=>{c.filter='blur(5px)';for(let i=0;i<70;i++){c.globalAlpha=.1+roll()*.12;c.strokeStyle=i%2?'#6b6b6b':'#ffffff';c.lineWidth=4+roll()*9;const x=roll()*S,y=roll()*S,a=roll()*Math.PI,l=30+roll()*70;for(const ox of [-S,0,S])for(const oy of [-S,0,S])if(Math.abs(x+ox-S/2)<S/2+l+36&&Math.abs(y+oy-S/2)<S/2+l+36){c.beginPath();c.moveTo(x+ox-Math.cos(a)*l,y+oy-Math.sin(a)*l);c.quadraticCurveTo(x+ox+12,y+oy-12,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);c.stroke()}}c.filter='none';c.globalAlpha=.1;c.fillStyle='#555';for(let i=0;i<S;i+=2){c.fillRect(i,0,1,S);c.fillRect(0,i,S,1)}}],
  leather:[.2,.5,(c,roll)=>{for(let i=0;i<2600;i++){c.globalAlpha=.06+roll()*.12;c.fillStyle=roll()>.5?'#ffffff':'#4a4a4a';c.fillRect(roll()*S,roll()*S,1+roll()*5,1+roll()*3)}}],
  fur:[.2,1.4,(c,roll)=>{for(let i=0;i<2600;i++){const x=roll()*S,y=roll()*S,l=12+roll()*34,b=(roll()-.5)*12;c.globalAlpha=.16+roll()*.3;c.strokeStyle=roll()>.5?'#ffffff':'#5d5d5d';c.lineWidth=.7+roll()*1.3;for(const oy of [-S,0,S]){c.beginPath();c.moveTo(x,y+oy);c.quadraticCurveTo(x+b,y+oy+l/2,x+b/2,y+oy+l);c.stroke()}}}],
  wood:[.5,.8,(c,roll)=>{for(let i=0;i<150;i++){const y=roll()*S,w=(roll()-.5)*9;c.globalAlpha=.05+roll()*.13;c.strokeStyle=roll()>.35?'#4a3a28':'#ffffff';c.lineWidth=.6+roll()*2;for(const o of [-S,0,S]){c.beginPath();c.moveTo(0,y+o);c.bezierCurveTo(S*.3,y+o+w,S*.7,y+o-w,S,y+o);c.stroke()}}for(let i=0;i<40;i++){c.globalAlpha=.3;c.fillStyle='#2f2216';c.fillRect(roll()*S,roll()*S,8+roll()*34,1)}}],
  iron:[.4,.45,(c,roll)=>{for(let i=0;i<2400;i++){c.globalAlpha=.05+roll()*.13;c.fillStyle=roll()>.45?'#ffffff':'#4c4640';c.beginPath();c.arc(roll()*S,roll()*S,.6+roll()*2.2,0,7);c.fill()}c.filter='blur(6px)';for(let i=0;i<16;i++){c.globalAlpha=.16;c.fillStyle=i%2?'#7a5b42':'#6d6d6d';c.beginPath();c.arc(24+roll()*(S-48),24+roll()*(S-48),8+roll()*15,0,7);c.fill()}c.filter='none'}],
  metal:[.36,.12,(c,roll)=>{c.filter='blur(7px)';for(let i=0;i<22;i++){c.globalAlpha=.14;c.fillStyle=i%3?'#7f7a70':'#ffffff';c.beginPath();c.arc(26+roll()*(S-52),26+roll()*(S-52),9+roll()*16,0,7);c.fill()}c.filter='none';for(let i=0;i<190;i++){const x=roll()*S,y=roll()*S,a=roll()*6.3,l=5+roll()*30;c.globalAlpha=.05+roll()*.14;c.strokeStyle=roll()>.5?'#ffffff':'#4c473e';c.lineWidth=.5+roll()*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}}],
  rubber:[.2,.5,(c,roll)=>{for(let i=0;i<1500;i++){c.globalAlpha=.1+roll()*.2;c.fillStyle=roll()>.5?'#ffffff':'#777';c.fillRect(roll()*S,roll()*S,1+roll()*3,1+roll()*2)}}],
  mail:[.15,2,c=>{c.fillStyle='#4b4b4b';c.fillRect(0,0,S,S);c.lineWidth=3.4;const n=16,d=S/n;for(let j=-1;j<=n*1.34;j++)for(let i=-1;i<=n;i++){const x=(i+(j%2?.5:0))*d+d/2,y=j*d*.75;c.strokeStyle='#8d8d8d';c.beginPath();c.arc(x,y,d*.52,0,7);c.stroke();c.strokeStyle='#ffffff';c.beginPath();c.arc(x,y,d*.52,3.6,5.8);c.stroke()}}],
  scale:[.16,2.2,c=>{const n=6,d=S/n,h=S/8;for(let j=8;j>=-1;j--)for(let i=-1;i<=n;i++){const x=(i+(j&1?.5:0))*d,y=S-(j+1)*h,g=c.createLinearGradient(0,y,0,y+h*1.5);g.addColorStop(0,'#777');g.addColorStop(.6,'#ddd');g.addColorStop(1,'#fff');c.fillStyle=g;c.strokeStyle='#3c3c3c';c.lineWidth=2.5;c.beginPath();c.moveTo(x+1,y);c.lineTo(x+1,y+h*.9);c.quadraticCurveTo(x+d/2,y+h*1.9,x+d-1,y+h*.9);c.lineTo(x+d-1,y);c.closePath();c.fill();c.stroke()}}],
  // The dark sett of the Highland regiments: blue, black and green
  // Rosettes of a jaguar: broken dark rings round a brown middle, drawn over the edges so that the sheet repeats
  jaguar:[.24,.5,c=>{c.fillStyle='#fff';c.fillRect(0,0,S,S);for(let i=0;i<25;i++){const x=(i%5+.5*(Math.floor(i/5)%2)+.35)*S/5,y=(Math.floor(i/5)+.5)*S/5,r=15+3*Math.sin(i*7.3);for(const dx of [0,-S])for(const dy of [0,-S]){c.fillStyle='#b98658';c.beginPath();c.arc(x+dx,y+dy,r*.8,0,7);c.fill();c.fillStyle='#1c130d';for(let j=0;j<5;j++){const a=j*1.257+i;c.beginPath();c.ellipse(x+dx+r*Math.cos(a),y+dy+r*Math.sin(a),7,4.5,a+1.57,0,7);c.fill()}}}}],
  tartan:[.15,.4,c=>{const lay=(at,w,colour,a)=>{c.globalAlpha=a;c.fillStyle=colour;c.fillRect(at,0,w,S);c.fillRect(0,at,S,w)};c.fillStyle='#2a4470';c.fillRect(0,0,S,S);lay(0,70,'#15181c',.55);lay(128,86,'#2f6d45',.62);for(const at of [80,96,112,122,216,232])lay(at,6,'#0e1013',.65);c.globalAlpha=.12;c.fillStyle='#000';for(let i=0;i<S;i+=3)c.fillRect(i,0,1,S)}]
}
function sheet(finish){
  const [wide,relief,draw]=sheets[finish],canvas=Object.assign(document.createElement('canvas'),{width:S,height:S}),c=canvas.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,S,S);draw(c,dice(31))
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.repeat.set(4/wide,4/wide)
  return {map,relief}
}

/** A block of 44 triangles: each side keeps its own flat light and the narrow edges pass from one to the next. */
function broken(size){
  const h=size.map(q=>q/2),r=Math.min(.014,Math.min(...size)*.16),p=[],n=[],index=[],id=(axis,s,b,c)=>axis*8+(s>0?4:0)+(b>0?2:0)+(c>0?1:0)
  for(let axis=0;axis<3;axis++)for(const s of [-1,1])for(const b of [-1,1])for(const c of [-1,1]){
    const q=[0,0,0],d=[0,0,0],B=(axis+1)%3,C=(axis+2)%3
    q[axis]=s*h[axis];q[B]=b*(h[B]-r);q[C]=c*(h[C]-r);d[axis]=s;p.push(...q);n.push(...d)
  }
  // Turns a triangle so that it faces away from the middle.
  const face=(a,b,c)=>{const v=[a,b,c].map(i=>p.slice(i*3,i*3+3)),u=[0,1,2].map(k=>v[1][k]-v[0][k]),w=[0,1,2].map(k=>v[2][k]-v[0][k]),out=(u[1]*w[2]-u[2]*w[1])*(v[0][0]+v[1][0]+v[2][0])+(u[2]*w[0]-u[0]*w[2])*(v[0][1]+v[1][1]+v[2][1])+(u[0]*w[1]-u[1]*w[0])*(v[0][2]+v[1][2]+v[2][2]);index.push(...out<0?[a,c,b]:[a,b,c])},quad=(a,b,c,d)=>{face(a,b,c);face(b,d,c)}
  for(let axis=0;axis<3;axis++){
    for(const s of [-1,1])quad(id(axis,s,-1,-1),id(axis,s,-1,1),id(axis,s,1,-1),id(axis,s,1,1))
    // The edge between this side and the next runs along the third axis.
    const B=(axis+1)%3;for(const s of [-1,1])for(const b of [-1,1])quad(id(axis,s,b,-1),id(axis,s,b,1),id(B,b,-1,s),id(B,b,1,s))
  }
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])face(id(0,x,y,z),id(1,y,z,x),id(2,z,x,y))
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(index)
  return g
}
/** fine below 1 draws round shapes with fewer sides, for models that are only seen small. */
export function landKit(fine=1){
  const sides=n=>fine<1?Math.max(6,Math.round(n*fine)):n
  const bins=new Map(),trash=[]
  let place=new T.Matrix4(),part=null
  const parts=[],muzzles=[]
  /** Draws with another origin: at a place, turned by angles around x, y and z. */
  function at(position,[a=0,b=0,c=0]=[],draw,scale=1){
    const before=place
    place=before.clone().multiply(new T.Matrix4().compose(v(position),new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YZX')),new T.Vector3(...[scale].flat().length===3?scale:[scale,scale,scale])))
    draw()
    place=before
  }
  /** Draws with another origin and axes: x points along one direction, y as far as possible along the other. */
  function frame(origin,x,y,draw){
    const before=place,X=v(x).normalize();let Z=new T.Vector3().crossVectors(X,v(y))
    if(Z.lengthSq()<1e-6)Z=new T.Vector3().crossVectors(X,new T.Vector3(X.y,X.z,X.x))
    Z.normalize();place=before.clone().multiply(new T.Matrix4().makeBasis(X,new T.Vector3().crossVectors(Z,X),Z).setPosition(v(origin)))
    draw()
    place=before
  }
  /** look is [colour, finish]; a list of colours is camouflage paint. grain: which way wood runs, by itself along the longest side. */
  function add(geometry,[colour,finish='cloth'],grain){
    let run=null
    if(finish==='wood'&&fine===1&&!known){
      if(!grain){geometry.computeBoundingBox();const q=geometry.boundingBox.getSize(new T.Vector3()).toArray(),most=q.indexOf(Math.max(...q));grain=[0,1,2].map(i=>i===most?1:0)}
      run=v(grain).transformDirection(place)
    }
    // The corners move to their place before each triangle gets three of its own, as they are far fewer then.
    for(const name of Object.keys(geometry.attributes))if(!['position','normal'].includes(name))geometry.deleteAttribute(name)
    geometry.applyMatrix4(place)
    const g=geometry.index?geometry.toNonIndexed():geometry
    if(g!==geometry)geometry.dispose()
    const count=g.attributes.position.count,p=g.attributes.position.array,n=g.attributes.normal.array,uv=new Float32Array(count*2)
    // The sheet lies on each triangle from the side that it faces most.
    for(let i=0;i<count;i+=3){
      const a=i*3,x=Math.abs(n[a]+n[a+3]+n[a+6]),y=Math.abs(n[a+1]+n[a+4]+n[a+7]),z=Math.abs(n[a+2]+n[a+5]+n[a+8]),across=x>y&&x>z?2:0,up=y>x&&y>z?2:1
      for(let j=i;j<i+3;j++){uv[j*2]=p[j*3+across]/4;uv[j*2+1]=p[j*3+up]/4}
      if(run){
        const m=[0,1,2].map(q=>n[a+q]+n[a+3+q]+n[a+6+q]),side=[run.y*m[2]-run.z*m[1],run.z*m[0]-run.x*m[2],run.x*m[1]-run.y*m[0]],l=Math.hypot(...side)
        if(l>.3)for(let j=i;j<i+3;j++){uv[j*2]=(p[j*3]*run.x+p[j*3+1]*run.y+p[j*3+2]*run.z)/4;uv[j*2+1]=(p[j*3]*side[0]+p[j*3+1]*side[1]+p[j*3+2]*side[2])/l/4}
      }
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2))
    if(finish==='glass')part2('glass',()=>stamped(g));else stamped(g)
    const key=JSON.stringify([colour,finish,part])
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push(g)
  }
  // Every shape is closed, so the sign of its volume tells whether its triangles face outwards.
  function closed(points,index,smooth){
    let volume=0
    for(let i=0;i<index.length;i+=3){const a=points[index[i]],b=points[index[i+1]],c=points[index[i+2]];volume+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])}
    if(volume<0)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    // As computeVertexNormals() of three.js, on the plain numbers. Without smooth each triangle has corners of its own.
    const own=smooth?null:index,p=new Float32Array((own||points).length*3),n=new Float32Array(p.length),g=new T.BufferGeometry()
    for(let i=0,o=0;o<p.length;i++,o+=3){const q=points[own?own[i]:i];p[o]=q[0];p[o+1]=q[1];p[o+2]=q[2]}
    for(let i=0;i<index.length;i+=3){
      const a=(own?i:index[i])*3,b=(own?i+1:index[i+1])*3,c=(own?i+2:index[i+2])*3
      const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2],u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2],s=y*w-z*v,t=z*u-x*w,r=x*v-y*u
      n[a]+=s;n[a+1]+=t;n[a+2]+=r;n[b]+=s;n[b+1]+=t;n[b+2]+=r;n[c]+=s;n[c+1]+=t;n[c+2]+=r
    }
    for(let o=0;o<n.length;o+=3){const l=1/(Math.sqrt(n[o]*n[o]+n[o+1]*n[o+1]+n[o+2]*n[o+2])||1);n[o]*=l;n[o+1]*=l;n[o+2]*=l}
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3))
    if(smooth)g.setIndex(index)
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
  /** A block. Seen from near its edges are broken a little, so that they catch the light. */
  const box=(centre,size,look,turn=[])=>at(centre,turn,()=>add(fine<1||known||Math.min(...size)<.03?new T.BoxGeometry(...size):broken(size),look))
  /** A round bar between two places. */
  function bar(from,to,r,look,r2=r,n=12){
    const a=v(from),b=v(to),d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),sides(n))
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...a.add(b).multiplyScalar(.5).toArray())
    add(g,look,d)
  }
  /** A soft tube along places. radii: one number for all, or one for each place, a number or [across, deep]. relief: metres to add at a part of the length (0 to 1) and an angle. */
  function tube(places,radii,look,{n=12,steps=4,across=[0,0,1],relief}={}){
    if(typeof radii==='number')radii=places.map(()=>radii)
    const curve=new T.CatmullRomCurve3(places.map(v),false,'centripetal'),many=(places.length-1)*steps,rings=[]
    for(let i=0;i<=many;i++){
      const u=i/many,k=u*(places.length-1),j=Math.min(places.length-2,Math.floor(k)),f=k-j,e=f*f*(3-2*f),r=[0,1].map(m=>{const of=q=>Array.isArray(q)?q[m]:q;return of(radii[j])*(1-e)+of(radii[j+1])*e})
      const p=curve.getPoint(u),d=curve.getTangent(u),s=v(across).addScaledVector(d,-v(across).dot(d)).normalize(),q=new T.Vector3().crossVectors(d,s)
      rings.push(Array.from({length:n},(_,m)=>{const w=m/n*Math.PI*2,d=relief?relief(u,w):0;return p.clone().addScaledVector(s,Math.cos(w)*(r[0]+d)).addScaledVector(q,Math.sin(w)*(r[1]+d)).toArray()}))
    }
    loft(rings,look,{smooth:true})
  }
  const ball=(centre,size,look,{turn=[],from=0,to=Math.PI,n=20}={})=>at(centre,turn,()=>add(new T.SphereGeometry(1,sides(n),Math.ceil(sides(n)*.7),0,Math.PI*2,from,to-from),look),[size].flat().length===3?size:[size,size,size])
  /** A turned body along x: rows of [x, radius]. */
  function turned(rows,look,{n=28,centre=[0,0,0],turn=[]}={}){
    at(centre,turn,()=>{const g=new T.LatheGeometry(rows.map(([x,r])=>new T.Vector2(Math.max(r,.0001),x)),sides(n));g.rotateZ(-Math.PI/2);add(g,look)})
  }
  /** A block with round edges. */
  const pad=(centre,size,look,turn=[],r=.02)=>at(centre,turn,()=>add(new RoundedBoxGeometry(...size,2,Math.min(r,...size.map(q=>q*.45))),look))
  const ring=(centre,r,thick,look,turn=[],n=32)=>at(centre,turn,()=>add(new T.TorusGeometry(r,thick,fine<1?4:8,sides(n)),look))
  // What src/firing.js needs. A part is a group of shapes with meshes of its own, so that it can move: kind slide runs back with
  // the barrel, stay does not roll with the gun, wheel turns, rocket flies off. A part in another part and models seen small have none.
  function moving(kind,draw,more,inside=false){
    if(part!==null&&!inside||fine<1)return draw()
    const around=part
    part=parts.length;parts.push({kind,...more})
    draw()
    part=around
  }
  /** Arms with bow or crossbow. draw(i) draws the same shapes in each pose of src/land/archery.js; all but the first are drawn when the man shoots for the first time. */
  function acts(draw,kind,poses){
    if(part!==null||fine<1)return draw(0)
    const from=place,own=parts.length,turned=new T.Matrix3().setFromMatrix4(place)
    moving('act',()=>{muzzle([0,0,0],0,'act');draw(0)},{act:kind,poses:poses.length,arrow:poses.map(p=>p.arrow&&[spot(p.arrow[0]),v(p.arrow[1]).applyMatrix3(turned).normalize().toArray()]),redraw(i){
      const kept=[...bins],before=[place,part]
      bins.clear();place=from;part=own;draw(i)
      const shapes=new Map([...bins].map(([key,list])=>{const g=merged(list);list.forEach(q=>q.dispose());return [key,g]}))
      bins.clear();for(const [key,list] of kept)bins.set(key,list)
      ;[place,part]=before
      return shapes
    }})
  }
  const spot=p=>v(p).applyMatrix4(place).toArray(),way=()=>new T.Vector3(1,0,0).transformDirection(place).toArray()
  /** The barrel and what recoils with it, run metres back along x. */
  const slides=(run,draw)=>moving('slide',draw,{way:way(),run})
  /** What lies on the ground beside a gun. */
  const stays=draw=>moving('stay',draw)
  const wheels=(centre,r,draw)=>moving('wheel',draw,{at:spot(centre),r})
  const flies=draw=>moving('rocket',draw,{way:way()})
  /** The mouth of a barrel that points along x, with its calibre. kind: gun, burst for one that fires fast, mg or rocket. arm: its name in src/smallArms.js, for what a man carries. */
  function muzzle(p,cal,kind='gun',arm){muzzles.push({at:spot(p),way:way(),cal,kind,part,arm})}
  // Weapons that need no powder. An arm with its weapon swings around the shoulder by an angle (once: as in a throw), a spear is
  // thrust forward along x, and what is shot or thrown flies off along x: an arrow, a stone, a spear or a bomb.
  const swings=(shoulder,turn,once,draw)=>moving('swing',()=>{muzzle(shoulder,0,once?'cast':'swing');draw()},{at:spot(shoulder),axis:new T.Vector3(0,0,1).transformDirection(place).toArray(),turn})
  const thrusts=(run,draw)=>moving('thrust',()=>{muzzle([0,0,0],0,'thrust');draw()},{way:way(),run})
  // The engines from before the cannon move by a cycle: state(seconds) tells how everything stands, and a pose makes of it the place of a part,
  // as a matrix, or null while it is not seen. The part is drawn around its own origin. At 0 the engine is ready to shoot.
  let play=null
  const cycle=c=>{play=c}
  function moves(pose,draw){
    const base=place,around=part
    // Apple TV draws everything as it stands, only trains roll there too.
    if((fine<1||known)&&!(known&&play?.rolls)){const here=pose(rest());if(here){place=base.clone().multiply(here);draw()}}
    else{part=parts.length;parts.push({kind:'motion',base,pose});place=new T.Matrix4();draw()}
    place=base;part=around
  }
  // local gives a place on the ground, as seen from the present origin.
  const rest=()=>play.state(0),local=p=>v(p).applyMatrix4(place.clone().invert()).toArray()
  const darts=(kind,draw,named=true)=>moving('dart',()=>{if(named)muzzle([0,0,0],0,kind);draw()},{way:way(),of:kind},true)
  function made(scale=1){
    start()
    const group=new T.Group(),surfaces={},materials={}
    for(const [key,list] of bins){
      const [colour,finish,of]=JSON.parse(key),look=JSON.stringify([colour,finish]),camo=Array.isArray(colour),fineOnes=!camo&&fine===1&&sheets[finish]&&(!known||known.includes(finish))?surfaces[finish]||=sheet(finish):null,map=materials[look]?null:camo?camouflage(colour):fineOnes?.map||null
      // The stage is bright. Cloth and paint are toned down for it, so that they keep their colour.
      const Kind=finishes[finish]?.clearcoat?T.MeshPhysicalMaterial:T.MeshStandardMaterial,material=materials[look]||=new Kind({color:new T.Color(camo||finish==='tartan'?'#ffffff':colour).multiplyScalar(['cloth','paint','enamel'].includes(finish)?.62:finish==='lacquer'||finish==='metallic'?.68:1),map,...fineOnes?{bumpMap:map,bumpScale:fineOnes.relief}:{},side:T.DoubleSide,...finishes[finish]}),geometry=merged(list)
      list.forEach(g=>g.dispose())
      const mesh=new T.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=!(material.opacity<.5)
      if(parts[of]?.kind==='motion'){mesh.matrixAutoUpdate=false;mesh.matrix.multiplyMatrices(parts[of].base,parts[of].pose(play.state(0)))}
      mesh.userData.part=of;mesh.userData.key=key
      group.add(mesh);trash.push(geometry,material);if(camo&&map)trash.push(map)
    }
    for(const {map} of Object.values(surfaces))trash.push(map)
    group.scale.setScalar(scale);group.updateMatrixWorld(true)
    const box=new T.Box3().setFromObject(group),foot=new T.Box3(),p=new T.Vector3(),low=box.min.y+(box.max.y-box.min.y)*.25
    // The base carries what stands on the ground. Lances and gun barrels reach beyond it.
    for(const mesh of group.children){const all=mesh.geometry.attributes.position.array;for(let i=0;i<all.length;i+=3){p.fromArray(all,i);if(!mesh.matrixAutoUpdate)p.applyMatrix4(mesh.matrix);p.multiplyScalar(scale);if(p.y<low)foot.expandByPoint(p)}}
    return {group,cycle:play,parts,muzzles,scale,props:[],box,foot,length:box.max.x-box.min.x,span:box.max.z-box.min.z,belly:0,footed:true,dispose(){for(const t of trash)t.dispose()}}
  }
  /** The bare triangles without pictures, for src/walks/homes.js: [{look:[colour,finish],position,normal,uv}], uv in metres. It needs no page, so tests can use it. */
  function plain(){
    return [...bins].map(([key,list])=>{
      const all=(name,n)=>{const out=new Float32Array(list.reduce((s,g)=>s+g.attributes.position.count,0)*n);let o=0;for(const g of list){const a=g.attributes[name].array;out.set(a,o);o+=a.length}return out}
      const of={look:JSON.parse(key).slice(0,2),position:all('position',3),normal:all('normal',3),uv:all('uv',2).map(v=>v*4)};list.forEach(g=>g.dispose());return of
    })
  }
  return {fine,plain,at,frame,pad,add,loft,rect,wedge,oval,box,bar,tube,ball,turned,ring,slides:named('barrel',slides),stays:named('ammo',stays),wheels:named('wheel',wheels),flies:named('rocket',flies),muzzle,swings,thrusts,darts,acts,cycle,rest,moves,local,made}
}
