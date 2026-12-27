import * as T from 'three'
import {fetch} from '../files.js'

/* What stands around a launch pad today: buildings, tanks, towers and roads from Overture Maps and OpenStreetMap, prepared by
   scripts/launchsites.py. All lengths there are half metres from the middle of the region. Drawn as two meshes. */
const R=6371000,rad=Math.PI/180
/** Metres to the east and north of one place, turned into metres from another. */
export function between(from,to){
  const frame=([lon,lat])=>{const a=lon*rad,b=lat*rad;return [[Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)],[-Math.sin(a),Math.cos(a),0],[-Math.sin(b)*Math.cos(a),-Math.sin(b)*Math.sin(a),Math.cos(b)]]}
  const [m,e,n]=frame(from),[,east,north]=frame(to),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  return (x,y)=>{const p=m.map((v,i)=>v*R+e[i]*x+n[i]*y),k=R/Math.hypot(...p);return [dot(p,east)*k,dot(p,north)*k]}
}
/** Points written as differences, in metres. */
const open=(list,from)=>{const out=[];let x=0,y=0;for(let i=from;i<list.length;i+=2){x+=list[i]/2;y+=list[i+1]/2;out.push([x,y])}return out}
const WALLS=['#dcdad2','#cfcbc0','#d9d4c6','#c3c4c2','#e4e3de'],ROOFS=['#efeeea','#e2e0da','#cfd0cf','#dcd6c8','#bdbfc0'],ROAD='#8b8983',TRACK='#b9ab8f',RAIL='#5e5953',TANK='#eceeec'
/** The surroundings of a pad: x points east, z south, one unit is a metre, and the ground bends away like the Earth. rise tells its height. */
export function surroundings(data,pad,far=5000,rise=()=>0){
  const to=between(data.at,pad),at=[],colour=[],flat=[],paint=[],shade={},drop=(x,y)=>rise(x,y)-(x*x+y*y)/2/R
  const col=c=>shade[c]??=new T.Color(c).toArray()
  const tri=(list,colours,c,...points)=>{for(const p of points)list.push(p[0],p[1],-p[2]);const k=col(c);for(let i=0;i<points.length;i++)colours.push(...k)}
  const quad=(c,a,b,d,e)=>tri(at,colour,c,a,b,d,a,d,e)
  /** Walls and a roof over an outline of [x, y] from height a to b. */
  const raise=(ring,a,b,wall,roof,top=ring)=>{
    for(let i=0;i<ring.length;i++){const j=(i+1)%ring.length;quad(wall,[ring[i][0],a,ring[i][1]],[ring[j][0],a,ring[j][1]],[top[j][0],b,top[j][1]],[top[i][0],b,top[i][1]])}
    if(roof)for(const f of T.ShapeUtils.triangulateShape(top.map(p=>new T.Vector2(...p)),[]))tri(at,colour,roof,...f.map(i=>[top[i][0],b,top[i][1]]))
  }
  const circle=(x,y,r,n)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*r,y+Math.sin(i*2*Math.PI/n)*r])
  data.b.forEach((b,i)=>{
    const h=b[0]/2,ring=open(b,1).map(p=>to(...p)),[x,y]=ring[0],d=Math.hypot(x,y)
    if(d>far+h*60)return
    // Counterclockwise, so that the walls look outwards
    if(T.ShapeUtils.area(ring.map(p=>new T.Vector2(...p)))<0)ring.reverse()
    const g=drop(x,y),k=(b.length*7+Math.abs(b[1]))%5
    if(h>6&&d<far){
      // A dark foot, so that tall walls show their size
      raise(ring,g-1,g+Math.min(4,h*.2),'#a5a49e',null);raise(ring,g+Math.min(4,h*.2),g+h,WALLS[k],ROOFS[k])
    }else raise(ring,g-1,g+h,WALLS[k],ROOFS[k])
  })
  for(const [a,b,d,h,round] of data.t){
    const [x,y]=to(a/2,b/2);if(Math.hypot(x,y)>far)continue
    const g=drop(x,y),r=d/4,high=h/2
    if(round){const rows=[-1,-.75,-.3,.3,.75,1],m=Math.max(r*1.25,high-r);for(let i=0;i<5;i++)raise(circle(x,y,r*Math.sqrt(1-rows[i]**2)+.01,14),g+m+r*rows[i],g+m+r*rows[i+1],TANK,null,circle(x,y,r*Math.sqrt(1-rows[i+1]**2)+.01,14));raise(circle(x,y,r*.55,8),g,g+m-r*.7,'#9aa1a8',null)}
    else raise(circle(x,y,r,16),g,g+high,TANK,ROOFS[0])
  }
  for(const [a,b,h,kind] of data.m){
    const [x,y]=to(a/2,b/2),d=Math.hypot(x,y)
    // The lightning masts of a pad belong to its model.
    if(d>far||kind==='l'&&d<300)continue
    const g=drop(x,y),high=h/2
    if(kind==='w'){const r=high*.13;raise(circle(x,y,r*.28,8),g,g+high-r*1.6,TANK,null);[[.28,1],[1,1.12],[1.12,.3]].forEach(([p,q],i)=>raise(circle(x,y,r*p,14),g+high-r*(1.6-i*.55),g+high-r*(1.05-i*.55),TANK,i===2?TANK:null,circle(x,y,r*q,14)))}
    else raise(circle(x,y,high*.008+.25,3),g,g+high,kind==='c'?'#c96f5a':'#c9ccd0',null,circle(x,y,.12,3))
  }
  for(const r of data.r){
    const rail=r[0]<0,half=Math.abs(r[0])/4,line=open(r,1).map(p=>to(...p)),c=rail?RAIL:half<1.6?TRACK:ROAD
    let last=null
    line.forEach((p,i)=>{
      const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*half,(b[0]-a[0])/l*half]
      // Long pieces follow the bend of the Earth.
      const steps=i?Math.max(1,Math.ceil(Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])/400)):1,from=last
      for(let s=1;s<=steps;s++){
        const k=s/steps,q=from?[from.p[0]+(p[0]-from.p[0])*k,from.p[1]+(p[1]-from.p[1])*k]:p,m=from?[from.n[0]+(n[0]-from.n[0])*k,from.n[1]+(n[1]-from.n[1])*k]:n,y=drop(...q)+(rail?.45:.35)
        const now={p:q,n:m,l:[q[0]+m[0],y,q[1]+m[1]],r:[q[0]-m[0],y,q[1]-m[1]]}
        if(last&&Math.hypot(...q)<far)tri(flat,paint,c,last.r,now.r,now.l,last.r,now.l,last.l)
        last=now
      }
    })
  }
  const mesh=(name,points,colours,material)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(colours,v=>Math.round(v*255)),3,true))
    if(material===wall)g.computeVertexNormals()
    return Object.assign(new T.Mesh(g,material),{name})
  }
  const group=new T.Group()
  if(at.length)group.add(mesh('buildings',at,colour,wall))
  if(flat.length)group.add(mesh('floor',flat,paint,street))
  return group
}
const wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}),street=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
/** Lets the parts that take no light of their own follow the hour: 1 by day, 0 by night. */
export const hour=day=>{street.color.setRGB(.10+.90*day,.11+.89*day,.15+.85*day)}
const leaf=new T.MeshStandardMaterial({roughness:1,flatShading:true})
/** Trees and shrubs where the small picture of the ground is blue, up to 1500 m from the pad and more of them near it. half: metres
 * from the middle of that picture to its edge. The places of single plants are made up. */
