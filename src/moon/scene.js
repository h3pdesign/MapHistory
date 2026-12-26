import * as T from 'three'
import {Line2} from 'three/addons/lines/Line2.js'
import {LineGeometry} from 'three/addons/lines/LineGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {fetch} from '../files.js'
import {EARTH,EARTH_R,GAP,MOON,flight,kindOf,moonPlace,onEarth,onMoon,route} from './flight.js'
import {flame as makeFlame,pad as makePad,parachutes,rocket,rover,spacecraft} from './craft.js'

const V=T.Vector3,{clamp,lerp,smoothstep}=T.MathUtils,rad=Math.PI/180,Y=new V(0,1,0),GRID=129
export const colours={walk:'#ffc24a',round:'#ff9d5c',rover:'#6fd3a5',sample:'#7db8ff',lander:'#c3a6ff',probe:'#d5dae0',crash:'#ff7a6b',satellite:'#ffe27a',vostok:'#ff8f7a',mercury:'#8fd0ff'}
/** The pictures of the ground at a landing site, each sharper than the last: file, middle, metres from the middle to the edge. */
const layers=m=>[[m.id,m.at,20000],...m.id==='apollo17'?[['apollo17-valley',[30.70528,20.17075],5800],['apollo17-camp',m.at,450]]:[]]

