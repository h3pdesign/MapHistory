import * as T from 'three'

// Draws one part of a castle as a thing of its own for the first hall of the museum of castles: the part in colour with its shadow,
// the rest of the castle dimmed and in lines that fade out around it, no land and no sky. Only scripts/castle-pictures.mjs uses this.

// What belongs to each part of src/castles/halls.js, in the metres of its castle (x to the east, z to the south).
//   view   [point, bearing, height angle, distance], as the sights have it; the picture is then cropped to the part
//   ring   the outline that holds the part, seen from above; low and high: from and to which height
//   soil   the ground within the ring belongs to it
//   reach  how far away the rest still shows, in sizes of the part (3)
export const pieces={
  gatehouse:{view:[[22,10,-6],72,15,110],ring:[[9,-22],[18,-22],[18,-19],[31,-19],[36,-14],[36,3],[31,7],[18,7],[18,9.5],[9,9.5]]},
  drawbridge:{view:[[4,0,-24],78,16,60],ring:[[-1,-28.5],[17,-31],[17,-16],[-1,-20]],high:8},
  barbican:{view:[[-107,5,-5],240,24,70],ring:[[-125,-12],[-100.6,-12],[-100.6,1.5],[-125,1.5]]},
  walls:{view:[[143,6,56],42,30,120],ring:[[133,28],[166,28],[166,60],[151,66],[143,84],[117,84],[120,74],[121,62],[127,56],[121,49],[121,40],[127,37]],soil:true},
  battlements:{view:[[17,8,6],232,30,45],ring:[[14,-7],[20,-7],[21,18],[14,20],[15,5]]},
  machicolations:{view:[[-26,30,35],207,8,80],ring:[...Array(20).keys()].map(i=>[-26.5+10.4*Math.sin(i*Math.PI/10),35+10.4*Math.cos(i*Math.PI/10)]),low:14},
  shieldwall:{view:[[5,88,-12],28,16,60],ring:[[-6,-16],[2,-16],[17.5,-13],[17.5,-4],[9.5,-4],[9.5,-7.5],[2,-9.5],[1,-7.8],[-6,-8]]},
  glacis:{view:[[-4,5,50],196,18,95],ring:[[-30,43],[-12.5,45],[-12.5,28],[4,26],[9,45],[26,43],[30,60],[10,63],[-30,61]]},
  keep:{view:[[-14,12,-66],100,18,110],ring:[[-39,-66],[-16,-88],[-12,-91],[-7,-85],[15,-66],[3,-53],[-16,-44]]},
  hall:{view:[[9,3,19],8,14,50],ring:[[3.4,17],[14.5,17],[14.5,21.5],[3.4,21.5]],low:-4},
  chapel:{view:[[0,10,4],128,12,60],ring:[[-14,-2.6],[7.5,-2.6],[11.5,1.5],[11.5,10.5],[-14,10.5]]},
  well:{view:[[11,4,27.4],20,9,15],ring:[[8,24.4],[14,24.4],[14,30.4],[8,30.4]],reach:16},
  privy:{view:[[-80,8,30],196,16,110],ring:[[-102,16.5],[-112,30],[-96,41.5],[-88.5,33],[-60,30.5],[-60,23.5],[-91,27.5]]},
  bastion:{view:[[-65,15,30],235,22,150],ring:[[-96,50],[-38,42],[-35,30],[-48,5],[-55,-2]],soil:true},
  siege:{view:[[-5,2,156],150,14,50],ring:[[-12,142],[3,142],[3,168],[-12,168]],reach:9},
  building:{view:[[-12,3,-22],330,30,62],ring:[[-26,-28.5],[-.8,-28.5],[-.8,-16.5],[-26,-16.5]]}
}

const W=900,H=760,RAW=2,LINE=[250,238,208],CUT=[176,150,112],MOST=24
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const within=`uniform vec2 uRing[${MOST}];uniform int uCorners;uniform vec2 uSpan;
bool belongs(vec3 p){if(p.y<uSpan.x||p.y>uSpan.y)return false;bool odd=false;int j=uCorners-1;for(int i=0;i<uCorners;i++){vec2 a=uRing[i],b=uRing[j];if((a.y>p.z)!=(b.y>p.z)&&p.x<(b.x-a.x)*(p.z-a.y)/(b.y-a.y)+a.x)odd=!odd;j=i;}return odd;}`