export function plants(picture,half,rise){
  const n=picture.width,paper=new OffscreenCanvas(n,n),ctx=paper.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(picture,0,0)
  const kind=ctx.getImageData(0,0,n,n).data,places=[]
  for(let i=1;i<30000&&places.length<3400;i++){
    const a=i*2.3999632,u=(i*.754878)%1,r=130+1370*u**1.6,x=Math.cos(a)*r,y=Math.sin(a)*r,k=4*(Math.floor((1-y/half)/2*n)*n+Math.floor((x/half+1)/2*n))
    if(kind[k+2]>150&&kind[k+1]<60&&kind[k]<60)places.push([x,y,(i*.56984)%1])
  }
  if(!places.length)return null
  const shape=new T.IcosahedronGeometry(1,1),p=shape.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.84+.3*Math.abs(Math.sin(x*7.1+z*5.3+y*3.7));p.setXYZ(i,x*k,Math.max(-.35,y*k),z*k)}
  const mesh=new T.InstancedMesh(shape,leaf,places.length),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color()
  places.forEach(([x,y,k],i)=>{const s=1.1+2.2*k*k,high=s*(.8+.5*((k*7.3)%1));m.compose(new T.Vector3(x,rise(x,y)-(x*x+y*y)/2/R+high*.3,-y),q.setFromAxisAngle(up,k*40),new T.Vector3(s,high,s));mesh.setMatrixAt(i,m);mesh.setColorAt(i,c.setHSL(.215+.045*((k*3.7)%1),.40+.16*((k*5.1)%1),.085+.06*((k*9.7)%1)))})
  return Object.assign(mesh,{name:'plants'})
}
/** Lamps along the roads, as points of light for a start by night. */
export function lamps(data,pad,rise,far=2600){
  const to=between(data.at,pad),at=[]
  for(const r of data.r){
    if(r[0]<0||r[0]<10)continue
    let left=0,last=null
    for(const p of open(r,1).map(p=>to(...p))){
      if(last){const long=Math.hypot(p[0]-last[0],p[1]-last[1]);for(;left<long;left+=75){const k=left/long,x=last[0]+(p[0]-last[0])*k,y=last[1]+(p[1]-last[1])*k;if(Math.hypot(x,y)<far)at.push(x,rise(x,y)-(x*x+y*y)/2/R+8,-y)}left-=long}
      last=p
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3))
  return Object.assign(new T.Points(g,new T.PointsMaterial({color:'#ffc478',size:2,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})),{name:'lamps',renderOrder:3})
}
const regions=new Map()
/** The file of a region, loaded once. */
export const region=name=>{if(!regions.has(name))regions.set(name,fetch(`./moon/starts/${name}.json`).then(r=>{if(!r.ok)throw Error(name);return r.json()}));return regions.get(name)}