/** Both globes, the ground of the landing sites, the flights and the labels, drawn into the given box. */
/* The Apple TV app has no WebGL. src/tv/moon.js gives a renderer and pictures of its own, and the app draws fine globes itself. */
export async function createScene(host,{pick=()=>{},changed=()=>{},language=()=>'en',renderer=new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'}),picture=null,fine=true}){
  const paper=document.createElement('canvas'),ctx=paper.getContext('2d'),scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.01,3000)
  scene.background=new T.Color('#05070c')
  paper.className='moonLabels'
  paper.setAttribute('aria-hidden','true')
  host.append(renderer.domElement,paper)
  renderer.domElement.tabIndex=0
  scene.add(new T.HemisphereLight('#ffffff','#59626f',1.5))
  const sun=new T.DirectionalLight('#fff6e6',2.7)
  scene.add(sun,sun.target)
  let W=1,H=1,ratio=1,dirty=true,frame=0,disposed=false

  const loader=new T.TextureLoader()
  picture??=async file=>{
    const t=await loader.loadAsync('./moon/'+file)
    t.colorSpace=T.SRGBColorSpace
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    return t
  }
  const [moonMap,earthMap]=await Promise.all([picture('moon.webp'),picture('earth.webp')])
  const noise=`
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float hash3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float cube(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),f.x),f.y),f.z);}
    float cloud(vec3 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*cube(p);p=p*2.13+3.1;w*=.52;}return a;}`
  /** A lit picture without lamps, with own lines in the shader for holes and grain. */
  function ground(map,uniforms,declare,paint,options={}){
    const material=new T.MeshBasicMaterial({map,...options})
    material.userData.uniforms=uniforms
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms)
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAt;varying vec2 vPlace;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;vPlace=uv;')
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vAt;varying vec2 vPlace;'+declare).replace('#include <map_fragment>','#include <map_fragment>\n'+paint)
    }
    material.customProgramCacheKey=()=>declare+paint
    return material
  }
  // The middle of the picture shows longitude 0. SphereGeometry starts at -x and turns toward +z.
  const globe=(r,material,wide=384)=>new T.Mesh(new T.SphereGeometry(r,fine?wide:8,fine?wide/2:4),material)
  const cut={value:new T.Vector4(0,1,0,2)}
  const moon=globe(1,ground(moonMap,{cut},'uniform vec4 cut;','if(dot(normalize(vAt),cut.xyz)>cut.w)discard;'))
  // A sphere's picture runs from -x over +z to +x; the Moon's from the far side over the west. Turned by half they agree.
  moon.geometry.rotateY(Math.PI)
  const earth=new T.Group(),sea=globe(EARTH_R,ground(earthMap,{},noise,`
    vec3 q=normalize(vAt)+4.;float c=smoothstep(.5,.78,cloud(q*3.4+cube(q*6.)*.5));
    float fine=cloud(q*46.)-.5;diffuseColor.rgb*=1.+fine*.16;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.97)*(1.+fine*.3),c*.6);`),256)
  earth.position.copy(EARTH)
  earth.add(sea)
  const air=new T.Mesh(new T.SphereGeometry(EARTH_R*1.035,96,64),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
    vertexShader:`#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 n,e;void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;#include <logdepthbuf_vertex>\n}`.replace(';#include',';\n#include'),
    fragmentShader:`#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec3 n,e;void main(){\n#include <logdepthbuf_fragment>\nfloat k=dot(normalize(n),normalize(e));gl_FragColor=vec4(.32,.6,1.,pow(clamp(k*2.6,0.,1.),2.)*.85);}`}))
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
    var stars=new T.Points(g,new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true}))
    scene.add(stars)
  }

  /* The ground of a landing site. */
  const sites=new Map()
  let site=null
  async function loadSite(m){
    if(sites.has(m.id))return sites.get(m.id)
    const parts=await Promise.all(layers(m).map(async ([file,at,half])=>{
      const [map,heights]=await Promise.all([picture(`sites/${file}.webp`),fetch(`./moon/sites/${file}.bin`).then(r=>{if(!r.ok)throw Error(file);return r.arrayBuffer()})])
      return {at,half,map,heights:new Int16Array(heights)}
    }))
    const group=new T.Group()
    group.visible=false
    parts.forEach((p,i)=>{
      const middle=onMoon(...p.at),north=new V().crossVectors(new V().crossVectors(Y,middle),middle).negate().normalize(),east=new V().crossVectors(north,middle).normalize()
      Object.assign(p,{middle,north,east})
      const at=new Float32Array(GRID*GRID*3),uv=new Float32Array(GRID*GRID*2),index=[]
      for(let r=0;r<GRID;r++)for(let c=0;c<GRID;c++){
        const k=r*GRID+c,x=(c/(GRID-1)*2-1),y=1-r/(GRID-1)*2
        const q=place(p,x*p.half,y*p.half),edge=i?1:1-smoothstep(Math.max(Math.abs(x),Math.abs(y)),.78,.9)
        q.multiplyScalar(1+p.heights[k]*edge/1000/MOON).sub(middle)
        at.set([q.x,q.y,q.z],k*3)
        uv.set([c/(GRID-1),1-r/(GRID-1)],k*2)
        if(r<GRID-1&&c<GRID-1)index.push(k,k+GRID,k+1,k+1,k+GRID,k+GRID+1)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(at,3))
      g.setAttribute('uv',new T.BufferAttribute(uv,2))
      g.setIndex(index)
      const inner=parts[i+1],hole=new V(0,0,0)
      if(inner){const [x,y]=spread(p,inner.at);hole.set(x/p.half,y/p.half,inner.half/p.half*.9)}
      const material=ground(p.map,{hole:{value:hole},wide:{value:p.half*2},soft:{value:i?.93:.88}},'uniform vec3 hole;uniform float wide,soft;'+noise,`
        vec2 q=vPlace*2.-1.,far=abs(q-hole.xy);
        if(max(far.x,far.y)<hole.z)discard;
        diffuseColor.a*=1.-smoothstep(soft,.99,max(abs(q.x),abs(q.y)));
        // Grain finer than the picture, only where the camera is near. It is made up.
        vec2 m=vPlace*wide;float step=max(length(dFdx(m)),length(dFdy(m))),grain=0.,size=wide/700.;
        for(int k=0;k<4;k++){grain+=(noise(m/size)-.5)*(1.-smoothstep(size*.25,size*.6,step));size*=.41;}
        diffuseColor.rgb*=1.+grain*.2;`,{transparent:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1-i,polygonOffsetUnits:-1-i})
      const mesh=new T.Mesh(g,material)
      mesh.position.copy(middle)
      mesh.renderOrder=1+i
      group.add(mesh)
    })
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
  const place=(p,x,y)=>{const r=Math.hypot(x,y),c=r/MOON/1000;return r?p.middle.clone().multiplyScalar(Math.cos(c)).addScaledVector(p.east,x/r*Math.sin(c)).addScaledVector(p.north,y/r*Math.sin(c)):p.middle.clone()}
  const spread=(p,at)=>{const q=onMoon(...at),z=q.dot(p.middle),x=q.dot(p.east),y=q.dot(p.north),l=Math.hypot(x,y),c=Math.atan2(l,z)*MOON*1000;return l?[x/l*c,y/l*c]:[0,0]}
  /** Distance of the ground from the middle of the Moon, from the finest heights there are. */
  function height(s,at){
    for(const p of [...s.parts].reverse()){
      const [x,y]=spread(p,at).map(v=>v/p.half)
      if(Math.max(Math.abs(x),Math.abs(y))>(p===s.parts[0]?.78:.9))continue
      const c=(x+1)/2*(GRID-1),r=(1-y)/2*(GRID-1),i=Math.min(GRID-2,Math.floor(c)),j=Math.min(GRID-2,Math.floor(r)),h=(a,b)=>p.heights[(j+b)*GRID+i+a],u=c-i,v=r-j
      return 1+lerp(lerp(h(0,0),h(1,0),u),lerp(h(0,1),h(1,1),u),v)/1000/MOON
    }
    return 1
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
  function wanted(){
    if(playing)return playing.now.camera
    if(state.mode==='moon'){
      const up=onMoon(state.lon,state.lat);return {F:up.clone(),up:Y,dir:up,d:state.d-1,body:'moon'}
    }
    if(state.mode==='earth'){
      const up=onEarth(state.earthLon,state.earthLat,turnNow());return {F:up.clone().multiplyScalar(EARTH_R).add(EARTH),up:Y,dir:up,d:state.earthD-EARTH_R,body:'earth'}
    }
    if(state.mode==='site'&&site){
      const m=site.m,up=onMoon(...m.at),p=site.parts[0],F=onMoon(...(state.look||m.at),height(site,state.look||m.at))
      return {F,up,dir:up.clone().multiplyScalar(.95).addScaledVector(p.north,-.8).normalize(),d:state.siteD||siteDistance(m)}
    }
    return {F:new V(-GAP/2,0,0),up:Y,dir:new V(.06,.8,.62).normalize(),d:37*Math.max(1,1.75/(W/H))}
  }
  const siteDistance=m=>m.w?({apollo11:.0016,apollo12:.0022,apollo17:.0085}[m.id]||.0095):.03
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
    camera.lookAt(at)
    camera.near=Math.max(1e-6,D*.01)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    stars.position.copy(camera.position)
    sun.position.copy(camera.position).addScaledVector(right,-D*.9).addScaledVector(up,D*.8)
    sun.target.position.copy(at)
    sun.target.updateMatrixWorld()
    camera.D=D
  }
  /** Starts a smooth change to whatever is wanted next. */
  function glide(time=1500){
    if(base){
      const eye=camera.position.clone()
      const F=base.F.clone(),dir=eye.clone().sub(F),d=dir.length()
      from={F,dir:dir.normalize(),d,up:base.up.clone(),time:matchMedia('(prefers-reduced-motion:reduce)').matches?1:time}
      since=performance.now()
    }
    Object.assign(hand,{yaw:0,pitch:0,zoom:1,x:0,y:0})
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
    const root=new T.Group(),r=rocket(m.rocket),c=spacecraft(m.craft),fire=makeFlame(),chutes=parachutes(m.g==='mercury'||m.g==='sample'||m.craft==='vostok'?1:3),drive=rover(m.craft)||null,person=rover('walk'),slab=makePad()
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
    for(const o of [r.group,c.group,ship,rest,drive,person,slab,dust,boom])if(o){root.add(o);o.visible=false}
    scene.add(root)
    actors={m,root,rocket:r,craft:c,ship,rest,rover:drive,person,pad:slab,fire,chutes,heat,dust,boom,free:[fire,heat,dust,boom,r.flame]}
  }
  const aim=new T.Quaternion()
  /** Sets a model at a point, as large as the given share of the view, its nose along a direction. */
  function set(o,p,ahead,share,lift=0,side){
    const s=share*camera.position.distanceTo(p)
    o.scale.setScalar(s)
    if(side){const x=ahead.clone().sub(p).projectOnPlane(side).normalize();o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,side,new V().crossVectors(x,side)))}
    else o.quaternion.copy(aim.setFromUnitVectors(Y,ahead))
    o.position.copy(p).addScaledVector(side||ahead,lift*s)
    o.visible=true
    return s
  }
  function pose(now){
    const a=actors
    if(!a)return
    const n=playing?.now,on=show.craft
    for(const o of a.root.children)o.visible=false
    if(!on)return
    a.fire.visible=a.heat.visible=a.chutes.visible=false
    const flick=.86+.14*Math.sin(now*.05)*Math.sin(now*.083)
    if(!n){
      // While nothing flies, the craft stands at its landing place or beside its globe.
      if(state.mode==='site'&&site&&a.m===site.m&&a.m.g!=='crash'&&a.m.id!=='luna2'&&a.m.id!=='ranger7'){
        const p=onMoon(...a.m.at,height(site,a.m.at)),up=onMoon(...a.m.at)
        parts('landed')
        if(a.m.id==='im1'||a.m.id==='im2'||a.m.id==='slim')up.addScaledVector(site.parts[0].east,a.m.id==='im1'?.6:1.4).normalize()
        set(a.craft.group,p,up,.085,a.m.id==='im2'||a.m.id==='slim'?.18:0)
        if(a.rover){const q=a.m.s?.find(s=>/today|Yutu/.test(s[2]))||[a.m.at[0]+(a.m.at[1]>30?.0014:.001),a.m.at[1]],at=q.slice(0,2),g=onMoon(...at,height(site,at));if(g.distanceTo(p)<camera.D*.05)g.addScaledVector(site.parts[0].east,camera.D*.06);set(a.rover,g,g.clone().addScaledVector(site.parts[0].east,1),.045,0,g.clone().normalize())}
      }
      return
    }
    function parts(only){
      const c=a.craft.parts,has=name=>name in c
      const want={landed:['descent','ascent','capsule'],lander:has('descent')?['descent','ascent','capsule']:null,ship:has('command')?['command','cabin','capsule']:null,ascent:has('ascent')?['ascent','capsule']:null,capsule:has('capsule')?['capsule']:has('cabin')?['cabin']:null}[only]
      for(const [name,o] of Object.entries(c))o.visible=want?want.includes(name):only==='landed'&&!['command','cabin'].includes(name)||only!=='landed'
    }
    if(n.rocket){
      const {p,ahead,u,coast}=n.rocket,to=ahead.clone().sub(p).normalize(),{stages,flame}=a.rocket,launch=n.phase.id!=='park'
      const s=set(a.rocket.group,p,to,launch?lerp(.27,.2,smoothstep(u,.2,1)):.16,launch?lerp(.5,0,smoothstep(u,.1,.6)):0)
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
      if(launch&&u<.3&&padSpot){const q=onEarth(...padSpot,turnNow()).multiplyScalar(EARTH_R).add(EARTH);const up=q.clone().sub(EARTH).normalize(),right=new V().crossVectors(up,camera.position.clone().sub(q)).normalize();set(a.pad,q,q.clone().addScaledVector(right,1).add(camera.position.clone().sub(q).normalize().multiplyScalar(.5)),.27*(1-smoothstep(u,.2,.3)),0,up)}
      return s
    }
    if(n.craft){
      const {p,only,burn,heat=0,chutes=0}=n.craft,stack=a.m.craft.startsWith('apollo')&&!only,ahead=stack?n.craft.ahead.clone().negate():n.craft.ahead
      parts(only)
      if(a.m.craft.startsWith('apollo')){
        // Joined nose to nose with the lander, or on its own with the nose up
        const {command,cabin}=a.craft.parts,k=only==='capsule'?1.9:1
        for(const o of [command,cabin]){o.rotation.x=stack?Math.PI:0;o.position.y=stack?1.92:only==='capsule'?-1.4:-.4;o.scale.setScalar(k)}
      }
      if(a.m.craft==='changereturn')a.craft.parts.cabin.position.y=only==='capsule'?-1.3:0
      const share=n.floats||chutes?.12:only==='lander'||only==='ascent'?.1:n.orbiting?.075:.095
      set(a.craft.group,p,ahead,share,n.floats?.25:0)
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
      if(n.dust>.01){set(a.dust,p,p.clone().normalize(),.1+.14*n.dust,.02);a.dust.material.opacity=n.dust*.45}
    }
    if(n.base){set(a.rest,n.base.p,n.base.ahead,.1)}
    if(n.ship&&a.ship)set(a.ship,n.ship.p,n.ship.ahead,.07)
    if(n.rover){const o=n.phase.id==='walk'?a.person:a.rover||a.person;set(o,n.rover.p,n.rover.ahead,n.phase.id==='walk'?.075:.075,0,n.rover.up)}
    if(n.boom){const k=(playing.t-n.phase.from)/(n.phase.to-n.phase.from);const up=n.boom.p.clone().normalize();set(a.boom,n.boom.p,up,.012+.03*Math.sqrt(k));a.boom.material.opacity=.95*(1-k)**2;set(a.dust,n.boom.p,up,.02+.09*Math.sqrt(k),.02);a.dust.material.opacity=.7*(1-k)}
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
      const model=spacecraft(m.craft)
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
      if(!playing||near<5)for(const [m,[x,y]] of [...marks].reverse()){dot(x,y,colours[m.g],m.g==='walk'?5.5:4,m===state.mission);hits.push({m,x,y});taken.push([x-5,y-5,x+5,y+5])}
      if(show.names&&!playing)for(const [m,[x,y]] of marks)write(t(m.n).split(',')[0],x,y,{weight:m.g==='walk'||m===state.mission?660:520,colour:m.g==='walk'?'#ffe1a6':'#f1f3f6',size:m.g==='walk'?13.5:12})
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
      const turn=turnNow(),used=new Map()
      for(const m of shown)used.set(m.pad,[...used.get(m.pad)||[],m])
      const pads=Object.entries(data.pads).filter(([id])=>!playing||id===state.mission?.pad).filter(([id])=>used.has(id)||playing)
      const here=[]
      for(const [id,pad] of pads){
        const p=onEarth(...pad.at,turn).multiplyScalar(EARTH_R*1.001).add(EARTH);if(hidden(p,EARTH,EARTH_R*.998))continue
        const q=spot(p);if(q)here.push([id,pad,q])
      }
      here.sort((a,b)=>(b[0]===state.mission?.pad)-(a[0]===state.mission?.pad))
      for(const [id,pad,[x,y]] of here){
        const small=playing&&playing.now.phase.id==='launch'
        if(!small){ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+6,y+5);ctx.lineTo(x-6,y+5);ctx.closePath();ctx.fillStyle=id===state.mission?.pad?'#ffc24a':'#fff';ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(5,8,14,.85)';ctx.stroke()}
        hits.push({pad:id,x,y});if(show.names)write(t(pad.n),x,y+(small?14:0),{size:12.5,weight:600,colour:'#fff'})
      }
      for(const m of shown)if(m.down&&(m===state.mission||state.mode==='earth'&&!playing)){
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
    const m=site.m,at=p=>{const q=onMoon(...p,height(site,p)+2e-6);return spot(q)}
    for(const [lon,lat,size,...name] of m.rim||[]){
      const middle=onMoon(lon,lat),north=new V().crossVectors(new V().crossVectors(Y,middle),middle).negate().normalize(),east=new V().crossVectors(north,middle).normalize(),r=size/2/MOON,points=[]
      for(let i=0;i<=40;i++){const a=i/40*2*Math.PI,q=middle.clone().addScaledVector(east,Math.cos(a)*r).addScaledVector(north,Math.sin(a)*r).normalize(),h=height(site,moonPlace(q));points.push(spot(q.multiplyScalar(h+2e-6)))}
      if(points.some(p=>!p))continue
      const wide=Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]))
      if(wide<9)continue
      ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.setLineDash([3,3]);ctx.lineWidth=1;ctx.strokeStyle='rgba(200,220,255,.75)';ctx.stroke();ctx.setLineDash([])
      if(show.names&&wide>22){const low=points.reduce((a,b)=>b[1]>a[1]?b:a);write(t(name),low[0],low[1]+9,{size:11.5,weight:460,side:'middle',colour:'#cfe0ff'})}
    }
    const list=m.s||[[...m.at,...m.n]]
    list.forEach((s,i)=>{
      const q=at(s.slice(0,2));if(!q)return
      const craft=!i&&show.craft
      if(!craft)dot(q[0],q[1],i&&/^\d/.test(s[2])?'#ffd36a':'#fff',4)
      if(show.names)write(t(s.slice(2)),q[0],q[1]+(craft?14:0),{size:12.5,weight:600,must:!i,colour:i?'#fff':'#ffe1a6',side:craft?'middle':'right'})
    })
    // A bar for the scale, measured at the middle of the view
    const km=2*camera.D*Math.tan(19*rad)*MOON/H*120,step=[.02,.05,.1,.2,.5,1,2,5,10,20,50,100].find(s=>s>=km*.6)||100,px=step/km*120
    ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(18,H-22);ctx.lineTo(18,H-17);ctx.lineTo(18+px,H-17);ctx.lineTo(18+px,H-22);ctx.stroke()
    write(step<1?step*1000+' m':step+' km',18+px/2,H-31,{side:'middle',must:true,size:12})
  }

  /* Drawing, only while something moves */
  function draw(now){
    frame=0
    if(disposed||!host.isConnected)return
    if(playing){
      const p=playing
      if(p.going){p.t+=Math.min(.1,(now-p.last)/1000)*p.speed;if(p.t>=p.flight.total){p.t=p.flight.total;p.going=false}}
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
    pose(now)
    moveCrowd(now)
    path.forEach(l=>{
      l.visible=show.routes
      const n=l.geometry.attributes.instanceStart.count
      l.material.opacity=l.userData.to<=playing?.t?.55:.85
      l.geometry.instanceCount=!playing?n:clamp(Math.ceil((playing.t-l.userData.from)/(l.userData.to-l.userData.from)*n),0,n)
      if(l.userData.close)l.visible&&=camera.D>.05
    })
    renderer.render(scene,camera)
    labels()
    dirty=false
    if(from||playing?.going||crowd.length&&show.craft&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&host.offsetParent)wake()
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
  let moved=0,gap=0
  const speed=()=>free()&&!playing?clamp((state.mode==='moon'?state.d-1:(state.earthD-EARTH_R)/EARTH_R)*.0032,.00006,.006):.005
  function turn(dx,dy){
    if(free()&&!playing){
      const k=speed()/rad,moonMode=state.mode==='moon',lat=moonMode?'lat':'earthLat',lon=moonMode?'lon':'earthLon'
      state[lon]-=dx*k/Math.max(.25,Math.cos(state[lat]*rad))
      state[lon]=((state[lon]+540)%360)-180
      state[lat]=clamp(state[lat]+dy*k,-88,88)
    }else{hand.yaw-=dx*.006;hand.pitch-=dy*.005;const angle=base?base.up.angleTo(base.dir):1;hand.pitch=clamp(hand.pitch,.06-angle,(state.mode==='journey'&&!playing?2.9:1.5)-angle)}
    wake()
  }
  function zoom(by){
    if(free()&&!playing){
      if(state.mode==='moon')state.d=clamp(1+(state.d-1)/by,1.09,9)
      else state.earthD=clamp(EARTH_R+(state.earthD-EARTH_R)/by,EARTH_R*1.15,26)
    }else hand.zoom=clamp(hand.zoom/by,state.mode==='site'?.08:.25,state.mode==='site'?12:4)
    wake()
  }
  const shift=(dx,dy)=>{if(free()&&!playing)return turn(dx,dy);const k=2*Math.tan(19*rad)/H*hand.zoom,limit=state.mode==='site'?1.6:.8;hand.x=clamp(hand.x-dx*k,-limit,limit);hand.y=clamp(hand.y-dy*k,-limit,limit);wake()}
  surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=pointers.size>1?99:0;gap=0}
  surface.onpointermove=e=>{
    const was=pointers.get(e.pointerId)
    if(!was){const b=surface.getBoundingClientRect();surface.style.cursor=find(e.clientX-b.left,e.clientY-b.top)?'pointer':'grab';return}
    const dx=e.clientX-was[0],dy=e.clientY-was[1]
    pointers.set(e.pointerId,[e.clientX,e.clientY])
    moved+=Math.abs(dx)+Math.abs(dy)
    if(pointers.size===2){
      const [a,b]=[...pointers.values()],wide=Math.hypot(a[0]-b[0],a[1]-b[1])
      if(gap)zoom(wide/gap)
      gap=wide
      shift(dx/2,dy/2)
    }else if(moved>4)(e.shiftKey||e.buttons===2?shift:turn)(dx,dy)
  }
  surface.onpointerup=surface.onpointercancel=e=>{
    pointers.delete(e.pointerId);gap=0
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
  const find=(x,y)=>hits.map(h=>[Math.hypot(h.x-x,h.y-y),h]).filter(h=>h[0]<16).sort((a,b)=>a[0]-b[0])[0]?.[1]

  let turnId=0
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
      api.stop(false)
      state.mission=m
      if(mode==='site'&&!await useSite(m))return
      if(mode==='moon'&&m?.at)Object.assign(state,{lon:m.at[0],lat:clamp(m.at[1],-75,75),d:Math.min(state.d,3)})
      if(mode==='earth'&&m)Object.assign(state,{earthLon:data.pads[m.pad].at[0],earthLat:clamp(data.pads[m.pad].at[1],-60,60)})
      if(actors?.m!==m){clearFlight();if(m&&mode==='site')build(m)}
      state.mode=mode
      gather()
      glide()
    },
    /** Gets a flight ready and starts it. */
    async play(m,at=0,going=true){
      if(m.at&&!await useSite(m))return
      state.mission=m
      api.stop(false)
      build(m)
      padSpot=data.pads[m.pad].at
      state.mode='flight'
      const s=site
      playing={flight:flight(m,data.pads,m.at?p=>height(s,p):undefined),t:at,speed:playing?.speed||1,going,last:performance.now()}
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
    place(){return {state:{...state},t:playing?.t,going:playing?.going}},
    redraw:wake,
    /** Draws one picture at once, for tests and screenshots. */
    still(now=performance.now()){cancelAnimationFrame(frame);frame=0;from=null;draw(now);cancelAnimationFrame(frame);frame=0},
    sleep(){cancelAnimationFrame(frame);frame=0},
    dispose(){disposed=true;cancelAnimationFrame(frame);watch.disconnect();renderer.dispose();renderer.forceContextLoss()}
  }
  size()
  return api
}