/** The part `id` of the castle on stage, the stage of src/castles/view.js, as a canvas. cut is the plane the castle is cut at, if it is. */
export function drawPart(stage,id,cut){
  const piece=pieces[id],{scene,camera,renderer,solid:[stone,inner,earth],dome}=stage.parts(),{ring,low=-1e4,high=1e4,view}=piece
  const lit={uRing:{value:[...Array(MOST).keys()].map(i=>new T.Vector2(...ring[i%ring.length]))},uCorners:{value:ring.length},uSpan:{value:new T.Vector2(low,high)}}
  const clip=cut&&new T.Plane(new T.Vector3(-cut[0][0],0,-cut[0][1]),cut[1]),clips=clip?[clip]:null
  // Light from the left of the eye, whatever the bearing.
  stage.setSun([view[1]-48,40]);stage.look(view,true);stage.paint()
  dome.visible=false;scene.fog=null;renderer.setClearColor(0,0);renderer.setPixelRatio(1)
  const bodies=[],lands=[],fills=[]
  scene.traverse(m=>{if(!m.isMesh)return;if(m.material===stone||m.material===inner)bodies.push(m);else if(m.material===earth)lands.push(m);else if(m.userData.sea)m.visible=false;else fills.push(m)})
  const inRing=(x,y,z)=>{let odd=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [ax,az]=ring[i],[bx,bz]=ring[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd}return odd&&y>=low&&y<=high}
  // Trees and water go, and so do people, tents and tools that do not belong to the part.
  for(const m of bodies){
    const g=m.geometry,p=m.geometry.attributes.position.array,ink=g.attributes.ink.array,keep=[]
    for(let i=0,n=p.length/9;i<n;i++){
      const k=i*9,kind=ink[i*12+3];if(kind===14||kind===16)continue
      if(m.userData.loose===true&&!inRing((p[k]+p[k+3]+p[k+6])/3,(p[k+1]+p[k+4]+p[k+7])/3,(p[k+2]+p[k+5]+p[k+8])/3))continue
      keep.push(i*3,i*3+1,i*3+2)
    }
    g.setIndex(keep)
  }
  // The part alone: whatever lies outside its ring is not drawn and casts no shadow.
  const only=(material,key)=>{const old=material.onBeforeCompile;material.onBeforeCompile=s=>{old?.call(material,s);Object.assign(s.uniforms,lit);if(!s.vertexShader.includes('vAt'))s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;')
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${s.fragmentShader.includes('varying vec3 vAt;')?'':'varying vec3 vAt;'}\n${within}`).replace('#include <clipping_planes_fragment>','if(!belongs(vAt))discard;\n#include <clipping_planes_fragment>')}
    const was=material.customProgramCacheKey();material.customProgramCacheKey=()=>was+key;return material}
  const alone=m=>{const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.clippingPlanes=clips;return only(c,'only')}
  const stone1=alone(stone),inner1=alone(inner),depth1=only(new T.MeshDepthMaterial({side:T.DoubleSide}),'shade')
  for(const m of bodies)m.customDepthMaterial=depth1
  // Floors on the ground lie clearly above it.
  for(const m of lands){m.castShadow=false;m.position.y=-.12;m.updateMatrixWorld()}
  // Places, kinds and the way each face looks, as numbers. 100: a wall seen from inside, that is, where it was cut. 200: land.
  const measure=(type,part)=>new T.ShaderMaterial({side:T.DoubleSide,clipping:!!clip,clippingPlanes:clips,uniforms:{...lit,uSide:{value:0},uPlane:{value:clip?new T.Vector4(...clip.normal,clip.constant):new T.Vector4()}},
    vertexShader:'#include <common>\n#include <clipping_planes_pars_vertex>\nattribute vec4 ink;varying vec3 vAt,vFace;varying float vKind;void main(){vAt=position;vFace=normal;vKind=ink.a*255.;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}',
    fragmentShader:`#include <clipping_planes_pars_fragment>
varying vec3 vAt,vFace;varying float vKind;uniform float uSide;uniform vec4 uPlane;${within}
void main(){
#include <clipping_planes_fragment>
  vec3 at=vAt;float kind=${type==='land'?'200.':'floor(vKind+.5)'};bool back=!gl_FrontFacing;
  ${type==='solid'?'if(back){kind=100.;if(uPlane!=vec4(0.)){vec3 d=vAt-cameraPosition;at=cameraPosition+d*(-(dot(uPlane.xyz,cameraPosition)+uPlane.w)/dot(uPlane.xyz,d));}}':''}
  ${part&&type!=='land'?'if(!belongs(at))discard;':''}
  gl_FragColor=uSide>.5?vec4(kind==100.?vec3(0.):normalize(vFace),1.):vec4(at,kind+1.);
}`})
  const kinds=Object.fromEntries(['solid','room','loose','land'].flatMap(t=>[0,1].map(p=>[t+p,measure(t,p)])))
  const typeOf=m=>m.material===inner?'room':m.userData.loose?'loose':'solid',types=new Map(bodies.map(m=>[m,typeOf(m)]))
  const wear=f=>{for(const m of bodies)m.material=f(m);for(const m of fills)m.visible=false}
  const seen=new Map(fills.map(m=>[m,m.visible]))
  function numbers(part,w,h){
    const target=new T.WebGLRenderTarget(w,h,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),out=[]
    wear(m=>kinds[types.get(m)+part]);for(const m of lands)m.material=kinds['land'+part]
    for(const side of [0,1]){for(const k in kinds)kinds[k].uniforms.uSide.value=side
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);const a=new Float32Array(w*h*4);renderer.readRenderTargetPixels(target,0,0,w,h,a);out.push(a)}
    renderer.setRenderTarget(null);target.dispose();for(const m of lands)m.material=earth
    return out
  }
  // First small, to find the part. Then the picture is laid around it.
  camera.aspect=W/H;camera.updateProjectionMatrix();renderer.setSize(W,H,false)
  const [found]=numbers(1,W/2,H/2),box=[1e9,1e9,-1,-1],mid=[0,0,0];let n=0
  for(let i=0;i<found.length;i+=4){const k=found[i+3]-1;if(k<0||k===200&&!(piece.soil&&inRing(found[i],found[i+1],found[i+2])))continue
    const x=i/4%(W/2),y=H/2-1-(i/4/(W/2)|0);box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x+1);box[3]=Math.max(box[3],y+1);n++;for(let j=0;j<3;j++)mid[j]+=found[i+j]}
  mid.forEach((v,j)=>mid[j]=v/n)
  const scale=Math.min(W*.66/(box[2]-box[0])/2,H*.66/(box[3]-box[1])/2),full=[W*scale,H*scale],w=W*RAW,h=H*RAW
  camera.setViewOffset(...full.map(v=>v*RAW),((box[0]+box[2])*scale-W/2)*RAW,(box[3]*2*scale-H*.86)*RAW,w,h);camera.updateProjectionMatrix()
  renderer.setSize(w,h,false)
  const shot=()=>{const c=Object.assign(document.createElement('canvas'),{width:w,height:h}),d=c.getContext('2d',{willReadFrequently:true});renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);d.drawImage(stage.canvas,0,0);return d.getImageData(0,0,w,h).data}
  const [all,allSide]=numbers(0,w,h),[own,ownSide]=numbers(1,w,h)
  wear(m=>types.get(m)==='room'?inner:stone);for(const [m,v] of seen)m.visible=v
  const rest=shot()
  let colour
  if(clip)colour=rest
  else{wear(m=>types.get(m)==='room'?inner1:stone1);colour=shot()}
  // The shadow on the ground.
  const dark=new T.ShadowMaterial({opacity:1}),none=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
  wear(()=>none);for(const m of lands)m.material=dark
  const shade=shot()

  // Put together: distances are in parts of the width.
  const size=w*h,mine=new Uint8Array(size),far=new Float32Array(size).fill(1e6),flip=p=>((h-1-(p/w|0))*w+p%w)*4
  for(let p=0;p<size;p++){const i=flip(p),k=own[i+3]-1;if(k>=0&&(k<200||piece.soil&&inRing(own[i],own[i+1],own[i+2]))){mine[p]=1;far[p]=0}}
  for(let p=0;p<size;p++){const x=p%w;if(x)far[p]=Math.min(far[p],far[p-1]+1);if(p>=w){far[p]=Math.min(far[p],far[p-w]+1);if(x)far[p]=Math.min(far[p],far[p-w-1]+1.414);if(x<w-1)far[p]=Math.min(far[p],far[p-w+1]+1.414)}}
  for(let p=size-1;p>=0;p--){const x=p%w;if(x<w-1)far[p]=Math.min(far[p],far[p+1]+1);if(p<size-w){far[p]=Math.min(far[p],far[p+w]+1);if(x<w-1)far[p]=Math.min(far[p],far[p+w+1]+1.414);if(x)far[p]=Math.min(far[p],far[p+w-1]+1.414)}}
  /** Whether a line runs between two points: an edge, a step in depth or another material. */
  const eye=camera.position
  function edge(at,side,i,j){
    const a=at[i+3]-1,b=at[j+3]-1,solidA=a>=0&&a<200,solidB=b>=0&&b<200
    if(!solidA&&!solidB)return 0
    if(solidA!==solidB)return 1
    if((a===13)!==(b===13)||(a===100)!==(b===100))return 1
    if(side[i]*side[j]+side[i+1]*side[j+1]+side[i+2]*side[j+2]<.86&&a!==100)return .8
    const dx=at[j]-at[i],dy=at[j+1]-at[i+1],dz=at[j+2]-at[i+2],away=Math.hypot(at[i]-eye.x,at[i+1]-eye.y,at[i+2]-eye.z)
    return Math.abs(dx*side[i]+dy*side[i+1]+dz*side[i+2])>.12+away*.004?1:0
  }
  const layer=()=>Object.assign(document.createElement('canvas'),{width:w,height:h}),body=layer(),lines=layer(),ground=layer(),B=new ImageData(w,h),L=new ImageData(w,h),G=new ImageData(w,h)
  const span=Math.hypot(...[0,1].map(k=>Math.max(...ring.map(r=>r[k]))-Math.min(...ring.map(r=>r[k]))))/2,most=piece.reach||3,b=B.data,l=L.data,g=G.data
  for(let p=0;p<size;p++){
    const x=p%w,y=p/w|0,i=flip(p),o=p*4,k=own[i+3]-1,rim=smooth(0,.13,Math.min(x,w-x)/w)*smooth(0,.13,y/h)*smooth(0,.06,(h-y)/h),fade=(1-smooth(0,.3,far[p]/w))*rim
    if(mine[p]){
      if(k===100&&!clip){const light=.92+.08*Math.sin((x+y)*.35);for(let j=0;j<3;j++)b[o+j]=CUT[j]*light}
      else for(let j=0;j<3;j++)b[o+j]=colour[o+j]
      b[o+3]=255
    }else{g[o+3]=shade[o+3]*.55*(1-smooth(.02,.24,far[p]/w))*rim}
    const kind=all[i+3]-1
    if(kind<0||kind>=200&&x&&y)if(!(all[i+3+4]>0&&all[i+3+4]<=200)&&!(i>=w*4&&all[i+3-w*4]>0&&all[i+3-w*4]<=200))continue
    const away=1-smooth(most*.5,most,Math.hypot(all[i]-mid[0],all[i+2]-mid[2])/span),near=fade*(kind>=0?away:1)
    let line=0
    if(x<w-4&&y<h-4)line=Math.max(edge(all,allSide,i,i+12),edge(all,allSide,i,i-w*12))
    const over=mine[p]&&(kind<0||kind>=200||inRing(all[i],all[i+1],all[i+2]))
    if(over)continue
    const tone=(rest[o]*.3+rest[o+1]*.59+rest[o+2]*.11),dim=mine[p]||kind<0||kind>=200?0:.42*near*near,a=Math.max(dim,line*(mine[p]?.3:.85)*near)
    if(a>0){for(let j=0;j<3;j++)l[o+j]=line?LINE[j]:tone*[.56,.52,.44][j]+[36,30,20][j];l[o+3]=a*255}
  }
  body.getContext('2d').putImageData(B,0,0);lines.getContext('2d').putImageData(L,0,0);ground.getContext('2d').putImageData(G,0,0)
  const out=Object.assign(document.createElement('canvas'),{width:W,height:H}),d=out.getContext('2d');d.imageSmoothingQuality='high'
  d.filter='blur(2px)';d.drawImage(ground,0,0,W,H);d.filter='none'
  const front=layer(),f=front.getContext('2d');f.drawImage(lines,0,0)
  // Lines behind the part, its shadow on them, the part, and the lines of what stands before it.
  d.drawImage(lines,0,0,W,H)
  d.save();d.shadowColor='#0009';d.shadowBlur=22;d.shadowOffsetX=9;d.shadowOffsetY=12;d.drawImage(body,0,0,W,H);d.restore()
  f.globalCompositeOperation='destination-in';f.drawImage(body,0,0);d.drawImage(front,0,0,W,H)
  return out
}
