import {t} from './i18n.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {makeTerrain} from './terrain.js'
import {readDEM} from './geo.js'
import {tone,onTone} from './battles/tones.js'
import {dragMoves,trackpad,turnKeys} from './trackpad.js'
import {fetch} from './files.js'
import {battleGuns} from './battleGuns.js'
import {seaLight} from './seaLight.js'
import {seaSmoke,puff} from './seaSmoke.js'
import {groundMaterial,surroundings,heightTexture,skyDome,weather} from './battleLand.js'
import {growth} from './battleGrowth.js'
import {works} from './battleWorks.js'
import {troops} from './battleTroops.js'
import {onBridge,ranks} from './battles/ranks.js'
import {dressesOf} from './battles/unitLooks.js'
import {flyingArrows} from './battleArrows.js'
import {battleBanners} from './battleBanners.js'
import {sceneOf,skyOf,airAt} from './battles/scenes.js'

// Least-squares fit from the 1200 × 702 plan to WGS 84 using the five
// landmarks listed in docs/battles.md. Use the same fit for the ink and troops.
const a=.000103592739,b=.000000601309162,c=4.35482766
const d=-.000000912686819,e=-.0000642089824,f=50.6941549
const det=a*e-b*d
const clamp=(v,low=0,high=1)=>Math.max(low,Math.min(high,v))

// The other battles store heights on the grid of the printed plan itself, as
// little-endian 16-bit decimetres, so plan and terrain share one rectangle.
function planGrid(buffer,{nx,ny,width,depth}){
  const view=new DataView(buffer),values=new Float32Array(nx*ny)
  let min=Infinity,max=-Infinity
  for(let i=0;i<values.length;i++){
    const z=values[i]=view.getInt16(2*i,true)/10
    min=Math.min(min,z);max=Math.max(max,z)
  }
  return {nx,ny,width,depth,values,min,max}
}
// Woods, houses and water of the plan, and how bright its paper is
async function pictureOf(name){
  const image=new Image()
  image.src=`./battles/${name}.webp`
  await image.decode()
  return image
}
function pixels(image,width,height){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
  canvas.width=width;canvas.height=height
  g.drawImage(image,0,0,width,height)
  return g.getImageData(0,0,width,height)
}
function paperOf(image){
  const {data}=pixels(image,80,60),all=[]
  for(let i=0;i<data.length;i+=4)all.push((data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722)/255)
  return all.sort((x,y)=>x-y)[Math.floor(all.length*.82)]
}

// What a slow device goes without, step by step: fewer pixels first, then shadows and fine forms, then trees, at last the landscape.
const steps=[{pixels:1},{pixels:.75},{pixels:.75,plain:true,dark:false},{pixels:.6,plain:true,dark:false,share:.5},{pixels:.5,plain:true,dark:false,share:.25,lone:true}]
// How far down this device had to go. The next battle begins there.
let step=0

/** Cuts the ground into tiles, each with every point of the heights and with every second one for the view from afar. */
function tilesOf(mesh,nx,ny,size=70){
  const {geometry,material}=mesh,position=geometry.attributes.position,tiles=[]
  geometry.setDrawRange(0,0)
  const line=(from,to,step)=>{const list=[];for(let i=from;i<to;i+=step)list.push(i);return [...list,to]}
  for(let y=0;y<ny-1;y+=size)for(let x=0;x<nx-1;x+=size){
    const right=Math.min(nx-1,x+size),low=Math.min(ny-1,y+size),box=new T.Box3(),point=new T.Vector3()
    for(let j=y;j<=low;j++)for(let i=x;i<=right;i++)box.expandByPoint(point.fromBufferAttribute(position,j*nx+i))
    tiles.push([1,2].map(step=>{
      const g=new T.BufferGeometry(),xs=line(x,right,step),ys=line(y,low,step),index=[]
      for(let j=1;j<ys.length;j++)for(let i=1;i<xs.length;i++){
        const a=ys[j-1]*nx+xs[i-1],b=ys[j-1]*nx+xs[i],c=ys[j]*nx+xs[i-1],d=ys[j]*nx+xs[i]
        index.push(a,c,b,b,c,d)
      }
      for(const k in geometry.attributes)g.setAttribute(k,geometry.attributes[k])
      g.setIndex(index)
      g.boundingSphere=box.getBoundingSphere(new T.Sphere())
      const tile=new T.Mesh(g,material)
      mesh.add(tile)
      return tile
    }))
  }
  return tiles
}
/**
 * @param host element that gets the canvas
 * @param image the plan
 * @param refresh called when the view has moved
 * @param play what happens: guns [[unit, model]], state(i) of a unit, time(), playing(), shots() and fights() going on, pace() in seconds per phase
 */
