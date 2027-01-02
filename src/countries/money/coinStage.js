import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {sharpness} from '../../sharpness.js'
import {density} from './coins.js'

// A coin to turn, made from the photographs of its two sides: cut after its own outline, as thick as its weight and metal demand, and raised where the
// photograph is bright and sunk where it is dark. That is an impression and no measured relief.
const AROUND=180,DEEP=40,{PI,cos,sin,hypot,min,max}=Math
const load=src=>new Promise((done,fail)=>{const i=new Image;i.onload=()=>done(i);i.onerror=()=>fail(Error('No picture '+src));i.src=src})
/** Radius of an outline of 90 steps in any direction, 1 is half the picture. */
const radius=(line,a)=>{const k=((a/(2*PI))%1+1)%1*line.length,i=Math.floor(k),f=k-i;return (line[i]*(1-f)+line[(i+1)%line.length]*f)/100}
/** Brightness of a picture, smoothed, from 0 to 1 by place. */
function heights(image){
  const n=160,canvas=Object.assign(document.createElement('canvas'),{width:n,height:n}),c=canvas.getContext('2d',{willReadFrequently:true})
  c.filter='blur(1.2px)';c.drawImage(image,0,0,n,n)
  const d=c.getImageData(0,0,n,n).data,light=new Float32Array(n*n),seen=[]
  for(let i=0;i<n*n;i++)if(d[i*4+3]>200){light[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;seen.push(light[i])}
  seen.sort((a,b)=>a-b)
  const low=seen[Math.floor(seen.length*.03)],high=seen[Math.floor(seen.length*.97)]
  return (u,v)=>{const x=min(n-1,max(0,Math.round(u*(n-1)))),y=min(n-1,max(0,Math.round((1-v)*(n-1))));return min(1,max(0,((light[y*n+x]||low)-low)/(high-low)))}
}
function texture(image,sharp){
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=sharp;map.needsUpdate=true
  return map
}
/** The middle colour of the metal in a picture. */
function metalOf(image){
  const c=Object.assign(document.createElement('canvas'),{width:24,height:24}).getContext('2d',{willReadFrequently:true});c.drawImage(image,image.width*.2,image.height*.2,image.width*.6,image.height*.6,0,0,24,24)
  const d=c.getImageData(0,0,24,24).data,[r,g,b]=[0,1,2].map(k=>{let sum=0;for(let i=k;i<d.length;i+=4)sum+=d[i];return sum/576})
  return new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace)
}
// Old coins bulge, struck ones are flat to the rim.
const dome=(thick,lumpy,p)=>thick/2*(lumpy?1-.45*p**4:1),RIM=.985
/** What keeps a coin photographed very brightly from turning white under the lamps of the stage. */
const dimmed=colour=>{const light=(colour.r+colour.g+colour.b)/3;return min(1,.2/light)}
/** One side of the coin. line is the outline seen from the front, own that of the photograph of this side. */
function side(image,line,own,thick,back,sharp,lumpy){
  const high=heights(image),point=[],uv=[],index=[],relief=thick*.16+.012
  const put=(a,part,z)=>{
    const r=radius(line,a)*part,seen=back?PI-a:a,o=radius(own,seen)*min(part,1)*.985
    const u=.5+o*cos(seen)/2,v=.5+o*sin(seen)/2
    point.push(r*cos(a),r*sin(a),z(u,v)*(back?-1:1));uv.push(u,v)
  }
  for(let i=0;i<=DEEP;i++)for(let j=0;j<=AROUND;j++){const p=i/DEEP,calm=min(1,(1-p)*14);put(j/AROUND*2*PI,p*RIM,(u,v)=>dome(thick,lumpy,p)+(high(u,v)-.5)*relief*calm)}
  const rows=DEEP+1,w=AROUND+1
  for(let i=0;i<DEEP;i++)for(let j=0;j<AROUND;j++){
    const a=i*w+j,b=a+1,c=a+w,d=c+1
    back?index.push(a,b,c,b,d,c):index.push(a,c,b,b,c,d)
  }
  const shape=new T.BufferGeometry;shape.setAttribute('position',new T.Float32BufferAttribute(point,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(index);shape.computeVertexNormals()
  // The first and the last ray are the same place.
  const n=shape.attributes.normal
  for(let i=1;i<rows;i++){const a=i*w,b=a+AROUND,m=[0,1,2].map(k=>n.array[a*3+k]+n.array[b*3+k]),l=hypot(...m)||1;n.setXYZ(a,...m.map(x=>x/l));n.setXYZ(b,...m.map(x=>x/l))}
  const map=texture(image,sharp),look=new T.MeshStandardMaterial({map,color:new T.Color().setScalar(dimmed(metalOf(image))),bumpMap:map,bumpScale:1.1,metalness:.42,roughness:.46,alphaTest:.35})
  return {mesh:new T.Mesh(shape,look),dispose(){shape.dispose();map.dispose();look.dispose()}}
}
/** The edge in the colour of the metal, no photograph shows it: rounded, a little uneven on a lumpy coin. */
function edge(line,thick,lumpy,colour){
  const rings=[[RIM,1],[.996,.9],[1,.62],[1.002,0],[1,-.62],[.996,-.9],[RIM,-1]],w=AROUND+1,point=[],shade=[],index=[],high=dome(thick,lumpy,1)
  for(const [part,z] of rings)for(let j=0;j<w;j++){const a=j/AROUND*2*PI,r=radius(line,a)*(part+(lumpy&&part>.99?.005*sin(a*17+z*5)*sin(a*7):0));point.push(r*cos(a),r*sin(a),high*z);const tone=.62+(lumpy?.16:.05)*sin(a*23+z*2)*sin(a*9-z*3)-.14*Math.abs(z);shade.push(tone,tone,tone)}
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<AROUND;j++){const a=i*w+j,c=a+w;index.push(a,c,a+1,a+1,c,c+1)}
  const shape=new T.BufferGeometry;shape.setAttribute('position',new T.Float32BufferAttribute(point,3));shape.setAttribute('color',new T.Float32BufferAttribute(shade,3));shape.setIndex(index);shape.computeVertexNormals()
  const look=new T.MeshStandardMaterial({color:colour,vertexColors:true,metalness:.55,roughness:.48,side:T.DoubleSide})
  return {mesh:new T.Mesh(shape,look),dispose(){shape.dispose();look.dispose()}}
}
/**
 * Puts the coin into host. urls are front and back, outline their two outlines. onSide(0 or 1) tells which side faces the viewer.
 * Gives back turn(), which turns it over, zoom(k), look(yaw,pitch) and dispose(). It ends by itself when host has left the page.
 */
export async function coinStage(host,{urls,outline,coin,label,onSide}){
  const images=await Promise.all(urls.map(load)),renderer=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=renderer.domElement
  renderer.toneMapping=T.NoToneMapping
  const scene=new T.Scene,camera=new T.PerspectiveCamera(24,1,.1,30),maker=new T.PMREMGenerator(renderer),room=new RoomEnvironment,around=maker.fromScene(room,.04)
  scene.environment=around.texture;scene.environmentIntensity=.95
  const sun=new T.DirectionalLight('#fff4de',2);sun.position.set(-2.4,3,3.2);scene.add(sun)
  const fill=new T.DirectionalLight('#dfe9ff',.7);fill.position.set(3,-1,2.5);scene.add(fill,new T.AmbientLight('#fff',.45))
  // Front and back are photographed apart, so the front gives the outline, widened to fill the same circle as the back.
  const line=outline[0],own=outline[1]
  const middle=line.reduce((sum,r)=>sum+(r/100)**2,0)/line.length,radiusMm=coin.mm/2
  const thick=min(.62,coin.g/(density[coin.metal]*PI*radiusMm**2*middle)/radiusMm),sharp=min(8,renderer.capabilities.getMaxAnisotropy()),lumpy=thick>.24
  const metal=metalOf(images[0]),faces=[side(images[0],line,line,thick,false,sharp,lumpy),side(images[1],line,own,thick,true,sharp,lumpy),edge(line,thick,lumpy,metal.multiplyScalar(dimmed(metal)))],group=new T.Group
  group.add(...faces.map(f=>f.mesh));scene.add(group)
  canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label)
  host.append(canvas)

  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  let yaw=calm?0:-.5,pitch=calm?0:.16,near=1,goal=null,speed=0,seen=-1,frame=0,gone=false,last=0,idle=0
  const draw=()=>{
    const d=5.15/near/min(1,camera.aspect);camera.position.set(0,0,d);camera.lookAt(0,0,0)
    group.rotation.set(pitch,yaw,0,'XYZ');renderer.render(scene,camera)
    const now=cos(yaw)*cos(pitch)>=0?0:1
    if(now!==seen){seen=now;onSide?.(now)}
  }
  const size=()=>{
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(sharpness(w,h));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()
  }
  const wake=()=>{if(!frame&&!gone){last=performance.now();frame=requestAnimationFrame(step)}}
  function step(now){
    frame=0
    if(gone)return
    if(!host.isConnected)return dispose()
    const s=min(.05,(now-last)/1000);last=now
    let busy=false
    if(goal){
      const left=[goal[0]-yaw,goal[1]-pitch],k=1-Math.exp(-s*6.5)
      yaw+=left[0]*k;pitch+=left[1]*k;busy=hypot(...left)>.002
      if(!busy){[yaw,pitch]=goal;goal=null;idle=0}
    }else if(Math.abs(speed)>.02){yaw+=speed*s;speed*=Math.exp(-s*2.4);busy=true}
    draw()
    if(busy)wake()
  }
  const aim=(a,b)=>{speed=0;if(calm){yaw=a;pitch=b;draw()}else{goal=[a,b];wake()}}
  /** To the other side, always onward in the same direction. */
  const turn=()=>{const half=Math.round((goal?.[0]??yaw)/PI);aim((half+1)*PI,0)}
  const zoom=k=>{near=min(2.6,max(.8,near*k));draw()}
  let held=null,moved=0
  canvas.onpointerdown=e=>{if(e.button)return;held={x:e.clientX,y:e.clientY,at:e.timeStamp};moved=0;goal=null;speed=0;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
    if(!held)return
    const x=e.clientX-held.x,y=e.clientY-held.y,s=max(8,e.timeStamp-held.at)/1000
    moved+=hypot(x,y);yaw+=x*.009;pitch=min(1.2,max(-1.2,pitch+y*.009));speed=min(9,max(-9,x*.009/s));held={x:e.clientX,y:e.clientY,at:e.timeStamp};draw()
  }
  canvas.onpointerup=e=>{if(!held)return;const still=e.timeStamp-held.at>90;held=null;if(moved<5)turn();else if(calm||still)speed=0;else wake()}
  canvas.onpointercancel=()=>{held=null}
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-max(-120,min(120,e.deltaY))*.003))},{passive:false})
  canvas.onkeydown=e=>{
    const go={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key]
    if(go){goal=null;yaw+=go[0];pitch=min(1.2,max(-1.2,pitch+go[1]));draw()}
    else if(e.key==='Enter'||e.key===' ')turn()
    else if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.15:1/1.15)
    else return
    e.preventDefault()
  }
  const watch=new ResizeObserver(()=>host.isConnected?size():dispose());watch.observe(host)
  function dispose(){
    if(gone)return
    gone=true;cancelAnimationFrame(frame);watch.disconnect();faces.forEach(f=>f.dispose());around.dispose();maker.dispose();room.dispose?.();renderer.dispose();renderer.forceContextLoss();canvas.remove()
  }
  size()
  if(!calm)aim(.28,.1)
  return {turn,zoom,look(a,b){goal=null;yaw=a;pitch=b;draw()},dispose}
}