/** Steam and smoke that roll away from the pad at the start: 90 soft dots, moved by the graphics card. One unit is a metre. */
export function smoke(){
  const n=90,seed=new Float32Array(n*3),g=new T.BufferGeometry()
  for(let i=0;i<n;i++)seed.set([(i*.618034)%1,(i*.754878)%1,(i*.569840)%1],i*3)
  g.setAttribute('position',new T.BufferAttribute(seed,3))
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{age:{value:0},high:{value:700},tall:{value:50},unit:{value:1},day:{value:1}},
    vertexShader:`#include <common>
      #include <logdepthbuf_pars_vertex>
      uniform float age,high,tall,unit;varying float show,tone;
      void main(){
        float own=age-position.z*.55,k=clamp(own/1.1,0.,1.),out1=1.-pow(1.-k,2.6),side=position.x<.5?-1.:1.;
        // Two streams out of the channel, north and south, that spread
        float turn=(position.y-.5)*2.1;vec3 at=vec3(sin(turn)*(.35+out1),0.,side*cos(turn))*tall*(.25+3.6*out1*(.5+position.y));
        float size=tall*(.22+1.25*out1)*(.6+.8*position.x);at.y=size*.28+tall*.5*out1*position.y;
        show=step(0.,own)*smoothstep(0.,.08,k)*(1.-smoothstep(.45,1.,k));tone=position.y;
        vec4 mvPosition=modelViewMatrix*vec4(at,1.);gl_Position=projectionMatrix*mvPosition;
        gl_PointSize=min(700.,size*unit*high/max(1e-9,-mvPosition.z));
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`#include <common>
      #include <logdepthbuf_pars_fragment>
      varying float show,tone;uniform float day;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p),a=1.-smoothstep(.15,1.,r);if(a*show<.01)discard;
        gl_FragColor=vec4(mix(vec3(.62,.60,.58),vec3(.95,.94,.92),clamp(.62-p.y*.4-p.x*.2+tone*.15,0.,1.))*mix(vec3(.62,.40,.24)*(1.1-tone*.7),vec3(1.),day),a*show*.5);
      }`})
  const o=new T.Points(g,material)
  o.frustumCulled=false
  o.renderOrder=4
  return o
}
