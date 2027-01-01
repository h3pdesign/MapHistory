import * as T from 'three'
import {Line2} from 'three/addons/lines/Line2.js'
import {LineGeometry} from 'three/addons/lines/LineGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {fetch} from '../files.js'
import {EARTH,EARTH_R,GAP,MOON,flight,kindOf,moonPlace,onEarth,onMoon,route} from './flight.js'
import {flame as makeFlame,metresOf,parachutes,rocket,rover,rocketHeight,roverMetresOf,spacecraft,standing,thing} from './craft.js'
import {launchPad,release} from './pads.js'
import {hour,lamps,plants,region,smoke,surroundings} from './base.js'
import {squares} from './squares.js'
import {airColour,airShell,earthLook,earthTiles,makeSight} from './earthLook.js'
import {startGround} from './startGround.js'
import {sunPlace} from './sunlight.js'

/** One metre in the units of the scene. */
const METRE=.001/MOON
const V=T.Vector3,{clamp,lerp,smoothstep}=T.MathUtils,rad=Math.PI/180,Y=new V(0,1,0)
export const colours={walk:'#ffc24a',round:'#ff9d5c',rover:'#6fd3a5',sample:'#7db8ff',lander:'#c3a6ff',probe:'#d5dae0',crash:'#ff7a6b',satellite:'#ffe27a',vostok:'#ff8f7a',mercury:'#8fd0ff'}
/** The pictures of the ground at a landing site, each sharper than the last: file, middle, metres from the middle to the edge. */
const VALLEY={apollo11:[[23.47314,.67416],2400],apollo12:[[-23.4219,-3.0128],2400],apollo14:[[-17.46,-3.64],2400],apollo15:[[3.6283,26.0598],3500],apollo16:[[15.4838,-8.9602],5000],apollo17:[[30.70528,20.17075],5800]}
/** Landings without people that have sharp ground of their own, 2 km across. */
const SHARP=new Set('surveyor7 luna16 luna20 luna21 luna24 change3 change4 change5 change6 beresheet vikram1 hakuto1 chandrayaan3 slim blueghost resilience'.split(' '))
export const layers=m=>[[m.id,m.at,20000],...VALLEY[m.id]?[[`${m.id}-valley`,...VALLEY[m.id]],[`${m.id}-camp`,m.at,450]]:SHARP.has(m.id)?[[`${m.id}-near`,m.at,1000]]:[]]

/** Both globes, the ground of the landing sites, the flights and the labels, drawn into the given box. */
/* The Apple TV app has no WebGL. src/tv/moon.js gives a renderer and pictures of its own, and the app draws fine globes and the
   detailed Earth itself, with depth that is sharp enough for metres. */