export async function battleTerrain(host,image,refresh,battle,entry,play){
  const {grid,gain,plan,title,units,colours}=battle,look=sceneOf(battle.id),{guns}=play
  const [res,coverImage]=await Promise.all([fetch(grid?.file||'./waterloo.tif'),pictureOf(battle.id+'-land')])
  if(!res.ok)throw Error('Missing battlefield elevation')
  const buffer=await res.arrayBuffer()
  const [data]=await Promise.all([grid?planGrid(buffer,grid):readDEM(buffer),image.decode()])
  const {width,depth,nx,ny,bounds:[west,south,east,north]=[]}=data
  // One unit of the scene is one of the 1200 of the plan.
  const unit=1200/width,W=1200,D=depth*unit
  const phone=matchMedia('(pointer:coarse)').matches||innerWidth<700,still=matchMedia('(prefers-reduced-motion:reduce)').matches

  const terrain=makeTerrain(data),{mesh}=terrain,{uv,position}=mesh.geometry.attributes
  mesh.material.dispose()
  const heights=Float32Array.from({length:nx*ny},(_,i)=>position.getY(i)),{texture:heightMap,low,span}=heightTexture(data,heights)
  // The material samples the original full-resolution plan without a second raster warp.
  const planUV=(u,v)=>{
    if(grid)return [u,v]
    const lon=west+u*(east-west)-c,lat=south+v*(north-south)-f
    return [(e*lon-b*lat)/det/1200,1-(a*lat-d*lon)/det/702]
  }
  if(!grid)for(let i=0;i<uv.count;i++)uv.setXY(i,...planUV(uv.getX(i),uv.getY(i)))

  const renderer=new T.WebGLRenderer({antialias:!phone||devicePixelRatio<2.5,alpha:true,stencil:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.12
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label',title)
  host.prepend(canvas)
  const scene=new T.Scene()
  const rows=skyOf(battle,entry,look),light=seaLight({wind:look.wind,swell:0,sky:rows}),u=light.uniforms
  Object.assign(u,{uHeight:{value:heightMap},uSize:{value:new T.Vector2(W,D)},uGrid:{value:new T.Vector2(nx,ny)},uRise:{value:1},uMist:{value:0},uLight:{value:0},uSnow:{value:look.snow||0}})
  const land=groundMaterial(light,look),ground=land.uniforms
  mesh.material=land.inside
  const tiles=tilesOf(mesh,nx,ny)
  const beyond=new T.Mesh(surroundings(W,D,(x,z)=>planUV(x/W+.5,.5-z/D)),land.outside)
  beyond.frustumCulled=false
  const heaven=skyDome(light)
  // The historical map lies on a block of earth, as on a table.
  const table=new T.Group()
  table.add(terrain.rim,terrain.shadow)
  scene.add(mesh,beyond,heaven,table)
  const chart=new T.CanvasTexture(image),cover=new T.CanvasTexture(coverImage)
  chart.anisotropy=Math.min(phone?4:8,renderer.capabilities.getMaxAnisotropy())
  ground.chart.value=chart;ground.cover.value=cover
  ground.uPaper.value=paperOf(image);ground.sharpen.value=grid?0:1
  ground.uInterval.value=terrain.interval;ground.uMetres.value=span;ground.uLow.value=low
  ground.uIce.value=look.ice||0
  ground.uField.value=clamp(190*unit,7,26)
  const [o,right,upward]=[[0,0],[1,0],[0,1]].map(p=>planUV(...p))
  ground.uTurn.value.set(right[0]-o[0],upward[0]-o[0],o[0],right[1]-o[1],upward[1]-o[1],o[1],0,0,1)
  function tint({paper,ink,colour,dim=1}){
    ground.toneColour.value=paper?colour:-1
    ground.dim.value=dim
    if(paper){ground.tonePaper.value.fromArray(paper).multiplyScalar(grid?1.12:1);ground.toneInk.value.fromArray(ink)}
  }
  tint(tone)
  const stopTone=onTone(()=>{tint(tone);joined=false;request()})

  const settings={gain},sharp=phone?1536:2048
  let painted,joined=false,landscape=false,figures=true
  // Where troops stand the wood opens.
  const cw=160,ch=Math.round(cw*D/W),clearing=new Uint8Array(cw*ch),clearMap=new T.DataTexture(clearing,cw,ch,T.RedFormat)
  clearMap.minFilter=clearMap.magFilter=T.LinearFilter
  const shared={...u,uClear:{value:clearMap},uPlanFrom:{value:new T.Vector2(-W/2,-D/2)},uPlanSize:{value:new T.Vector2(W,D)}}
  const flat=pixels(coverImage,coverImage.naturalWidth,coverImage.naturalHeight),wetAt=([x,y])=>flat.data[(clamp(Math.floor(y/plan.height*flat.height),0,flat.height-1)*flat.width+clamp(Math.floor(x/1200*flat.width),0,flat.width-1))*4+2]>128
  const across=(p,to=new T.Vector3())=>spot(p,to)
  const here=new T.Vector3(),there=new T.Vector3()
  const at=p=>{across(p,here);return [here.x,here.z]}
  const built=look.works?works(scene,shared,{at,...look.works}):null
  // Trees and houses are only made once somebody wants to see the landscape.
  let grown=null,ended=false
  async function grow(){
    grown={update(){},dispose(){}}
    let photo=null
    if(look.photo){
      const image=await pictureOf(battle.id+'-ground').catch(()=>null)
      if(ended)return
      if(image){
        photo=pixels(image,1200,Math.round(plan.height))
        ground.uPhoto.value=new T.CanvasTexture(image);ground.uReal.value=1
        painted=null
      }
    }
    grown=growth(scene,shared,{at,plan,cover:flat,photo,scene:look,phone})
    if(photo)set(settings.gain,!!ground.uContours.value,landscape,figures)
  }

  const kinds=new Set(),boats=units.some(([, type])=>type==='Ships')
  const wardrobe=dressesOf(battle.id,units,look.dress,colours.length)
  units.forEach(([, type],i)=>{
    for(const w of wardrobe.worn[i])kinds.add(type==='Cavalry'?'horse'+w:type==='Armour'?'tank':type==='Ships'?'ship':(type==='Archers'?'bow':'foot')+w)
    if(boats)kinds.add('boat')
  })
  const banners=entry.year>1900?null:battleBanners(scene,shared,battle.id,units),men=troops(scene,shared,{colours:wardrobe.armies.map(a=>colours[a]),dress:wardrobe.dress,kinds,phone,bare:true}),armament=guns.length?battleGuns(scene,guns.map(g=>g[1])):null
  const smoke=seaSmoke(scene,light,phone?1100:2600),sky=weather(scene,light,phone?800:1400),arrows=units.some(([, type])=>type==='Archers')?flyingArrows(scene,phone):null

  const camera=new T.PerspectiveCamera(30,1,1,12000),controls=new OrbitControls(camera,canvas)
  controls.minPolarAngle=.001
  controls.maxPolarAngle=1.5
  controls.maxTargetRadius=900
  controls.enableDamping=!still
  controls.dampingFactor=.09
  controls.screenSpacePanning=false
  let w,h,whole=1500,goal=0,frame=0,last=0,clock=0,touched=performance.now(),asked=true,ratio=1,spent=0,counted=-6,wanted=false
  const zoomed=()=>whole/camera.position.distanceTo(controls.target)
  // Troops are drawn far larger than they were. Going nearer, they grow more slowly than the land around them.
  const inPixels=()=>2*camera.position.distanceTo(controls.target)*Math.tan(camera.fov*Math.PI/360)/h
  const manSize=()=>Math.min(70,(landscape?6:8.5)*zoomed()**.74)*(phone?.9:1)*(look.men||1)*inPixels()
  const gunSize=()=>Math.min(190,(landscape?24:28)*zoomed()**.62)*(phone?.85:1)*(look.men||1)*inPixels()

  function request(){asked=true;touched=performance.now();if(!frame&&w&&h){last=performance.now();frame=requestAnimationFrame(tick)}}
  function spot([x,y],to){
    const s=grid?x/1200:(a*x+b*y+c-west)/(east-west)
    const v=grid?y/plan.height:(north-d*x-e*y-f)/(north-south)
    // Interpolate on the same pair of triangles as the rendered terrain.
    const col=clamp(s*(nx-1),0,nx-1),row=clamp(v*(ny-1),0,ny-1)
    const i=Math.min(nx-2,Math.floor(col)),j=Math.min(ny-2,Math.floor(row)),dx=col-i,dy=row-j,k=j*nx+i
    const height=dx+dy<=1
      ?heights[k]*(1-dx-dy)+heights[k+1]*dx+heights[k+nx]*dy
      :heights[k+nx+1]*(dx+dy-1)+heights[k+1]*(1-dy)+heights[k+nx]*(1-dx)
    return to.set((s-.5)*W,(height-low)*settings.gain*unit,(v-.5)*D)
  }
  const heightOf=(x,z)=>{
    const col=clamp((x/W+.5)*(nx-1),0,nx-1),row=clamp((z/D+.5)*(ny-1),0,ny-1),i=Math.min(nx-2,Math.floor(col)),j=Math.min(ny-2,Math.floor(row)),p=col-i,q=row-j,k=j*nx+i
    return ((heights[k]*(1-p)+heights[k+1]*p)*(1-q)+(heights[k+nx]*(1-p)+heights[k+nx+1]*p)*q-low)*settings.gain*unit
  }

  // What each unit shows: its figures walk to their places in the formation, so that lines form and break up.
  const view=units.map(([army,type],i)=>{
    const n=type==='Ships'?2:type==='Armour'?5:type==='Artillery'?5:type==='Cavalry'?phone?10:16:phone?24:36
    return {army,type,n,worn:wardrobe.worn[i],yaw:null,at:Array.from({length:n},()=>[0,0,0]),step:i*1.7,aim:0,pace:0,salvo:1+i*.37%3,seen:0,shape:'',gun:guns.findIndex(g=>g[0]===i),kick:0}
  })
  const random=Math.random,turned=(from,to,k)=>from+(((to-from)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI)*k
  const frustum=new T.Frustum(),toClip=new T.Matrix4(),ball=new T.Sphere(),dry=!look.snow&&['summer','desert'].includes(look.season),modern=entry.year>1900,old=!!look.old
  let man=5
  function march(t,dt,jumped){
    man=manSize()
    const gun=gunSize(),close=man/inPixels(),gunPx=gun/inPixels()
    clearing.fill(0)
    men.begin();banners?.begin()
    if(!figures){
      for(const v of view){v.yaw=v.front=null;if(v.gun>=0)armament.put(v.gun,null)}
      men.end(false);banners?.end(false)
      clearMap.needsUpdate=true
      return
    }
    units.forEach((_,i)=>{
      const v=view[i],s=play.state(i)
      if(!s){v.yaw=null;if(v.gun>=0)armament.put(v.gun,null);v.seen=0;v.front=null;return}
      spot(s.place,here)
      const x=here.x,y=here.y,z=here.z
      spot(s.toward,there)
      const want=Math.atan2(there.z-z,there.x-x),fresh=v.yaw===null||jumped
      v.yaw=fresh?want:turned(v.yaw,want,1-Math.exp(-dt*2.6))
      const soft=fresh?1:1-Math.exp(-dt*3)
      const walking=s.moving&&play.playing()?1:0
      v.pace+=(walking-v.pace)*soft
      const wet=boats&&v.type!=='Ships'&&wetAt(s.place),bows=v.type==='Archers',foot=v.type==='Infantry'||v.type==='Airborne'||bows
      const shape=v.type==='Ships'?'boats':wet?'boats':v.type==='Armour'?'tanks':v.type==='Cavalry'?s.moving&&!s.fight?'trot':'horse':v.type==='Artillery'?'crew':foot&&onBridge(look.works?.bridge,s.place)?'file':s.square?'square':modern||bows?'open':look.dress[v.army]?.pikes||old?'block':s.moving&&!s.fight?'column':'line'
      const n=wet?4:v.n,places=ranks(shape,n),scale=v.type==='Artillery'?gun/3.1:v.type==='Ships'?man*.95:wet?man*.8:man
      const aim=s.fight&&!wet&&(foot?v.pace<.6:v.type==='Cavalry')?1:0
      v.aim+=(aim-v.aim)*soft
      v.step+=dt*(v.type==='Cavalry'?9.5:7.5)*(.35+.65*v.pace)
      v.seen=Math.min(1,fresh?1:v.seen+dt*2)
      ball.center.set(x,y,z);ball.radius=man*14
      const inView=frustum.intersectsSphere(ball),fine=!steps[step].plain&&close>(phone?17:12)&&camera.position.distanceTo(ball.center)<camera.position.distanceTo(controls.target)*1.7
      const level=fine?0:close>9&&!steps[step].plain?1:2,cos=Math.cos(v.yaw),sin=Math.sin(v.yaw)
      v.x=x;v.y=y;v.z=z;v.front??=[]
      v.front.length=0
      for(let k=0;k<n;k++){
        const p=v.at[k],[fx,fz,face=0]=places[k],hurry=Math.hypot(fx-p[0],fz-p[1])
        const go=fresh||v.shape===''?1:1-Math.exp(-dt*(1.5+(k*7%5)*.25))
        p[0]+=(fx-p[0])*go;p[1]+=(fz-p[1])*go;p[2]=turned(p[2],face*Math.PI/2,go)
        const seed=((i*37+k*101)%997)/997,jx=(seed-.5)*.16,jz=((seed*13)%1-.5)*.14
        const lx=(p[0]+jx)*scale,lz=(p[1]+jz)*scale,px=x+cos*lx-sin*lz,pz=z+sin*lx+cos*lz
        const pace=Math.max(v.pace,Math.min(1,hurry*2)*(go<1?1:0)),yaw=v.yaw+p[2]
        if(foot&&!wet&&(shape==='square'||shape==='open'||p[0]>=places[0][0]-.3))v.front.push([px,pz,yaw])
        if(!inView)continue
        const bears=k===(v.type==='Cavalry'?Math.floor(n/2):shape==='line'?Math.ceil(n/3)+5:shape==='column'?3:shape==='file'?4:shape==='block'?Math.floor(n/2):-1)&&!modern&&!bows&&!wet&&shape!=='square',wears=v.worn[Math.floor(k*v.worn.length/n)],flag=foot&&bears&&look.dress[v.army]?.flags!==false
        if(bears&&banners){const c=Math.cos(yaw),s=Math.sin(yaw),tall=scale*v.seen,a=v.type==='Cavalry'?.05:.1,b=v.type==='Cavalry'?.17:.03;banners.put(i,px+(c*a-s*b)*tall,pz+(s*a+c*b)*tall,tall,v.type==='Cavalry')}
        const pike=wardrobe.dress[wears].pikes&&k%8>1&&k%8<7
        const kind=v.type==='Ships'?'ship':wet?'boat':v.type==='Armour'?'tank':v.type==='Cavalry'?'horse'+wears+(k*5+i)%3:flag?'flag'+wears:bows?'bow'+wears:pike&&foot?'pike'+wears:'foot'+wears
        // A rank does not fall down to its aim in the same instant.
        const ready=v.type==='Artillery'?0:clamp(v.aim*1.6-seed*.6)
        men.put(kind,level,wears,px,pz,yaw,(v.type==='Artillery'?gun/3.3:scale)*v.seen,v.step+(shape==='open'||v.type==='Cavalry'?seed*6.28:(k%2)*.12),wet||v.type==='Ships'||v.type==='Armour'?0:pace,ready,seed)
      }
      v.shape=shape
      if(v.gun>=0){v.kick=Math.max(0,v.kick-dt*1.4);armament.put(v.gun,here.set(x,y,z),v.yaw,gun*v.seen,v.kick*v.kick,steps[step].plain||gunPx<36?2:inView&&gunPx>95&&!phone?0:1)}
      // Trees make room.
      const reach=scale*(foot?6.5:7),r=Math.ceil(reach/W*cw)+1,mx=(x/W+.5)*cw,mz=(z/D+.5)*ch
      for(let q=Math.max(0,Math.floor(mz-r));q<Math.min(ch,mz+r);q++)for(let p=Math.max(0,Math.floor(mx-r));p<Math.min(cw,mx+r);p++){
        const k=255*clamp(1.7-Math.hypot((p+.5-mx)/cw*W,(q+.5-mz)/ch*D)/reach*1.2)
        if(k>clearing[q*cw+p])clearing[q*cw+p]=k
      }
    })
    men.end(!steps[step].lone);banners?.end(!steps[step].lone)
    clearMap.needsUpdate=true
  }

  // Shots, smoke, dust and fire between two moments of the clock
  const landing=[]
  let beat=0
  const windX=u.uWind.value.x,windZ=u.uWind.value.y
  function battleFire(from,to){
    const dt=to-from,big=man/5
    const before=Math.floor(beat);beat+=dt/play.pace()*4
    if(Math.floor(beat)>before)for(const {unit:i,target,ship} of play.shots()){
      const v=view[i]
      if(v.yaw===null||!v.front)continue
      spot(target,there)
      // Every second man of a body of archers looses, and the arrows fall over the width of the enemy's front.
      if(v.type==='Archers'){
        const dx=there.x-v.x,dz=there.z-v.z
        for(const [x,z] of v.front)if(random()<(phone?.3:.55)){const X=x+dx+(random()-.5)*man*7,Z=z+dz+(random()-.5)*man*7;arrows.shoot([x,heightOf(x,z)+man*.9,z],[X,heightOf(X,Z)+man*.2,Z],to+random()*play.pace()*.2,man*.62)}
        continue
      }
      const gun=gunSize(),yaw=Math.atan2(there.z-v.z,there.x-v.x),dx=Math.cos(yaw),dz=Math.sin(yaw),out=ship?man*3:gun*.5,at=to+random()*.25
      const from3=[v.x+dx*out,v.y+(ship?man*.9:gun*.22),v.z+dz*out],bore=ship?man*1.1:gun*.3
      v.kick=1
      smoke.puff(puff.flash,from3,[dx*bore*3,bore*.2,dz*bore*3],at,.2,bore*.35,bore*1.5)
      for(let k=0;k<(phone?2:4);k++)smoke.puff(modern&&!ship?puff.dust:puff.smoke,[from3[0]+dx*bore*k*.5,from3[1],from3[2]+dz*bore*k*.5],[dx*bore*(4.5-k)+(random()-.5)*bore,bore*(.3+random()*.4),dz*bore*(4.5-k)+(random()-.5)*bore],at+k*.03,modern?4:10+random()*9,bore*.4,bore*(1.7+random()*1.4))
      landing.push({at:to+play.pace()*.25,x:there.x+(random()-.5)*man*5,z:there.z+(random()-.5)*man*5,big:ship?2.2:modern?1.5:1})
    }
    for(let k=landing.length-1;k>=0;k--){
      const hit=landing[k]
      if(hit.at>to)continue
      landing.splice(k,1)
      const y=heightOf(hit.x,hit.z),r=man*.55*hit.big,water=wetAt([(hit.x/W+.5)*1200,(hit.z/D+.5)*plan.height])
      if(!water){smoke.puff(puff.flash,[hit.x,y+r*.5,hit.z],[0,1,0],hit.at,.16,r*.5,r*1.6);for(let n=0;n<4;n++)smoke.puff(n&&!modern?puff.dust:puff.dark,[hit.x,y+r*.4,hit.z],[(random()-.5)*r*2,r*(2.2+random()*2),(random()-.5)*r*2],hit.at,1.6+random()*2.4,r*.4,r*(1.4+random()))}
      else for(let n=0;n<5;n++)smoke.puff(puff.splash,[hit.x+(random()-.5)*r,y+.2,hit.z+(random()-.5)*r],[0,4+n*1.6*Math.sqrt(big),0],hit.at,1.9,r*.35,r*(1.1-n*.12))
    }
    units.forEach((_,i)=>{
      const v=view[i]
      if(v.yaw===null||!v.front)return
      const s=play.state(i)
      if(!s)return
      if(s.fight&&v.front.length&&v.shape!=='boats'){
        v.salvo-=dt
        if(modern){
          if(random()<dt*7){const [x,z,yaw]=v.front[Math.floor(random()*v.front.length)],q=man*.62;smoke.puff(puff.flash,[x+Math.cos(yaw)*q,heightOf(x,z)+man*.76,z+Math.sin(yaw)*q],[0,0,0],to,.09,man*.05,man*.22)}
          if(random()<dt*.8){const [x,z]=v.front[Math.floor(random()*v.front.length)],q=man*3.4*(1+random());smoke.puff(puff.dust,[x+Math.cos(v.yaw)*q,heightOf(x,z)+man*.2,z+Math.sin(v.yaw)*q],[0,man*.8,0],to,2+random()*2,man*.2,man*1.1)}
        }else if(old){
          // Feet stir up the ground where men push against each other.
          if(dry&&random()<dt*(phone?1:2.2)){const [x,z]=v.front[Math.floor(random()*v.front.length)];smoke.puff(puff.dust,[x,heightOf(x,z)+man*.12,z],[(random()-.5)*man*.4,man*.2,(random()-.5)*man*.4],to,2+random()*2,man*.2,man*(.8+random()*.6))}
        }else if(v.salvo<0){
          // A volley runs along the front, and its smoke hangs before the line.
          v.salvo=2.6+random()*2.6
          v.front.forEach(([x,z,yaw],k)=>{
            const dx=Math.cos(yaw),dz=Math.sin(yaw),q=man*.95,at=to+k*.035+random()*.12,y=heightOf(x,z)+man*.8
            smoke.puff(puff.flash,[x+dx*q,y,z+dz*q],[dx*man,0,dz*man],at,.13,man*.06,man*.3)
            if(k%(phone?3:2)===0)smoke.puff(puff.smoke,[x+dx*q,y,z+dz*q],[dx*man*(1.6+random()),man*.12,dz*man*(1.6+random())],at,7+random()*9,man*.16,man*(1+random()*.9))
          })
        }
      }
      // Hooves and tracks raise dust, in snow a white one.
      if((v.type==='Cavalry'||v.type==='Armour')&&v.pace>.4&&(dry||look.snow)&&random()<dt*(phone?3:7))
        smoke.puff(look.snow?puff.smoke:puff.dust,[v.x-Math.cos(v.yaw)*man*2+(random()-.5)*man*4,v.y+man*.15,v.z-Math.sin(v.yaw)*man*2+(random()-.5)*man*4],[(random()-.5)*man*.5,man*.25,(random()-.5)*man*.5],to,2.4+random()*2.6,man*.3,man*(1.2+random()))
    })
    const t=play.time()
    for(const [a,b,x,y,size=1] of look.fires){
      if(t<a||t>b)continue
      spot([x,y],here)
      const r=5*size
      if(random()<dt*9)smoke.puff(puff.fire,[here.x+(random()-.5)*r*2,here.y+r*.25,here.z+(random()-.5)*r*2],[0,r*.3,0],to-random()*dt,.9+random()*.8,r*.18,r*.5)
      if(random()<dt*3.2)smoke.puff(puff.dark,[here.x+(random()-.5)*r*1.6,here.y+r*.5,here.z+(random()-.5)*r*1.6],[windX*2,r*.9,windZ*2],to-random()*dt,11+random()*9,r*.45,r*(2+random()*1.6))
    }
    // Powder smoke lies over a place where men have fought for long.
    for(const [x,y] of play.fights())if(random()<dt*(phone?.8:1.6)&&!modern&&!old){
      spot([x+(random()-.5)*34,y+(random()-.5)*34],here)
      smoke.puff(puff.smoke,[here.x,here.y+man*.5,here.z],[(random()-.5)*3,.4,(random()-.5)*3],to-random()*dt,14+random()*10,man*.6,man*(2.2+random()*1.6))
    }
  }

  let lastT=null,seenFrom=new T.Matrix4()
  function lightUp(t){
    if(!landscape){
      // Even daylight, so that the map can be read at every hour
      u.uSun.value.set(-.6,.68,-.42);u.uSunColour.value.set(2.2,2.05,1.85);u.uZenith.value.set(.3,.36,.44);u.uHorizon.value.set(.62,.63,.62)
      u.uCloud.value=u.uMist.value=u.uHaze.value=0;u.uLight.value=.06
      sky.set(0,0,ratio)
      armament?.light(u)
      return
    }
    const [,,mist,rain,snowfall]=airAt(look.weather,t),{dark}=light.at(t)
    u.uMist.value=mist
    u.uHaze.value+=Math.min(.5,play.fights().length*.09)
    // Nights are lighter than they were, so that the map can be read.
    u.uLight.value=.05+.13*dark
    sky.set(rain,snowfall,ratio)
    armament?.light(u)
  }
  function sharpness(){
    ratio=Math.min(phone?1.75:2,devicePixelRatio)*(landscape?steps[step].pixels:Math.max(.75,steps[step].pixels))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    ground.uDetail.value=steps[step].plain?0:1
  }
  /** Measures how long pictures take while something moves, and goes down as many steps as that asks for. This empties the canvas, so it comes before the drawing. */
  function lighten(took){
    // A hidden page or a pause is no slow picture, and the first pictures after a change do not count.
    if(took>2000||++counted<=0)return
    spent+=took
    if(spent<800)return
    const each=spent/counted
    spent=0;counted=0
    if(each<38)return
    const next=step+(each>150?3:each>70?2:1)
    if(!landscape){
      if(step<2){step=2;sharpness()}
      return
    }
    counted=-3
    if(next<steps.length){step=next;sharpness()}
    else if(step<steps.length-1){step=steps.length-1;sharpness()}
    // Whoever asks for the landscape again keeps it.
    else if(!wanted){wanted=true;play.plain()}
  }
  function tick(now){
    frame=0
    if(!w||!h||!host.clientWidth)return
    const playing=play.playing(),t=play.time(),took=now-last,real=Math.min(.1,took/1000)
    // At rest the picture needs only half as many frames, and none once nobody has touched it for a while.
    if(!playing&&!asked&&now-last<30){frame||=requestAnimationFrame(tick);return}
    last=now
    if(playing||goal)lighten(took)
    if(!still||playing)clock+=real
    const jumped=lastT===null||Math.abs(t-lastT)>.35||t<lastT-1e-6
    if(goal){
      const v=there.copy(camera.position).sub(controls.target),far=v.length(),next=still?goal:far+(goal-far)*(1-Math.exp(-real*9))
      camera.position.copy(controls.target).addScaledVector(v.normalize(),next)
      if(Math.abs(next/goal-1)<.002)goal=0
    }
    controls.update()
    // The point in view lies on the ground, and the eye stays above it.
    const lift=(heightOf(controls.target.x,controls.target.z)-controls.target.y)*(lastT===null||still?1:1-Math.exp(-real*5))
    controls.target.y+=lift;camera.position.y+=lift
    camera.position.y=Math.max(camera.position.y,heightOf(camera.position.x,camera.position.z)+man*1.6)
    camera.lookAt(controls.target)
    camera.near=Math.max(.5,camera.position.distanceTo(controls.target)*.02)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(toClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    u.uTime.value=clock
    u.uEye.value.copy(camera.position)
    lightUp(t)
    march(t,real,jumped)
    if(jumped&&figures){
      smoke.clear();arrows?.clear();landing.length=0
      // What has burned and fired in the last seconds is already in the air.
      for(let k=phone?30:55;k>0;k--)battleFire(clock-k*.2,clock-(k-1)*.2)
    }else if(figures&&(!still||playing))battleFire(clock-real,clock)
    smoke.flush()
    arrows?.show(clock)
    const coarse=zoomed()>2.4&&!steps[step].plain?0:1
    const simple=landscape&&steps[step].plain&&!ground.uContours.value
    if(simple&&!joined){land.join(renderer,sharp);joined=true}
    for(const tile of tiles)tile.forEach((m,i)=>{m.visible=i===coarse;m.material=!landscape?land.sheet:simple?land.simple:land.inside})
    grown?.update(camera,frustum,u.uRise.value,landscape,steps[step])
    renderer.render(scene,camera)
    lastT=t
    if(!seenFrom.equals(toClip)){seenFrom.copy(toClip);touched=now;refresh()}
    asked=false
    // Moving the camera may have asked for the next picture already. A second one would run beside it for ever.
    if(playing||goal||!still&&now-touched<45000)frame||=requestAnimationFrame(tick)
  }
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h){cancelAnimationFrame(frame);frame=0;return}
    sharpness()
    const near=whole/(camera.position.distanceTo(controls.target)||whole)
    camera.aspect=w/h
    // The whole field fits when the zoom is 1.
    const half=Math.tan(camera.fov*Math.PI/360)
    whole=Math.max(W*.47/half/camera.aspect,D*.36/half)
    controls.minDistance=whole/22;controls.maxDistance=whole*1.7
    camera.position.sub(controls.target).setLength(whole/near).add(controls.target)
    camera.updateProjectionMatrix()
    request()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  const wake=()=>request()
  for(const kind of ['pointermove','pointerdown'])host.addEventListener(kind,wake)
  controls.addEventListener('change',request)
  // The view opens on the middle of the troops.
  const middle=(()=>{
    let x=0,y=0,n=0
    for(const [,,,path] of units)for(const [,px,py] of path){x+=px;y+=py;n++}
    return [600+(x/n-600)*.65,plan.height/2+(y/n-plan.height/2)*.65]
  })()
  function reset(){
    goal=0
    spot(middle,controls.target)
    camera.position.setFromSphericalCoords(whole,.94,.3).add(controls.target)
    controls.update()
    request()
  }
  /** Where the camera looks, and where it stands. */
  const eye=()=>[...controls.target,...camera.position]
  function restore(at){goal=0;controls.target.fromArray(at);camera.position.fromArray(at,3);controls.update();request()}
  /** Draws the present moment at once, for a photo. */
  function picture(){cancelAnimationFrame(frame);asked=true;last=performance.now();tick(last)}
  function zoom(k){
    const far=goal||camera.position.distanceTo(controls.target)
    goal=clamp(far/k,controls.minDistance,controls.maxDistance)
    request()
  }
  trackpad(canvas,{zoom,rotate:deg=>controls.rotateLeft(-deg*Math.PI/180),
    swipe:(dx,dy)=>{controls.rotateLeft(dx*Math.PI/h);controls.rotateUp(dy*Math.PI/h)}})
  turnKeys(canvas,{zoom,swipe(dx,dy){controls.rotateLeft(dx*Math.PI/h);controls.rotateUp(dy*Math.PI/h);request()}})
  canvas.ondblclick=()=>zoom(zoomed()>1.01?1/zoomed():2.5)
  /** whole: the landscape, otherwise the historical map on the relief. models: troops, guns and their fire */
  function set(gain,contours,whole=false,models=true){
    // Troops that come back stand in their places at once, with their smoke.
    if(models&&!figures)lastT=null
    if(!models&&figures){smoke.clear();arrows?.clear();landing.length=0}
    figures=models
    built?.show(models)
    settings.gain=gain
    terrain.update({gain,contours,shade:true,opacity:1})
    mesh.scale.set(unit,unit*gain,unit)
    mesh.position.y=-low*unit*gain
    table.scale.setScalar(unit)
    table.position.y=(data.min-low)*unit*gain
    u.uRise.value=span*gain*unit
    ground.uContours.value=contours?1:0
    landscape=whole
    beyond.visible=heaven.visible=whole
    table.visible=!whole
    if(whole&&!grown)grow()
    if(whole&&painted!==gain){land.paint(renderer,sharp);painted=gain;joined=false}
    counted=-6;spent=0
    if(w&&h)sharpness()
    request()
  }
  set(gain,false)
  resize()
  reset()
  // The first picture is ready before the map gives way to it.
  renderer.compile(scene,camera)

  const point=new T.Vector4()
  /** Place on the screen, and up units above the ground. What lies behind the eye lands far outside. */
  function project(place,up=0){
    spot(place,here)
    point.set(here.x,here.y+up,here.z,1).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix)
    const depth=Math.max(point.w,camera.near)
    return [(point.x/depth+1)*w/2,(1-point.y/depth)*h/2+(point.w<camera.near?1e4:0)]
  }
  function panMode(active){
    dragMoves(controls,active)
    canvas.setAttribute('aria-label',t(title)+' · '+t(active?'3D terrain. Drag to move, right-drag to rotate, scroll to zoom.':'3D terrain. Drag to orbit, right-drag to pan, scroll to zoom.'))
  }
  function dispose(){
    ended=true
    observer.disconnect()
    for(const kind of ['pointermove','pointerdown'])host.removeEventListener(kind,wake)
    stopTone()
    cancelAnimationFrame(frame);w=0
    controls.dispose()
    for(const thing of [armament,arrows,banners,men,grown,built,ground.uPhoto.value,smoke,sky,light,land,beyond.geometry,mesh.geometry,terrain.rim.geometry,terrain.rim.material,terrain.shadow.geometry,terrain.shadow.material,...tiles.flat().map(m=>m.geometry),heightMap,clearMap,chart,cover])thing?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return {project,canvas,renderer,picture,view:eye,restore,resize,reset,zoom,zoomed,redraw:request,set,panMode,dispose,
    /** How high a unit stands, for the sign above it. */
    tall:type=>!figures?0:type==='Artillery'?gunSize()*.55:manSize()*(type==='Cavalry'?1.9:type==='Ships'?2.4:1.3),gunPixels:()=>gunSize()/inPixels(),manPixels:()=>manSize()/inPixels()}
}