export async function createScene(host,{pick=()=>{},changed=()=>{},left=()=>{},language=()=>'en',renderer=new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'}),picture=null,fine=true}){
  const paper=document.createElement('canvas'),ctx=paper.getContext('2d'),scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.01,3000)
  scene.background=new T.Color('#05070c')
  paper.className='moonLabels'
  paper.setAttribute('aria-hidden','true')
  host.append(renderer.domElement,paper)
  renderer.domElement.tabIndex=0
  const fill=new T.HemisphereLight('#ffffff','#59626f',1.5),sun=new T.DirectionalLight('#fff6e6',2.7),spots=new T.DirectionalLight('#ffe9c8',0)
  scene.add(fill,sun,sun.target,spots,spots.target)
  let W=1,H=1,ratio=1,dirty=true,frame=0,disposed=false

  const loader=new T.TextureLoader()
  picture??=async file=>{
    const t=await loader.loadAsync('./moon/'+file)
    // Unpacked beside the main thread, so that nothing halts at the first picture that shows it
    await t.image.decode?.().catch(()=>{})
    t.colorSpace=T.SRGBColorSpace
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    return t
  }
  const [moonMap,earthMap]=await Promise.all([picture('moon.webp'),fine?null:picture('earth.webp')])
  const noise=`
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float hash3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float cube(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),f.x),f.y),f.z);}
    float cloud(vec3 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*cube(p);p=p*2.13+3.1;w*=.52;}return a;}`
  /** A lit picture without lamps, with own lines in the shader for holes and grain. */
  function ground(map,uniforms,declare,paint,options={},last=''){
    const material=new T.MeshBasicMaterial({map,...options})
    material.userData.uniforms=uniforms
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms)
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAt;varying vec2 vPlace,vOff;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;vPlace=uv;vOff=uv-.5;')
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vAt;varying vec2 vPlace,vOff;'+declare).replace('#include <map_fragment>','#include <map_fragment>\n'+paint).replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+last)
    }
    material.customProgramCacheKey=()=>declare+paint+last
    return material
  }
  // The middle of the picture shows longitude 0. SphereGeometry starts at -x and turns toward +z.
  const globe=(r,material,wide=384)=>new T.Mesh(new T.SphereGeometry(r,fine?wide:8,fine?wide/2:4),material)
  const cut={value:new T.Vector4(0,1,0,2)}
  const moon=globe(1,ground(moonMap,{cut},'uniform vec4 cut;','if(dot(normalize(vAt),cut.xyz)>cut.w)discard;'))
  // A sphere's picture runs from -x over +z to +x; the Moon's from the far side over the west. Turned by half they agree.
  moon.geometry.rotateY(Math.PI)
  const simple=map=>ground(map,{},noise,`
    vec3 q=normalize(vAt)+4.;float c=smoothstep(.5,.78,cloud(q*3.4+cube(q*6.)*.5));
    float fine=cloud(q*46.)-.5;diffuseColor.rgb*=1.+fine*.16;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.97)*(1.+fine*.3),c*.6);`)
  // Only plain water until the pictures of the history globe are there
  const earth=new T.Group(),sea=globe(EARTH_R,fine?new T.MeshBasicMaterial({color:'#2c5a62'}):simple(earthMap),256)
  earth.position.copy(EARTH)
  earth.add(sea)
  const sight=makeSight(),clock={value:0},glow={value:new T.Vector4()},air=new T.Mesh(new T.SphereGeometry(EARTH_R*1.035,96,64),airShell(sight,clock))
  earth.add(air)
  scene.add(moon,earth)
  {
    const at=new Float32Array(5400),tint=new Float32Array(5400)
    let seed=7
    const chance=()=>(seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<1800;i++){
      const z=chance()*2-1,a=chance()*6.283,r=Math.sqrt(1-z*z),k=.25+.75*chance()**4
      at.set([r*Math.cos(a)*1500,z*1500,r*Math.sin(a)*1500],i*3)
      tint.set([k,k,k*(.85+.3*chance())],i*3)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(at,3))
    g.setAttribute('color',new T.BufferAttribute(tint,3))
    var stars=new T.Points(g,new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,transparent:true}))
    scene.add(stars)
  }

  /* Finer pictures of both globes, which load as the camera comes closer. */
  let moonSquares=null,earthSquares=null,earthAsked=null,looks=null
  fetch('./moon/tiles/index.json').then(r=>r.json()).then(levels=>{
    moonSquares=squares({parent:scene,radius:1,wake:()=>wake(),base:4096,direction:onMoon,limit:!fine?16:H*ratio>1300?40:28,picture:fine?null:picture,anisotropy:Math.min(8,renderer.capabilities.getMaxAnisotropy()),
      levels:levels.map(({name,across,tiles})=>({size:360/across,west:-180,north:90,pixels:1024,tiles:tiles||null,file:id=>`./moon/tiles/${name}-${id}.webp`})),
      // The points of a square count from its own middle.
      material:map=>{map.colorSpace=T.SRGBColorSpace;const middle={value:new V()},m=ground(map,{cut,middle},'uniform vec4 cut;uniform vec3 middle;','if(dot(normalize(vAt+middle),cut.xyz)>cut.w)discard;');m.userData.middle=middle;return m}})
    moon.scale.setScalar(1-6e-5)
    wake()
  }).catch(e=>console.warn(e))
  /** The Earth as the history globe shows it. */
  function detailedEarth(){
    earthAsked??=earthTiles(renderer,sight).then(({world,levels})=>{
      if(disposed)return
      looks=world
      sea.material.dispose()
      sea.material=earthLook(world)
      sea.scale.setScalar(1-2e-4)
      earthSquares=squares({parent:earth,radius:EARTH_R,wake:()=>wake(),base:5400,direction:onEarth,limit:18,anisotropy:1,levels,material:map=>earthLook(world,map)})
      wake()
    }).catch(async e=>{console.warn(e);sea.material=simple(await picture('earth.webp'));wake()})
  }
  if(fine)setTimeout(()=>{if(!disposed)detailedEarth()},1500)

  /* The ground of a landing site. */
  const sites=new Map()
  let site=null
  async function loadSite(m){
    if(sites.has(m.id))return sites.get(m.id)
    const parts=await Promise.all(layers(m).map(async ([file,at,half])=>{
      const [map,heights]=await Promise.all([picture(`sites/${file}.webp`),fetch(`./moon/sites/${file}.bin`).then(r=>{if(!r.ok)throw Error(file);return r.arrayBuffer()})])
      // The sharp heights count in tenths of a metre.
      const raw=new Int16Array(heights),size=Math.sqrt(raw.length)
      return {at,half,map,size,heights:size>129||file.endsWith('-near')?Float32Array.from(raw,v=>v/10):raw}
    }))
    const group=lay(parts)
    scene.add(group)
    const made={m,parts,group,lines:[]}
    for(const w of m.w||[]){
      const points=[],origin=parts[0].middle
      w[2].forEach((p,i)=>{
        const n=i?6:1,from=w[2][i-1]||p
        for(let k=1;k<=n;k++){const [lon,lat]=[0,1].map(j=>lerp(from[j],p[j],k/n)),q=onMoon(lon,lat,height(made,[lon,lat])+4e-6);points.push(q.sub(origin))}
      })
      const l=line(points,'#ffd36a',2.4,!w[3])
      l.position.copy(origin)
      l.material.depthTest=false
      l.renderOrder=6
      group.add(l)
      made.lines.push(l)
    }
    sites.set(m.id,made)
    return made
  }
  /** Lays square pictures of the ground on a globe, each finer one inside the one before. */
  function lay(parts,direction=onMoon,radius=1){
    const group=new T.Group()
    group.visible=false
    parts.forEach((p,i)=>{
      p.radius=radius
      const middle=direction(...p.at),north=new V().crossVectors(new V().crossVectors(Y,middle),middle).negate().normalize(),east=new V().crossVectors(north,middle).normalize()
      Object.assign(p,{middle,north,east})
      const GRID=p.heights?p.size:65,at=new Float32Array(GRID*GRID*3),uv=new Float32Array(GRID*GRID*2),index=[],origin=middle.clone().multiplyScalar(radius)
      for(let r=0;r<GRID;r++)for(let c=0;c<GRID;c++){
        const k=r*GRID+c,x=(c/(GRID-1)*2-1),y=1-r/(GRID-1)*2
        const q=place(p,x*p.half,y*p.half),rim=i&&p.heights?smoothstep(Math.max(Math.abs(x),Math.abs(y)),.7,.88):0
        // Towards its edge finer ground runs into the coarser one, just above it.
        if(rim)p.heights[k]=lerp(p.heights[k],sample(parts[i-1],across(parts[i-1],q))+1.5/i,rim)
        const edge=i?1:1-smoothstep(Math.max(Math.abs(x),Math.abs(y)),.78,.9)
        q.multiplyScalar(p.heights?radius+p.heights[k]*edge*METRE:radius*(1-(parts.length-1-i)*8e-7)).sub(origin)
        at.set([q.x,q.y,q.z],k*3)
        uv.set([c/(GRID-1),1-r/(GRID-1)],k*2)
        if(r<GRID-1&&c<GRID-1)index.push(k,k+GRID,k+1,k+1,k+GRID,k+GRID+1)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(at,3))
      g.setAttribute('uv',new T.BufferAttribute(uv,2))
      g.setIndex(index)
      const inner=parts[i+1],hole=new V(0,0,0)
      if(inner){const [x,y]=across(p,direction(...inner.at));hole.set(x/p.half,y/p.half,inner.half/p.half*.9)}
      const material=ground(p.map,{hole:{value:hole},wide:{value:p.half*2},soft:{value:p.heights?i?.93:.88:i?.72:.45},...p.heights?{}:{core:{value:middle},...sight}},'uniform vec3 hole;uniform float wide,soft;'+noise+(p.heights?'':'uniform vec3 core;'+airColour),`
        vec2 q=vPlace*2.-1.,far=abs(q-hole.xy);
        if(max(far.x,far.y)<hole.z)discard;
        diffuseColor.a*=1.-smoothstep(soft,.99,max(abs(q.x),abs(q.y)));
        ${p.heights?'':'diffuseColor.rgb/=1.+.4*diffuseColor.rgb;'}
        // Grain finer than the picture, only where the camera is near. It is made up.
        vec2 m=vOff*wide;float step=max(length(dFdx(m)),length(dFdy(m))),grain=0.,size=wide/700.;
        for(int k=0;k<${p.heights?1:6};k++){grain+=(noise(m/size)-.5)*(1.-smoothstep(size*.25,size*.6,step));size*=.41;}
        // Close to a lander: clods and small hollows, lit from the upper left like the pictures.
        ${p.heights?`for(int k=0;k<10;k++){
          if(size<step*1.7||size<.02)break;
          float show=(1.-smoothstep(size*.25,size*.6,step))*(1.-smoothstep(1.5,9.,step));
          vec2 n=mat2(.8,.6,-.6,.8)*m/size+float(k)*17.3;
          grain+=show*1.5*(noise(n)-noise(n+vec2(-.16,.34)));
          vec2 cell=floor(n*.3),off=fract(n*.3)-.5-(vec2(hash(cell),hash(cell+7.7))-.5)*.5;
          float r=.1+.14*hash(cell+3.1),d=length(off)/r;
          if(hash(cell+1.9)>.45)grain+=show*2.1*dot(off/r,vec2(.35,-.8))*(1.-smoothstep(.75,1.05,d))*smoothstep(0.,.5,d);
          size*=.41;}`:''}
        diffuseColor.rgb*=1.+grain*${p.heights?'.2':'.42'};`,{transparent:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1-i,polygonOffsetUnits:-1-i},p.heights?'':`gl_FragColor.rgb=through(gl_FragColor.rgb,normalize(core+vAt/${EARTH_R.toFixed(6)}));`)
      const mesh=new T.Mesh(g,material)
      mesh.userData.flat=!p.heights
      mesh.position.copy(origin)
      mesh.renderOrder=1+i
      group.add(mesh)
    })
    return group
  }
  /* The ground of a launch site from the satellite: the region, and the surroundings of the pad. */
  const starts=new Map()
  let start=null
  const regionOf=id=>/^(lc|slc)/.test(id)?'cape':id==='proton'?'tyuratam':id
  function useStart(id){
    if(start?.id===id)return
    if(!starts.has(id)){
      const name=regionOf(id),at=name==='cape'?[-80.575,28.53]:data.pads[name].at,pad=data.pads[id].at,made={id,group:null,base:null,shade:null,pad}
      starts.set(id,made)
      if(fine)fineStart(made,name,at).catch(e=>console.warn(e))
      else Promise.all([picture(`starts/${name}-wide.webp`),picture(`starts/${id}.webp`)]).then(([wide,near])=>{
        if(disposed)return
        made.group=lay([{at,half:30000,map:wide},{at:pad,half:4000,map:near}],onEarth,EARTH_R)
        earth.add(made.group)
        wake()
      }).catch(e=>console.warn(e))
    }
    if(start?.group)start.group.visible=false
    for(const o of [start?.base,start?.shade])if(o)o.visible=false
    start=starts.get(id)
    if(fine)forget()
  }
  /** Pictures from 1600 km across down to the pad, buildings, plants and lamps. The near ones come first, so that a flight can start. */
  async function fineStart(made,name,at){
    await detailedEarth()
    if(disposed||!looks)return
    const {id,pad}=made,ground=made.ground=startGround({radius:EARTH_R,world:{...looks,flame:glow},time:clock}),cape=name==='cape',hilly=['xichang','tanegashima'].includes(name)
    const plain=async file=>{const t=await loader.loadAsync(`./moon/starts/${file}.webp`);await t.image.decode?.().catch(()=>{});t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
    const net=async file=>new Float32Array(new Int16Array(await(await fetch(`./moon/starts/${file}.bin`)).arrayBuffer()))
    const part=async(order,file,at,half,high)=>{
      const [map,kinds,heights]=await Promise.all([plain(file),plain(file+'-kind'),high?net(file):null])
      return {order,direction:onEarth(...at),half,map,kinds,heights}
    }
    const list=[part(2,name+'-wide',at,30000,hilly),part(3,id,pad,4000,hilly),...cape?[part(4,id+'-close',pad,700)]:[]]
    const near=await Promise.all(list)
    if(disposed)return
    near.forEach(ground.add)
    made.group=ground.group
    earth.add(ground.group)
    if(start===made)wake()
    const [more,data]=await Promise.all([Promise.all([part(0,name+'-far',at,800000),part(1,name+'-mid',at,160000)]),region(name)])
    if(disposed||!starts.has(id))return
    more.forEach(ground.add)
    const base=made.base=surroundings(data,pad,5000,ground.rise),up=onEarth(...pad),south=Y.clone().negate().projectOnPlane(up).normalize()
    base.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new V().crossVectors(up,south),up,south))
    base.scale.setScalar(METRE)
    base.position.copy(up).multiplyScalar(EARTH_R)
    base.visible=false
    // In Florida the photograph shows the roads better than drawn ones.
    if(cape)base.getObjectByName('floor')?.removeFromParent()
    const green=plants(near[1].kinds.image,4000,ground.rise)
    if(green)base.add(green)
    base.add(lamps(data,pad,ground.rise))
    earth.add(base)
    const walls=base.getObjectByName('buildings')
    if(walls){made.shade=new T.Mesh(walls.geometry,dim);made.shade.matrixAutoUpdate=false;made.shade.visible=false;scene.add(made.shade)}
    wake()
  }
  /** Forgets the ground of launch sites that were left. */
  function forget(){
    for(const [id,made] of starts)if(made!==start&&starts.size>2&&made.base){
      starts.delete(id);made.ground.dispose()
      for(const o of [made.base,made.shade])if(o){o.removeFromParent();o.traverse(x=>x.geometry?.dispose())}
    }
  }
  /** The launch site that is looked at from near. Everything on the Earth that does not belong to it is hidden then. */
  function alone(){
    const e=camera.position.distanceTo(EARTH)-EARTH_R,chosen=state.mission?.pad||state.pad
    if(playing)return playing.now.phase.id==='launch'&&e<.9?chosen:null
    return state.mode!=='earth'?null:chosen&&e<.9&&start?.id===chosen?chosen:e<.06&&start?.group?.visible?start.id:null
  }
  /** Which launch site lies in the middle of the picture, seen from near. */
  function nearStart(){
    if(!data)return
    const e=camera.position.distanceTo(EARTH)-EARTH_R
    if(e<(playing?2.6:.6)){
      let best=null
      if(playing)best=playing.now.rocket?state.mission.pad:null
      else if(state.mode==='earth'){
        const q=onEarth(state.earthLon,state.earthLat),chosen=state.mission?.pad||state.pad
        let near=Math.max(.02,e/EARTH_R*1.2)
        for(const [id,p] of Object.entries(data.pads)){const a=q.angleTo(onEarth(...p.at))*(id===chosen?.3:1);if(a<near)near=a,best=id}
      }
      if(best)useStart(best)
    }
    if(start?.ground?.group&&start.group){if(start.ground.show(playing?1-smoothstep(e,1.5,2.5):1-smoothstep(e,.35,.6),instant?1:pause/500))unsettled=true}
    else if(start?.group)start.group.visible=e<.6
    // Roads and buildings only from near, where they are more than dots
    if(start?.ground)start.ground.open([0,0],0);else if(start?.group)start.group.children[1].material.userData.uniforms.hole.value.z=0
    if(start?.base){
      const {base,shade}=start
      base.visible=show.craft&&e<.02
      for(const o of base.children){o.visible=o.name==='lamps'?day<.6:o.name==='buildings'||e<.007;if(o.name==='lamps')o.material.opacity=(1-day)*lerp(1,.3,smoothstep(e,.0008,.005))}
      if(shade){
        shade.visible=base.visible&&e<.007&&day>.25
        if(shade.visible){earth.updateMatrix();base.updateMatrix();const up=onEarth(...start.pad,turnNow());throwShadow(shade,flatten2.multiplyMatrices(earth.matrix,base.matrix),up.clone().multiplyScalar(EARTH_R).add(EARTH),up,.25*METRE)}
      }
    }
  }
  const place=(p,x,y)=>{const r=Math.hypot(x,y),c=r/MOON/1000/p.radius;return r?p.middle.clone().multiplyScalar(Math.cos(c)).addScaledVector(p.east,x/r*Math.sin(c)).addScaledVector(p.north,y/r*Math.sin(c)):p.middle.clone()}
  const spread=(p,at)=>across(p,onMoon(...at))
  /** Metres to the east and north of the middle of a picture. */
  const across=(p,q)=>{const z=q.dot(p.middle),x=q.dot(p.east),y=q.dot(p.north),l=Math.hypot(x,y),c=Math.atan2(l,z)*MOON*1000*(p.radius||1);return l?[x/l*c,y/l*c]:[0,0]}
  /** Distance of the ground from the middle of the Moon, from the finest heights there are. */
  function height(s,at){
    for(const p of [...s.parts].reverse()){
      const q=spread(p,at)
      if(Math.max(...q.map(Math.abs))/p.half>(p===s.parts[0]?.78:.9))continue
      return 1+sample(p,q)*METRE
    }
    return 1
  }
  /** Height in metres on the triangles of a picture's ground, at metres from its middle. */
  function sample(p,at){
    const [x,y]=at.map(v=>v/p.half),n=p.size,c=(x+1)/2*(n-1),r=(1-y)/2*(n-1),i=clamp(Math.floor(c),0,n-2),j=clamp(Math.floor(r),0,n-2),h=(a,b)=>p.heights[(j+b)*n+i+a],u=c-i,v=r-j
    return u+v<=1?h(0,0)+u*(h(1,0)-h(0,0))+v*(h(0,1)-h(0,0)):h(1,1)+(1-u)*(h(0,1)-h(1,1))+(1-v)*(h(1,0)-h(1,1))
  }
  function line(points,colour,width,dashed=false,opacity=1){
    const g=new LineGeometry().setPositions(points.flatMap(p=>[p.x,p.y,p.z])),material=new LineMaterial({color:colour,linewidth:width,transparent:true,opacity,depthWrite:false})
    const l=new Line2(g,material)
    l.frustumCulled=false
    if(dashed){l.computeLineDistances();const all=g.attributes.instanceDistanceEnd.array.at(-1)||1;Object.assign(material,{dashed:true,dashSize:all/90,gapSize:all/160})}
    material.resolution.set(W,H)
    return l
  }
  const drop=o=>{o.removeFromParent();o.traverse(x=>{x.geometry?.dispose();if(x.material&&x.material.type!=='MeshStandardMaterial')x.material.dispose()})}

  /* Looking around. A view is a point F, an upward direction, a direction to the eye and a distance. What the person
     turns or zooms is kept apart from it, so that a flight can go on under it. */
  const hand={yaw:0,pitch:0,zoom:1,x:0,y:0}
  let state={mode:'moon',mission:null,lon:-6,lat:8,d:3.4,earthLon:-60,earthLat:22,earthD:11},show={craft:true,names:true,routes:true},data=null,shown=[]
  let base=null,from=null,since=0,playing=null
  const free=()=>['moon','earth'].includes(state.mode)
  /** Looks down on a point of a globe at an angle, from the south. */
  function slant(up,angle){
    const south=Y.clone().multiplyScalar(-1).projectOnPlane(up)
    return south.lengthSq()<1e-6?up:up.clone().multiplyScalar(Math.cos(angle)).addScaledVector(south.normalize(),Math.sin(angle))
  }
  /** Height of the rocket that stands at the launch site in view. */
  const tallest=()=>(stood?.rocket.height||40)*METRE
  function wanted(){
    if(playing)return playing.now.camera
    if(state.mode==='moon'){
      const up=onMoon(state.lon,state.lat),d=state.d-1;return {F:up.clone(),up:Y,dir:slant(up,smoothstep(-Math.log(d),.2,2)*.72),d,body:'moon'}
    }
    if(state.mode==='earth'){
      const up=onEarth(state.earthLon,state.earthLat,turnNow()),d=state.earthD-EARTH_R,near=smoothstep(-Math.log(d),4,8.2);return {F:up.clone().multiplyScalar(EARTH_R+near*tallest()*.45).add(EARTH),up:Y,dir:slant(up,near*1.33),d,body:'earth'}
    }
    if(state.mode==='site'&&site){
      const m=site.m,up=onMoon(...m.at),p=site.parts[0],F=onMoon(...(state.look||m.at),height(site,state.look||m.at))
      const d=state.siteD||siteDistance(m),near=1-smoothstep(d,4e-5,4e-4);return {F:F.addScaledVector(up,near*metresOf(m.craft)*METRE*.35),up,dir:up.clone().multiplyScalar(lerp(.95,.42,near)).addScaledVector(p.north,-.8).addScaledVector(p.east,-near*.45).normalize(),d}
    }
    return {F:new V(-GAP/2,0,0),up:Y,dir:new V(.06,.8,.62).normalize(),d:37*Math.max(1,1.75/(W/H))}
  }
  const siteDistance=m=>m.w?({apollo11:.0016,apollo12:.0022,apollo14:.005,apollo17:.0085}[m.id]||.0095):.03
  const wide=()=>Math.max(1,1.15/(W/H)) // a tall screen needs more distance
  function look(now){
    const w=wanted(),k=from?clamp((now-since)/from.time,0,1):1,e=k*k*(3-2*k)
    let {F,up,dir,d}=w
    d*=state.mode==='site'||playing?wide():1
    if(k<1){
      const a=from,near=a.F.length()<1.2&&F.length()<1.2
      d=Math.exp(lerp(Math.log(a.d),Math.log(d),e))
      if(near)d+=Math.sin(Math.PI*k)*Math.min(1.2,a.F.distanceTo(F))*.5
      else if(a.F.distanceTo(F)>6)d+=Math.sin(Math.PI*k)*18
      const r=lerp(a.F.length(),F.length(),e)
      F=a.F.clone().lerp(F,e)
      if(near&&F.lengthSq()>.01)F.setLength(r)
      up=a.up.clone().lerp(up,e).normalize()
      dir=a.dir.clone().lerp(dir,e)
      if(dir.lengthSq()<.01)dir.add(up)
      dir.normalize()
    }else from=null
    base={F,up,dir,d}
    const right=new V().crossVectors(up,dir).normalize()
    let e2=dir.clone()
    if(hand.yaw)e2.applyAxisAngle(up,hand.yaw),right.applyAxisAngle(up,hand.yaw)
    if(hand.pitch){
      const angle=up.angleTo(e2),low=.06,high=state.mode==='journey'&&!playing?2.9:1.5
      e2.applyAxisAngle(right,clamp(angle+hand.pitch,low,high)-angle)
    }
    const at=F.clone(),D=d*hand.zoom
    if(hand.x||hand.y){const north=new V().crossVectors(right,up).normalize();at.addScaledVector(right,hand.x*d).addScaledVector(north,-hand.y*d)}
    camera.up.copy(up)
    camera.position.copy(at).addScaledVector(e2,D)
    // Never below the ground
    const c=camera.position.length()
    if(c<1.02){const g=site?height(site,moonPlace(camera.position)):1;if(c<g+D*.06)camera.position.setLength(g+D*.06)}
    else{ray.copy(camera.position).sub(EARTH);const g=EARTH_R+D*.03;if(ray.length()<g)camera.position.copy(ray.setLength(g)).add(EARTH)}
    camera.lookAt(at)
    camera.near=Math.max(2e-8,D*.01)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    stars.position.copy(camera.position)
    // Down here it is day.
    const above=ray.copy(camera.position).sub(EARTH).length()-EARTH_R
    // At a landing site the light comes from the north-west, as on the pictures of the ground.
    if(state.mode==='site'&&site&&!playing)sun.position.copy(at).addScaledVector(site.parts[0].east,-D*.75).addScaledVector(site.parts[0].north,D*.3).addScaledVector(up,D*.62)
    else sun.position.copy(camera.position).addScaledVector(right,-D*.9).addScaledVector(up,D*.8)
    sun.target.position.copy(at)
    // On a flight the Sun stands as it did on that day, as far as the Earth is near.
    truth=playing&&fine?instant?1:Math.min(1,truth+pause/900):0
    if(truth&&truth<1)unsettled=true
    const up2=ray.divideScalar(above+EARTH_R),sky=playing&&fine?up2.dot(sunward(playing)):1,far=camera.position.distanceTo(EARTH)/EARTH_R,near=truth*(1-smoothstep(far,2.2,4))
    // From high above, the Sun is seen past the edge of the Earth.
    day=lerp(1,smoothstep(sky,-.10,.12),truth)
    const lit=lerp(1,smoothstep(sky+Math.sqrt(Math.max(0,1-1/far**2)),-.06,.10),near)
    if(near){const old=sun.position.clone().sub(at).normalize();sun.position.copy(old.lerp(sunDirection,near).normalize()).multiplyScalar(D).add(at)}
    sun.intensity=2.7*lit
    sun.color.set('#fff6e6').lerp(low,near*(1-smoothstep(sky+.6*smoothstep(above,.05,.3),.02,.32))*.75)
    fill.intensity=lerp(1.5,lerp(.42,1.5,day),near)
    spots.intensity=near*lerp(.55,lerp(1.7,.9,smoothstep(above,.004,.09)),1-day)
    if(spots.intensity){spots.target.position.copy(at);spots.position.copy(at).addScaledVector(e2,D).addScaledVector(right,D*.9).addScaledVector(up,-D*.2);spots.target.updateMatrixWorld()}
    // By day no stars are seen from down here.
    stars.material.opacity=Math.max(smoothstep(above,.015,.12),truth*(1-smoothstep(sky,-.22,-.06)))
    stars.visible=stars.material.opacity>0
    sun.target.updateMatrixWorld()
    camera.D=D
  }
  /** The direction to the Sun: that of the launch, and on the way home that of the landing. */
  let truth=0,day=1
  const sunDirection=new V(),low=new T.Color('#ff9a55')
  function sunward({flight:f,t}){
    f.suns??=(()=>{
      const {m}=f,first=onEarth(...sunPlace(m.a),f.turnAt(0)),end=f.phases.find(p=>p.id==='entry')
      if(!end)return [first,first,0]
      // Where only the day is known, the landing is in the late morning.
      const at=m.z.length>12?sunPlace(m.z):[m.down[0]+30,sunPlace(m.z+' 12:00')[1]]
      return [first,onEarth(...at,f.turnAt(f.total)),end.from]
    })()
    const [a,b,at]=f.suns
    return sunDirection.copy(a).lerp(b,at?smoothstep(t,at-6,at-1):0).normalize()
  }
  /** Starts a smooth change to whatever is wanted next. */
  function glide(time=1500){
    if(base){
      const eye=camera.position.clone()
      const F=base.F.clone(),dir=eye.clone().sub(F),d=dir.length()
      from={F,dir:dir.normalize(),d,up:base.up.clone(),time:matchMedia('(prefers-reduced-motion:reduce)').matches?1:time}
      since=performance.now()
    }
    Object.assign(hand,{yaw:0,pitch:0,zoom:1,x:0,y:0});closer=0;push=[0,0]
    wake()
  }

  /* The models of the flight that is chosen. */
  let actors=null,flown=null,path=[],crowd=[],padSpot=null,spin=0
  const turnNow=()=>playing?playing.now.turn:0
  function clearFlight(){
    path.forEach(drop);path=[]
    if(actors){actors.root.removeFromParent();actors.free.forEach(drop)}
    actors=null
  }
  function build(m){
    clearFlight()
    const root=new T.Group(),r=rocket(m.rocket),c=spacecraft(m.craft),fire=makeFlame(),chutes=parachutes(m.g==='mercury'||m.g==='sample'||m.craft==='vostok'?1:3),drive=rover(m.craft)||null,person=rover('walk'),slab=launchPad(m.rocket,m.pad),steam=smoke()
    const lander=['apollo','apollorover'].includes(m.craft)
    // The command module sits on the lunar module's roof, nose to nose.
    if(lander)for(const o of [c.parts.command,c.parts.cabin]){o.rotation.x=Math.PI;o.position.y=1.92}
    const ship=lander||m.craft==='changereturn'?new T.Group().add(...[c.parts.command,c.parts.cabin].filter(Boolean).map(o=>o.clone())):null
    for(const o of ship?.children||[]){o.rotation.x=0;o.position.y=m.craft==='changereturn'?-1.15:-.4}
    const rest=new T.Group(),halfBase=c.parts.descent?.clone()
    if(halfBase)rest.add(halfBase)
    const heat=new T.Mesh(new T.SphereGeometry(.4,20,12,0,Math.PI*2,Math.PI*.6,Math.PI*.4),new T.MeshBasicMaterial({color:'#ff8a3c',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
    const dust=new T.Mesh(new T.RingGeometry(.2,1,40,3).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#d8d2c6',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
    const boom=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
    c.group.add(fire,heat,chutes)
    for(const o of [heat,dust,boom])o.renderOrder=5
    for(const o of [r.group,c.group,ship,rest,drive,person,slab,dust,boom,steam])if(o){root.add(o);o.visible=false}
    scene.add(root)
    // Shadows of the tower and the rocket for the first moments of a start by day
    const shades=!fine?[]:[slab,r.group].map(o=>{
      const home=r.flame.parent
      r.flame.removeFromParent()
      const shade=o.clone();home.add(r.flame)
      shade.traverse(x=>{if(x.isMesh)x.material=dim;if(['floor','pit'].includes(x.name))x.visible=false})
      shade.visible=false;shade.matrixAutoUpdate=false;root.add(shade)
      return shade
    })
    actors={m,root,shades,rocket:r,craft:c,ship,rest,rover:drive,person,pad:slab,steam,fire,chutes,heat,dust,boom,free:[fire,heat,dust,boom,r.flame,steam]}
  }
  const aim=new T.Quaternion()
  /** Sets a model at a point, as large as the given share of the view and at least in its real size, its nose along a direction. */
  function set(o,p,ahead,share,lift=0,side,real=0){
    const s=Math.max(share*camera.position.distanceTo(p),real)
    o.scale.setScalar(s)
    if(side){const x=ahead.clone().sub(p).projectOnPlane(side).normalize();o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,side,new V().crossVectors(x,side)))}
    else o.quaternion.copy(aim.setFromUnitVectors(Y,ahead))
    o.position.copy(p).addScaledVector(side||ahead,lift*s)
    o.visible=true
    return s
  }
  /** How much smaller a model at a landing place gets as the camera moves away, so that it does not cover the ground around it. */
  const fit=(share,real,far,least)=>clamp((1.6*real/share/far)**.2,least,1)
  function pose(now){
    const a=actors
    if(!a)return
    const n=playing?.now,on=show.craft
    for(const o of a.root.children)o.visible=false
    if(!on)return
    a.fire.visible=a.heat.visible=a.chutes.visible=false
    const flick=.86+.14*Math.sin(now*.05)*Math.sin(now*.083)
    if(!n)return
    function parts(only){
      const c=a.craft.parts,has=name=>name in c
      const want={landed:['descent','ascent','capsule'],lander:has('descent')?['descent','ascent','capsule']:null,ship:has('command')?['command','cabin','capsule']:null,ascent:has('ascent')?['ascent','capsule']:null,capsule:has('capsule')?['capsule']:has('cabin')?['cabin']:null}[only]
      for(const [name,o] of Object.entries(c))o.visible=want?want.includes(name):only==='landed'&&!['command','cabin'].includes(name)||only!=='landed'
    }
    if(n.rocket){
      const {p,ahead,u,coast}=n.rocket,to=ahead.clone().sub(p).normalize(),{stages,flame}=a.rocket,launch=n.phase.id!=='park'
      const s=set(a.rocket.group,p,to,launch?lerp(.27,.2,smoothstep(u,.2,1)):.16,launch?lerp(.5,0,smoothstep(u,.1,.6)):0,undefined,a.rocket.height*METRE)
      if(launch&&padSpot){
        // The rocket keeps its side toward the tower.
        const south=Y.clone().negate().projectOnPlane(to).normalize()
        a.rocket.group.quaternion.setFromRotationMatrix(flatten.makeBasis(new V().crossVectors(to,south),to,south))
        a.rocket.group.position.addScaledVector(to,(deeps.get(a.rocket.height)||0)*a.rocket.height*METRE*(1-smoothstep(u,.1,.5)))
      }
      const drops={boosters:.36,first:'boosters' in stages?.56:.46,second:.66,third:9},names=Object.keys(stages)
      for(const name of names){
        const at=drops[name]??9,k=launch?u-at:name==='third'||name==='top'?-1:1,o=stages[name]
        o.visible=k<.16
        o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1)
        if(k>0){o.position.y=-k*k*a.rocket.height*90;o.rotation.z=k*2.2;if(name==='boosters')o.scale.set(1+k*9,1,1+k*9)}
      }
      const burning=names.find(name=>name!=='boosters'&&(launch?u<(drops[name]??9):name==='third'||name==='top'))
      stages[burning].geometry.boundingBox||stages[burning].geometry.computeBoundingBox()
      flame.visible=!coast
      flame.position.y=stages[burning].geometry.boundingBox.min.y+1
      flame.scale.set(1,flick,1)
      if(launch&&padSpot&&u<.7){
        padAt(a.pad,padSpot,a.rocket.height)
        {const up=onEarth(...padSpot),high=(p.distanceTo(EARTH)-EARTH_R)/METRE;glow.value.set(up.x,up.y,up.z,smoothstep(u,.002,.03)/(1+(high/900)**2)*flick)}
        release(a.pad,smoothstep(u,0,.05))
        if(a.shades.length&&day>.3&&u<.24){
          const up=onEarth(...padSpot,turnNow()),floor=a.pad.position.clone().addScaledVector(up,-a.pad.userData.top*a.rocket.height*METRE)
          ;[a.pad,a.rocket.group].forEach((o,i)=>{o.updateMatrix();a.shades[i].visible=true;throwShadow(a.shades[i],o.matrix,floor,up,.3*METRE)})
        }
        const age=u*(n.phase.to-n.phase.from)*.32
        if(fine&&age<1.65){
          a.steam.quaternion.copy(a.pad.quaternion);a.steam.scale.setScalar(METRE);a.steam.position.copy(onEarth(...padSpot,turnNow())).multiplyScalar(EARTH_R).add(EARTH)
          a.steam.material.uniforms.age.value=age;a.steam.material.uniforms.tall.value=a.rocket.height;a.steam.material.uniforms.day.value=day;a.steam.visible=true
        }
      }
      return s
    }
    // Near the ground of the Moon
    const real=metresOf(a.m.craft)*METRE,low=n.craft?Math.max(fit(.1,real,camera.position.distanceTo(n.craft.p),.4),n.craft.p.length()>2?1:smoothstep(camera.position.distanceTo(n.craft.p),.02,1)):1
    if(n.craft){
      const {p,only,burn,heat=0,chutes=0}=n.craft,stack=a.m.craft.startsWith('apollo')&&!only,ahead=stack?n.craft.ahead.clone().negate():n.craft.ahead
      parts(only)
      if(a.m.craft.startsWith('apollo')){
        // Joined nose to nose with the lander, or on its own with the nose up
        const {command,cabin}=a.craft.parts,k=only==='capsule'?1.9:1
        for(const o of [command,cabin]){o.rotation.x=stack?Math.PI:0;o.position.y=stack?1.92:only==='capsule'?-1.4:-.4;o.scale.setScalar(k)}
      }
      if(a.m.craft==='changereturn')a.craft.parts.cabin.position.y=only==='capsule'?-1.3:0
      // In a narrow, tall picture the length of the craft has to fit the width.
      const share=Math.min(1,W/H/.85)*(n.floats||chutes?.12:only==='lander'||only==='ascent'?.1*low:n.orbiting?.075:.095)
      set(a.craft.group,p,ahead,share,n.floats?.25:0,undefined,only==='lander'||only==='ascent'?real:0)
      a.fire.visible=!!(burn||n.burn&&!stack)
      a.fire.scale.set(1,flick,1)
      a.fire.position.y=only==='ascent'?.42:a.craft.parts.command&&!only?.0:.14
      a.heat.visible=heat>.01
      a.heat.material.opacity=heat*.75*flick
      a.heat.position.y=a.m.craft==='orion'?.6:a.m.craft==='mercury'?.02:a.m.craft==='vostok'?.26:a.m.craft==='luna16'?.87:a.m.craft==='changereturn'?.3:a.m.craft.startsWith('apollo')?.38:.85
      a.chutes.visible=chutes>.02
      a.chutes.scale.set(.2+.8*chutes,.6+.4*chutes,.2+.8*chutes).multiplyScalar(1.25)
      a.chutes.position.y=a.m.craft==='mercury'?.1:a.m.craft==='vostok'?.1:a.m.craft.startsWith('apollo')?.05:.5
      if(n.floats)a.chutes.visible=false
      if(n.dust>.01){set(a.dust,p,p.clone().normalize(),(.1+.14*n.dust)*low,.02);a.dust.material.opacity=n.dust*.45}
    }
    if(n.base){set(a.rest,n.base.p,n.base.ahead,.1*fit(.1,real,camera.position.distanceTo(n.base.p),.4),0,undefined,real)}
    if(n.ship&&a.ship)set(a.ship,n.ship.p,n.ship.ahead,.07)
    if(n.rover){const o=n.phase.id==='walk'?a.person:a.rover||a.person;set(o,n.rover.p,n.rover.ahead,(n.phase.id==='walk'?.05:.07)*low,0,n.rover.up,o===a.person?1.9*METRE:roverMetresOf(a.m.craft)*METRE)}
    if(n.boom){const k=(playing.t-n.phase.from)/(n.phase.to-n.phase.from);const up=n.boom.p.clone().normalize();set(a.boom,n.boom.p,up,.012+.03*Math.sqrt(k));a.boom.material.opacity=.95*(1-k)**2;set(a.dust,n.boom.p,up,.02+.09*Math.sqrt(k),.02);a.dust.material.opacity=.7*(1-k)}
  }

  /* What stands still: the craft at their landing places, and the rocket at its launch site. */
  const erected=new Map(),dark=new T.MeshBasicMaterial({color:'#191817',side:T.DoubleSide}),dim=new T.MeshBasicMaterial({color:'#3a3a36',side:T.DoubleSide}),flatten=new T.Matrix4(),flatten2=new T.Matrix4()
  /** A model with its shadow and a ring in the colour of its kind. */
  function erect(key,make){
    if(!erected.has(key)){
      const model=make(),shadow=model.clone(),root=new T.Group()
      shadow.traverse(o=>{if(o.isMesh)o.material=dark;if(['floor','pit'].includes(o.name))o.visible=false})
      shadow.matrixAutoUpdate=false
      root.add(model,shadow)
      root.visible=false
      scene.add(root)
      erected.set(key,{root,model,shadow,ring:null})
    }
    return erected.get(key)
  }
  /** Throws the shadow of a model on the plane through p with the given upward direction. */
  function cast(e,p,up,above,steep){
    e.model.updateMatrix()
    throwShadow(e.shadow,e.model.matrix,p,up,above,steep)
  }
  function throwShadow(shadow,matrix,p,up,above,steep=.25){
    const L=ray.copy(sun.position).sub(sun.target.position).normalize(),k=1/Math.max(steep,L.dot(up)),c=p.dot(up)+above,[x,y,z]=[up.x*k,up.y*k,up.z*k]
    flatten.set(1-L.x*x,-L.x*y,-L.x*z,L.x*k*c, -L.y*x,1-L.y*y,-L.y*z,L.y*k*c, -L.z*x,-L.z*y,1-L.z*z,L.z*k*c, 0,0,0,1)
    shadow.matrix.multiplyMatrices(flatten,matrix)
    shadow.matrixWorldNeedsUpdate=true
  }
  const stationOf=name=>/ALSEP/.test(name)?['station',.013,1]:/reflector/.test(name)?['mirror',.03,1]:/Seismometer/.test(name)?['seismometer',.02,1]:/Surveyor 3/.test(name)?['surveyor3',.045,metresOf('surveyor')]:null
  let onGlobe=[],stood=null,seats=new Map(),unsettled=false
  const moving=new Map()
  function stand(){
    for(const e of erected.values()){e.root.visible=false;if(e.ring)e.ring.visible=false}
    onGlobe=[];stood=null;seats=new Map()
    if(playing||!data)return
    if(state.mode==='earth'){
      const rest=start?.group?.visible&&camera.D<.12&&(state.mission?.pad===start.id?state.mission:shown.find(m=>m.pad===start.id)||data.missions.find(m=>m.pad===start.id))
      if(!rest)return
      const r=erect('rocket '+rest.rocket,()=>{const {group,flame,height}=rocket(rest.rocket);flame.visible=false;group.position.y=.5;const all=new T.Group().add(group);all.userData.height=height;return all}),slab=erect('pad '+rest.rocket+start.id,()=>launchPad(rest.rocket,start.id))
      const height=r.model.userData.height,up=onEarth(...start.pad,turnNow())
      padAt(slab.model,start.pad,height)
      padAt(r.model,start.pad,height)
      stood={m:rest,rocket:{height},p:slab.model.position.clone()}
      const floor=slab.model.position.clone().addScaledVector(up,-slab.model.userData.top*height*METRE)
      for(const e of [r,slab]){e.root.visible=show.craft;cast(e,floor,up,.002*height*METRE)}
      return
    }
    if(!show.craft)return
    if(state.mode==='site'&&site){
      const m=site.m,middle=site.parts[0],up=middle.middle,p=onMoon(...m.at,height(site,m.at)),less=fit(.085,metresOf(m.craft)*METRE,camera.position.distanceTo(p),.3)*Math.min(1,(.03/camera.position.distanceTo(p))**.35),beside=p.clone().add(middle.east),placed=[]
      const put=(key,make,at,share,real,turn=0,wide=.7,name)=>{
        share*=less
        const e=erect(key,make),g=at.clone(),s=Math.max(share*camera.position.distanceTo(g),real*METRE)
        // Enlarged models would stand in each other, so they move apart.
        for(const o of placed){const need=(o.s*o.wide+s*wide)*1.05,way=g.clone().sub(o.g);if(way.length()<need){if(way.lengthSq()<1e-16)way.copy(middle.east);g.copy(o.g).addScaledVector(way.projectOnPlane(up).normalize(),need);const [lon,lat]=moonPlace(g);g.copy(onMoon(lon,lat,height(site,[lon,lat])))}}
        placed.push({g,s,wide})
        // The slope of the ground below it
        const spotAt=(e,n)=>{const q=g.clone().addScaledVector(middle.east,e*s).addScaledVector(middle.north,n*s),at=moonPlace(q);return onMoon(...at,height(site,at))}
        const around=[spotAt(1,0),spotAt(-1,0),spotAt(0,1),spotAt(0,-1)],flat=new V().crossVectors(around[0].clone().sub(around[1]),around[2].clone().sub(around[3])).normalize()
        const bump=Math.max(0,...around.map(q=>q.clone().sub(g).dot(flat)))
        g.addScaledVector(flat,bump)
        if(name)seats.set(name,g)
        set(e.model,g,g.clone().add(middle.east).addScaledVector(middle.north,turn),share,0,flat,real*METRE)
        e.root.visible=true
        cast(e,g,flat,s*.006)
      }
      put(m.id,()=>standing(m),p,.085,metresOf(m.craft))
      for(const s of (m.s||[]).slice(1)){
        const [lon,lat,name]=s
        const g=onMoon(lon,lat,height(site,[lon,lat]))
        if(/today|Yutu/.test(name))put('rover '+m.craft,()=>rover(m.craft),g,.045,roverMetresOf(m.craft),.4,.7,s)
        else{const k=stationOf(name);if(k)put(k[0],()=>k[0]==='surveyor3'?standing({craft:'surveyor'}):thing(k[0]),g,k[1],k[2],0,k[0]==='station'?3:.7,s)}
      }
      if(!m.s?.some(s=>/today|Yutu/.test(s[2]))&&m.g==='rover')put('rover '+m.craft,()=>rover(m.craft),p.clone().addScaledVector(middle.east,14*METRE).addScaledVector(middle.north,-6*METRE),.045,roverMetresOf(m.craft),.4)
      return
    }
    if(state.mode!=='moon'||camera.position.length()>9)return
    const screenUp=new V(0,1,0).applyQuaternion(camera.quaternion),right=new V(1,0,0).applyQuaternion(camera.quaternion),small=clamp(.013*(2.4/camera.D)**.35,6.2/H,.02)
    for(const m of [...shown].sort((a,b)=>(b===state.mission)-(a===state.mission)||order.indexOf(a.g)-order.indexOf(b.g)))if(m.at){
      const p=onMoon(...m.at);if(hidden(p.clone().multiplyScalar(1.001),origin,.998))continue
      onGlobe.push({m,p,home:p.clone(),s:small*(m===state.mission?1.45:m.g==='walk'?1.25:1)*camera.position.distanceTo(p)})
    }
    // Neighbours move apart until they come free, the more important one less. Dots mark the true places.
    for(let round=0;round<8;round++)for(let i=0;i<onGlobe.length;i++)for(let j=i+1;j<onGlobe.length;j++){
      const a=onGlobe[i],b=onGlobe[j],need=(a.s+b.s)*.62,way=seen.copy(b.p).sub(a.p),far=way.length()
      if(far>=need)continue
      if(far<1e-5)way.copy(right).addScaledVector(screenUp,-.4)
      way.normalize().multiplyScalar(need-far)
      a.p.addScaledVector(way,-.25).normalize();b.p.addScaledVector(way,.75).normalize()
    }
    // They glide to their new places and grow when they come into view.
    const part=instant?1:1-Math.exp(-pause/130)
    for(const id of moving.keys())if(!onGlobe.some(o=>o.m.id===id))moving.delete(id)
    for(const o of onGlobe){
      if(!moving.has(o.m.id))moving.set(o.m.id,{off:o.p.clone().sub(o.home),grown:instant?1:0})
      const now=moving.get(o.m.id),off=o.p.clone().sub(o.home),far=off.distanceTo(now.off)
      now.off.lerp(off,part);now.grown=Math.min(1,now.grown+(1-now.grown)*part+.002)
      if(far>o.s*.02||now.grown<.99)unsettled=true
      o.p.copy(o.home).add(now.off).normalize();o.s*=now.grown
      const {m,p,s}=o,toward=camera.position.clone().sub(p).normalize(),up=p.clone().normalize(),angle=up.angleTo(toward),least=.95
      // Seen from straight above, a lander would not be recognised, so it leans until it shows its side.
      if(angle<least){
        const side=up.clone().addScaledVector(toward,-up.dot(toward)).addScaledVector(screenUp,.9*(1-angle/least));side.addScaledVector(toward,-side.dot(toward)).normalize()
        up.copy(toward).multiplyScalar(Math.cos(least)).addScaledVector(side,Math.sin(least))
      }
      const e=erect(m.id,()=>standing(m)),foot=p.clone().addScaledVector(toward,s*.8)
      set(e.model,foot,foot.clone().add(right).addScaledVector(toward,.35),s/camera.position.distanceTo(foot),0,up)
      if(!e.ring){e.ring=new T.Mesh(new T.RingGeometry(.8,.9,44).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:colours[m.g],side:T.DoubleSide}));e.root.add(e.ring)}
      e.ring.visible=true
      e.ring.position.copy(foot);e.ring.quaternion.copy(e.model.quaternion);e.ring.scale.setScalar(s)
      e.root.visible=true
      cast(e,foot,up,s*.012,.6)
      o.q=foot.addScaledVector(up,s*.4)
    }
  }
  /** Puts a launch pad or rocket in its true size on the ground of the launch site. Returns how high the table is, in rockets. */
  const deeps=new Map()
  function padAt(o,at,height){
    const up=onEarth(...at,turnNow()),south=Y.clone().negate().projectOnPlane(up).normalize()
    if(o.userData.deep)deeps.set(height,o.userData.deep)
    const deep=deeps.get(height)||0
    o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new V().crossVectors(up,south),up,south))
    o.scale.setScalar(height*METRE)
    o.position.copy(up).multiplyScalar(EARTH_R+deep*height*METRE).add(EARTH)
    o.visible=true
    // The satellite picture opens where the pit for the flames is.
    const pit=o.userData.hole
    if(pit&&start?.ground)start.ground.open(pit.at,pit.half)
    else if(pit&&start?.group)start.group.children[1].material.userData.uniforms.hole.value.set(...pit.at.map(v=>v/4000),pit.half/4000)
    return deep
  }

  /* All flights to the Moon together. */
  function gather(){
    for(const c of crowd){drop(c.line);if(c.model)c.model.group.removeFromParent()}
    crowd=[]
    if(state.mode!=='journey'||playing)return
    const list=shown.map((m,i)=>[m,route(m,i)]).filter(r=>r[1])
    list.forEach(([m,points],i)=>{
      const curve=new T.CatmullRomCurve3(points),l=line(points,colours[m.g],m===state.mission?3.2:1.5,false,!state.mission||m===state.mission?.75:.22)
      scene.add(l)
      const model=spacecraft(m.craft,false)
      if(model.parts.command&&model.parts.descent){for(const o of [model.parts.command,model.parts.cabin])if(o){o.rotation.x=Math.PI;o.position.y=1.92}}
      scene.add(model.group)
      // Too many craft at once would hide each other. The rest of the lines stay without one.
      crowd.push({m,line:l,curve,model,alone:m===state.mission||['walk','round'].includes(m.g)||i%4===1||list.length<12,shift:(i*.618)%1})
    })
    crowd.forEach(c=>{c.line.visible=show.routes})
  }
  function moveCrowd(now){
    const still=matchMedia('(prefers-reduced-motion:reduce)').matches
    for(const c of crowd){
      const u=((still?0:now/26000)+c.shift)%1,p=c.curve.getPoint(u),way=c.curve.getTangent(u)
      c.p=p
      c.model.group.visible=show.craft&&c.alone&&(!state.mission||c.m===state.mission)
      if(c.model.group.visible)set(c.model.group,p,way,.026)
    }
  }

  /* Names and marks on a flat canvas above the globes. */
  let hits=[]
  const seen=new V()
  function spot(p){
    seen.copy(p).project(camera)
    if(seen.z>1||seen.z<-1)return null
    return [(seen.x+1)/2*W,(1-seen.y)/2*H]
  }
  const ray=new V(),off=new V()
  function hidden(p,middle,r){
    ray.copy(p).sub(camera.position)
    const long=ray.length();ray.divideScalar(long)
    off.copy(camera.position).sub(middle)
    const b=off.dot(ray),c=off.lengthSq()-r*r,q=b*b-c
    if(q<0)return false
    const t=-b-Math.sqrt(q)
    return t>0&&t<long*.9995
  }
  const taken=[]
  function free4(x,y,w,h){
    const b=[x-w/2-3,y-h/2-2,x+w/2+3,y+h/2+2]
    if(taken.some(t=>b[0]<t[2]&&b[2]>t[0]&&b[1]<t[3]&&b[3]>t[1]))return false
    taken.push(b);return true
  }
  function write(text,x,y,{size=12.5,colour='#fff',weight=570,side='right',must=false,gap=9}={}){
    ctx.font=`${weight} ${size}px system-ui,-apple-system,sans-serif`
    const w=ctx.measureText(text).width
    for(const s of side==='middle'?['middle']:[side,side==='right'?'left':'right']){
      const cx=s==='middle'?x:s==='right'?x+gap+w/2:x-gap-w/2
      if(cx-w/2<4||cx+w/2>W-4||!free4(cx,y,w,size)&&!must)continue
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.strokeStyle='rgba(5,8,14,.78)'
      ctx.strokeText(text,cx,y);ctx.fillStyle=colour;ctx.fillText(text,cx,y)
      return true
    }
    return false
  }
  function dot(x,y,colour,r,ring){
    ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=colour;ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(5,8,14,.85)';ctx.stroke()
    if(ring){ctx.beginPath();ctx.arc(x,y,r+4,0,7);ctx.strokeStyle=colour;ctx.lineWidth=1.8;ctx.stroke()}
  }
  const t=pair=>pair[language()==='de'?1:0]
  function labels(){
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,W,H)
    hits=[];taken.length=0
    if(!data)return
    const near=camera.position.length(),onSite=site?.group.visible&&(state.mode==='site'||playing)&&camera.D<.06
    if(onSite){siteLabels();return}
    // Places on the Moon
    if(near<9){
      const marks=[]
      for(const m of shown)if(m.at){
        const p=onMoon(...m.at,1.001);if(hidden(p,origin,.998))continue
        const q=spot(p);if(!q)continue
        marks.push([m,q])
      }
      marks.sort((a,b)=>(b[0]===state.mission)-(a[0]===state.mission)||order.indexOf(a[0].g)-order.indexOf(b[0].g))
      const models=new Map(onGlobe.map(o=>[o.m,o]))
      for(const [m,at] of marks){const o=models.get(m),q=o&&spot(o.q);if(!q)continue;const at0=at.slice(0,2);at[0]=q[0];at[1]=q[1];const w=o.s/camera.position.distanceTo(o.q)*H/Math.tan(19*rad)/2;if(Math.hypot(at0[0]-q[0],at0[1]-q[1])>w*.75){ctx.beginPath();ctx.moveTo(...at0);ctx.lineTo(...q);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;ctx.stroke();dot(...at0,colours[m.g],2.6)}at.gap=w*.75;hits.push({m,x:q[0],y:q[1],r:Math.max(16,w*.7)});taken.push([q[0]-w*.5,q[1]-w*.5,q[0]+w*.5,q[1]+w*.5])}
      if(!playing||near<5)for(const [m,[x,y]] of [...marks].reverse())if(!models.has(m)){dot(x,y,colours[m.g],m.g==='walk'?5.5:4,m===state.mission);hits.push({m,x,y});taken.push([x-5,y-5,x+5,y+5])}
      if(show.names&&!playing)for(const [m,at] of marks)write(t(m.n).split(',')[0],at[0],at[1],{gap:at.gap||9,weight:m.g==='walk'||m===state.mission?660:520,colour:m.g==='walk'?'#ffe1a6':'#f1f3f6',size:m.g==='walk'?13.5:12})
      if(show.names)for(const [lon,lat,size,...name] of data.names){
        const px=size/MOON/2*H/Math.tan(19*rad)/Math.max(.05,near-1)/2
        if(px<26||px>1500)continue
        const p=onMoon(lon,lat,1.0005);if(hidden(p,origin,.998))continue
        // Not at the very edge, where a name would lie across a thin strip
        if(p.clone().normalize().dot(camera.position.clone().normalize())<1/near+.12)continue
        const q=spot(p);if(q)write(t(name),q[0],q[1],{size:size>300?12.5:11.5,weight:440,colour:'rgba(214,224,238,.86)',side:'middle'})
      }
    }
    const e=camera.position.distanceTo(EARTH)
    if(e<26&&(!playing||playing.now.rocket||playing.now.orbiting||e<9)){
      const turn=turnNow(),used=new Map(),only=alone()
      for(const m of shown)used.set(m.pad,[...used.get(m.pad)||[],m])
      const pads=Object.entries(data.pads).filter(([id])=>!playing||id===state.mission?.pad).filter(([id])=>only?id===only:used.has(id)||playing)
      const here=[]
      for(const [id,pad] of pads){
        const p=onEarth(...pad.at,turn).multiplyScalar(EARTH_R*1.001).add(EARTH);if(hidden(p,EARTH,EARTH_R*.998))continue
        const q=spot(p);if(q)here.push([id,pad,q])
      }
      here.sort((a,b)=>(b[0]===state.mission?.pad)-(a[0]===state.mission?.pad))
      for(const [id,pad,[x,y]] of here){
        const small=playing&&playing.now.phase.id==='launch'||stood?.m.pad===id&&camera.D<.02
        if(!small){ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+6,y+5);ctx.lineTo(x-6,y+5);ctx.closePath();ctx.fillStyle=id===state.mission?.pad?'#ffc24a':'#fff';ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(5,8,14,.85)';ctx.stroke()}
        hits.push({pad:id,x,y});if(show.names)write(t(pad.n),x,y+(small?14:0),{size:12.5,weight:600,colour:'#fff'})
      }
      for(const m of shown)if(!only&&m.down&&(m===state.mission||state.mode==='earth'&&!playing)){
        const p=onEarth(...m.down,turn).multiplyScalar(EARTH_R*1.001).add(EARTH);if(hidden(p,EARTH,EARTH_R*.998))continue
        const q=spot(p);if(!q)continue
        dot(q[0],q[1],colours[m.g],m===state.mission?5:3.5,m===state.mission);hits.push({m,x:q[0],y:q[1]})
        if(show.names)write(m===state.mission?(language()==='de'?'Landung ':'Landing of ')+t(m.n):t(m.n),q[0],q[1],{size:11.5,weight:520,colour:'#dfe9f5'})
      }
    }
    if(!playing)for(const c of crowd)if(c.p&&c.alone&&!hidden(c.p,origin,1)&&!hidden(c.p,EARTH,EARTH_R)){
      const q=spot(c.p);if(!q)continue
      if(!show.craft)dot(q[0],q[1],colours[c.m.g],3.5)
      hits.push({m:c.m,x:q[0],y:q[1]})
      if(show.names&&(!state.mission||c.m===state.mission))write(t(c.m.n).split(',')[0],q[0],q[1],{size:11.5,weight:c.m.g==='walk'?620:500,gap:16,colour:colours[c.m.g]})
    }
    if(playing&&!show.craft){const n=playing.now,p=n.craft?.p||n.rocket?.p;if(p){const q=spot(p);if(q)dot(q[0],q[1],colours[state.mission.g],6,true)}}
    if(camera.position.length()>7&&!hidden(origin,EARTH,EARTH_R)&&show.names){
      const downward=new V(0,-1,0).applyQuaternion(camera.quaternion)
      for(const [p,r,name] of [[origin,1.35,['Moon','Mond']],[EARTH,EARTH_R*1.25,['Earth','Erde']]]){const q=spot(p.clone().addScaledVector(downward,r));if(q&&camera.position.distanceTo(p)>r*4)write(t(name),q[0],q[1]+6,{side:'middle',size:13,weight:600})}
    }
  }
  const origin=new V(),order=['walk','rover','sample','lander','round','probe','crash']
  function siteLabels(){
    const m=site.m,at=p=>{const q=onMoon(...p,height(site,p)+Math.min(2e-6,camera.D*.002));return spot(q)}
    for(const [lon,lat,size,...name] of m.rim||[]){
      const middle=onMoon(lon,lat),north=new V().crossVectors(new V().crossVectors(Y,middle),middle).negate().normalize(),east=new V().crossVectors(north,middle).normalize(),r=size/2/MOON,points=[]
      for(let i=0;i<=40;i++){const a=i/40*2*Math.PI,q=middle.clone().addScaledVector(east,Math.cos(a)*r).addScaledVector(north,Math.sin(a)*r).normalize(),h=height(site,moonPlace(q));points.push(spot(q.multiplyScalar(h+Math.min(2e-6,camera.D*.002))))}
      if(points.some(p=>!p))continue
      const wide=Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]))
      if(wide<9)continue
      ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.setLineDash([3,3]);ctx.lineWidth=1;ctx.strokeStyle='rgba(200,220,255,.75)';ctx.stroke();ctx.setLineDash([])
      if(show.names&&wide>22){const low=points.reduce((a,b)=>b[1]>a[1]?b:a);write(t(name),low[0],low[1]+9,{size:11.5,weight:460,side:'middle',colour:'#cfe0ff'})}
    }
    const list=m.s||[[...m.at,...m.n]]
    list.forEach((s,i)=>{
      const q=seats.has(s)?spot(seats.get(s)):at(s.slice(0,2));if(!q)return
      const craft=show.craft&&(!i||/today|Yutu/.test(s[2])||stationOf(s[2]))
      if(!craft)dot(q[0],q[1],i&&/^\d/.test(s[2])?'#ffd36a':'#fff',4)
      if(show.names)write(t(s.slice(2)),q[0],q[1]+(craft&&!i?Math.max(14,metresOf(m.craft)*METRE/camera.D*H*.62):0),{size:12.5,weight:600,must:!i,colour:i?'#fff':'#ffe1a6',side:craft&&!i?'middle':'right'})
    })
    // A bar for the scale, measured at the middle of the view
    const km=2*camera.D*Math.tan(19*rad)*MOON/H*120,step=[.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100].find(s=>s>=km*.6)||100,px=step/km*120
    ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(18,H-22);ctx.lineTo(18,H-17);ctx.lineTo(18+px,H-17);ctx.lineTo(18+px,H-22);ctx.stroke()
    write(step<1?step*1000+' m':step+' km',18+px/2,H-31,{side:'middle',must:true,size:12})
  }

  /* Zooming runs out softly, and a globe that was pushed turns on for a moment. */
  let pause=16,before=0,instant=!fine,closer=0,push=[0,0]
  const calm=()=>instant||matchMedia('(prefers-reduced-motion:reduce)').matches
  function drift(){
    if(closer){
      const part=calm()||Math.abs(closer)<.002?closer:closer*(1-Math.exp(-pause/90))
      closer-=part;approach(Math.exp(part))
    }
    if(!pointers.size&&(push[0]||push[1])){
      if(calm()||Math.hypot(...push)<.015)push=[0,0]
      else{const [x,y]=push,k=Math.exp(-pause/130);push=[x*k,y*k];turn(x*pause,y*pause)}
    }
  }

  /* Drawing, only while something moves */
  function draw(now){
    frame=0
    if(disposed||!host.isConnected)return
    pause=now-before>120?16:Math.max(1,now-before);before=now;unsettled=false
    drift()
    if(playing){
      const p=playing
      if(p.going){p.step+=(Math.min(.1,(now-p.last)/1000)-(p.step))*(p.step?.25:1);p.t+=p.step*p.speed;if(p.t>=p.flight.total){p.t=p.flight.total;p.going=false}}
      p.last=now
      p.now=p.flight.at(p.t)
      changed(p)
    }
    earth.rotation.y=turnNow()*rad
    look(now)
    if(site)site.group.visible=camera.position.length()<6
    const flying=playing?.now.phase
    if(site)for(const [i,l] of site.lines.entries()){
      const done=flying?playing.flight.phases.filter(p=>p.way&&p.to<=playing.t).some(p=>p.way===site.m.w[i]):true,now=flying?.way===site.m.w[i]
      l.visible=show.routes&&camera.D<.2&&(done||now)
      l.geometry.instanceCount=now?Math.ceil(l.geometry.attributes.instanceStart.count*(playing.t-flying.from)/(flying.to-flying.from)):l.geometry.attributes.instanceStart.count
    }
    const e=camera.position.distanceTo(EARTH)-EARTH_R
    if(fine&&(playing||state.mode==='earth'||state.mode==='journey'))detailedEarth()
    {
      // A map in the overview; on flights and near the ground the Earth as a camera would see it.
      const seen=playing||state.mode==='journey'?1:1-smoothstep(e,.05,.4),high=Math.max(1e-7,e/EARTH_R)
      earth.updateMatrix()
      sight.eyeAt.value.copy(camera.position).applyMatrix4(flatten.copy(earth.matrix).invert()).divideScalar(EARTH_R)
      sight.sunAt.value.copy(truth===1?sunDirection:sun.position.clone().sub(sun.target.position)).normalize().applyAxisAngle(Y,-turnNow()*rad)
      sight.truth.value=truth
      clock.value=now/1000%3600
      hour(day)
      if(start?.pad)sight.clear.value.set(...onEarth(...start.pad),.035)
      sight.eyeHigh.value=high;sight.natural.value=seen;sight.airy.value=lerp(.24,lerp(.5,.13,smoothstep(high,.0002,.006)),seen)
      // Down here the sky is clear, so that nothing hides the launch site.
      sight.cloudy.value=playing||state.mode==='journey'?smoothstep(high,.003,.016):0
    }
    glow.value.w=0
    nearStart()
    moonSquares?.(camera,H*ratio,camera.position.length()<4)
    // Up to 12 km high the pictures around the launch site reach beyond the horizon, and the globe below them need not be drawn.
    const covered=!!start?.ground?.full&&start.group.visible&&e<.0068
    sea.visible=!covered
    earthSquares?.(camera,H*ratio,e<EARTH_R*3&&!covered)
    pose(now)
    stand()
    moveCrowd(now)
    path.forEach(l=>{
      l.visible=show.routes
      const n=l.geometry.attributes.instanceStart.count
      l.material.opacity=l.userData.to<=playing?.t?.55:.85
      l.geometry.instanceCount=!playing?n:clamp(Math.ceil((playing.t-l.userData.from)/(l.userData.to-l.userData.from)*n),0,n)
      if(l.userData.close)l.visible&&=camera.D>.05
    })
    // Depth is kept as the logarithm of 1 + distance, too coarse for metres. So near the ground all is drawn enlarged.
    const large=fine&&camera.D<.02?1/camera.D:1,steam=actors?.steam,eye=camera.position.clone(),{near,far}=camera
    if(large>1){scene.scale.setScalar(large);camera.position.multiplyScalar(large);camera.near*=large;camera.far*=large;camera.updateProjectionMatrix()}
    if(steam?.visible){steam.material.uniforms.unit.value=METRE*large;steam.material.uniforms.high.value=H*ratio/2/Math.tan(19*rad)}
    renderer.render(scene,camera)
    if(large>1){scene.scale.setScalar(1);camera.position.copy(eye);Object.assign(camera,{near,far});camera.updateProjectionMatrix();camera.updateMatrixWorld();scene.updateMatrixWorld()}
    labels()
    dirty=false
    if(from||unsettled||playing?.going||crowd.length&&show.craft&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&host.offsetParent)wake()
  }
  function wake(){dirty=true;if(!frame&&!disposed)frame=requestAnimationFrame(draw)}
  function size(){
    W=Math.max(1,host.clientWidth);H=Math.max(1,host.clientHeight);ratio=Math.min(devicePixelRatio||1,2)
    renderer.setPixelRatio(ratio);renderer.setSize(W,H,false)
    paper.width=W*ratio;paper.height=H*ratio
    camera.aspect=W/H
    scene.traverse(o=>o.material?.resolution?.set(W,H))
    wake()
  }
  const watch=new ResizeObserver(size)
  watch.observe(host)

  /* Mouse, touch and keys */
  const pointers=new Map(),surface=renderer.domElement
  let moved=0,gap=0,at=0
  const speed=()=>free()&&!playing?clamp((state.mode==='moon'?state.d-1:(state.earthD-EARTH_R)/EARTH_R)*.0032,1e-9,.006):.005
  function turn(dx,dy){
    if(free()&&!playing){
      const k=speed()/rad,moonMode=state.mode==='moon',lat=moonMode?'lat':'earthLat',lon=moonMode?'lon':'earthLon'
      state[lon]-=dx*k/Math.max(.25,Math.cos(state[lat]*rad))
      state[lon]=((state[lon]+540)%360)-180
      state[lat]=clamp(state[lat]+dy*k,-88,88)
    }else{hand.yaw-=dx*.006;hand.pitch-=dy*.005;const angle=base?base.up.angleTo(base.dir):1;hand.pitch=clamp(hand.pitch,.06-angle,(state.mode==='journey'&&!playing?2.9:1.5)-angle)}
    wake()
  }
  function zoom(by){if(calm())approach(by);else{closer=clamp(closer+Math.log(by),-3,3);wake()}}
  /** Far enough from a landing site the whole Moon takes over, at the same place and distance. */
  const LEAVE=.12
  function leave(d){
    const m=site.m
    state.d=1+d
    api.view('moon',m)
    left(m)
  }
  function approach(by){
    if(free()&&!playing){
      if(state.mode==='moon')state.d=clamp(1+(state.d-1)/by,1.06,9)
      else state.earthD=clamp(EARTH_R+(state.earthD-EARTH_R)/by,EARTH_R+tallest()*2.2,26)
    }else if(state.mode==='site'&&!playing){
      const usual=(state.siteD||siteDistance(site.m))*wide()
      hand.zoom=Math.max(hand.zoom/by,14*METRE/usual)
      if(usual*hand.zoom>LEAVE)return leave(usual*hand.zoom)
    }else hand.zoom=clamp(hand.zoom/by,.25,4)
    wake()
  }
  const shift=(dx,dy)=>{if(free()&&!playing)return turn(dx,dy);const k=2*Math.tan(19*rad)/H*hand.zoom,limit=state.mode==='site'?1.6:.8;hand.x=clamp(hand.x-dx*k,-limit,limit);hand.y=clamp(hand.y-dy*k,-limit,limit);wake()}
  surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=pointers.size>1?99:0;gap=0;closer=0;push=[0,0];at=e.timeStamp}
  surface.onpointermove=e=>{
    const was=pointers.get(e.pointerId)
    if(!was){const b=surface.getBoundingClientRect();surface.style.cursor=find(e.clientX-b.left,e.clientY-b.top)?'pointer':'grab';return}
    const dx=e.clientX-was[0],dy=e.clientY-was[1]
    pointers.set(e.pointerId,[e.clientX,e.clientY])
    moved+=Math.abs(dx)+Math.abs(dy)
    if(pointers.size===2){
      const [a,b]=[...pointers.values()],wide=Math.hypot(a[0]-b[0],a[1]-b[1])
      if(gap)approach(wide/gap)
      gap=wide
      shift(dx/2,dy/2)
    }else if(moved>4){
      const sliding=e.shiftKey||e.buttons===2,since=Math.max(4,e.timeStamp-at)
      at=e.timeStamp
      push=sliding?[0,0]:push.map((v,i)=>lerp(v,clamp([dx,dy][i]/since,-1.6,1.6),.35))
      ;(sliding?shift:turn)(dx,dy)
    }
  }
  surface.onpointerup=surface.onpointercancel=e=>{
    pointers.delete(e.pointerId);gap=0
    // Held still before letting go, it stays.
    if(e.timeStamp-at>70||e.type==='pointercancel')push=[0,0]
    wake()
    if(e.type==='pointerup'&&moved<=4){const b=surface.getBoundingClientRect(),hit=find(e.clientX-b.left,e.clientY-b.top);if(hit)pick(hit)}
  }
  surface.oncontextmenu=e=>e.preventDefault()
  surface.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1),-160,160)*.0024))},{passive:false})
  surface.onkeydown=e=>{
    const step={ArrowLeft:[30,0],ArrowRight:[-30,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key]
    if(step)turn(...step)
    else if(['+','='].includes(e.key))zoom(1.25)
    else if(e.key==='-')zoom(.8)
    else return
    e.preventDefault()
  }
  const find=(x,y)=>hits.map(h=>[Math.hypot(h.x-x,h.y-y),h]).filter(h=>h[0]<(h[1].r||16)).sort((a,b)=>a[0]-b[0])[0]?.[1]

  let turnId=0,asked=0
  async function useSite(m){
    const mine=++turnId,s=m?.at?await loadSite(m):null
    if(mine!==turnId)return false
    if(site&&site!==s)site.group.visible=false
    site=s
    if(s){const q=s.parts[0].middle;cut.value.set(q.x,q.y,q.z,Math.cos(s.parts[0].half*.86/1000/MOON))}
    else cut.value.w=2
    return true
  }
  function trace(){
    path.forEach(drop);path=[]
    if(!playing)return
    for(const leg of playing.flight.line()){
      const l=line(leg.points,colours[playing.flight.m.g],2.2,false,.85)
      Object.assign(l.userData,leg)
      const id=playing.flight.phases.find(p=>p.from===leg.from).id
      l.userData.close=id==='descent'||id==='ascent'
      scene.add(l);path.push(l)
    }
  }
  const api={
    canvas:surface,
    get state(){return state},
    get playing(){return playing},
    get distance(){return camera.D},
    setData(d){data=d;wake()},
    /** The missions that the globes show. */
    setShown(list){shown=list;gather();wake()},
    setShow(next){show={...show,...next};crowd.forEach(c=>{c.line.visible=show.routes});wake()},
    /** Shows the Moon, the Earth, all journeys or the landing site of a mission. */
    async view(mode,m=null){
      const mine=++asked
      api.stop(false)
      state.mission=m
      state.look=state.siteD=null
      // A later wish wins over one whose ground is still on its way.
      if(mode==='site'&&(!await useSite(m)||mine!==asked))return
      if(mode==='moon'&&m?.at)Object.assign(state,{lon:m.at[0],lat:clamp(m.at[1],-75,75),d:Math.min(state.d,3)})
      state.pad=null
      if(mode==='earth'&&m)Object.assign(state,{earthD:Math.max(state.earthD,7),earthLon:data.pads[m.pad].at[0],earthLat:clamp(data.pads[m.pad].at[1],-60,60)})
      if(actors?.m!==m){clearFlight();if(m&&mode==='site')build(m)}
      state.mode=mode
      gather()
      glide()
    },
    /** Gets a flight ready and starts it. */
    async play(m,at=0,going=true){
      const mine=++asked
      if(m.at&&(!await useSite(m)||mine!==asked))return
      state.mission=m
      api.stop(false)
      build(m)
      // The graphics card gets everything ready before the start, not in the middle of the flight.
      if(fine){await Promise.race([renderer.compileAsync(scene,camera),new Promise(done=>setTimeout(done,900))]).catch(()=>{});if(mine!==asked)return}
      padSpot=data.pads[m.pad].at
      state.mode='flight'
      const s=site
      playing={flight:flight(m,data.pads,m.at?p=>height(s,p):undefined,rocketHeight(m.rocket)*METRE),t:at,speed:playing?.speed||1,going,step:0,last:performance.now()}
      playing.now=playing.flight.at(at)
      gather()
      trace()
      glide(900)
    },
    pause(on){if(!playing)return;if(on===false&&playing.t>=playing.flight.total)playing.t=0;playing.going=on===undefined?!playing.going:!on;playing.last=performance.now();changed(playing);wake()},
    seek(t){if(playing){playing.t=clamp(t,0,playing.flight.total);wake()}},
    pace(x){if(playing)playing.speed=x},
    stop(redraw=true){if(!playing)return;playing=null;path.forEach(drop);path=[];if(redraw)wake()},
    zoom,turn,home(){glide(700)},
    /** Goes close to the craft at its landing place or to the rocket on its pad, where both have their true size. */
    near(id=null){
      if(state.mode==='site'&&site){state.look=null;state.siteD=metresOf(site.m.craft)*METRE*(site.m.craft.startsWith('apollo')?3.2:3.8)}
      else if(state.mode==='earth'){
        state.pad=id
        const pad=id||state.mission?.pad,rocketOf=(state.mission||data.missions.find(m=>m.pad===pad)).rocket
        Object.assign(state,{earthLon:data.pads[pad].at[0],earthLat:data.pads[pad].at[1],earthD:EARTH_R+rocketHeight(rocketOf)*METRE*4})
      }
      glide(2600)
    },
    place(){return {state:{...state},t:playing?.t,going:playing?.going}},
    redraw:wake,renderer,
    /** The view in numbers, and back to it. The first ones are what the person has turned. */
    eye:()=>[hand.yaw,hand.pitch,hand.zoom,hand.x,hand.y,state.lon,state.lat,state.d,state.earthLon,state.earthLat,state.earthD,state.siteD||0,...state.look||[0,0]],
    face([yaw,pitch,zoom,x,y,lon,lat,d,earthLon,earthLat,earthD,siteD,...look]){
      Object.assign(hand,{yaw,pitch,zoom,x,y});Object.assign(state,{lon,lat,d,earthLon,earthLat,earthD,siteD:siteD||null,look:look.some(Boolean)?look:null})
      from=null;wake()
    },
    /** Draws the present moment at once, for a photo. */
    picture(){cancelAnimationFrame(frame);draw(performance.now())},
    /** Draws one picture at once, for tests and screenshots. */
    still(now=performance.now()){cancelAnimationFrame(frame);frame=0;from=null;const was=instant;instant=true;draw(now);instant=was;cancelAnimationFrame(frame);frame=0},
    sleep(){cancelAnimationFrame(frame);frame=0},
    dispose(){disposed=true;cancelAnimationFrame(frame);watch.disconnect();renderer.dispose();renderer.forceContextLoss()}
  }
  size()
  return api
}
