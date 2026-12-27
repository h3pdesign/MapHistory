import {language,t,onLanguage} from './i18n.js'
import * as T from 'three'
import {dragMoves,trackpad} from './trackpad.js'
import {drawSymbol} from './symbols.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { makeTerrain, hitGrid } from './terrain.js'
import { geographic, distance } from './geo.js'

const $ = id => document.getElementById(id)
const metres = m => m >= 1000 ? +(m/1000).toFixed(2)+' km' : Math.round(m)+' m'

function dispose(root) {
  root.traverse(node => {
    node.geometry?.dispose()
    for (const mat of [node.material].flat()) {
      if (!mat) continue
      for (const prop of Object.values(mat)) if (prop?.isTexture) prop.dispose()
      mat.dispose()
    }
  })
  root.removeFromParent()
}

export async function readModel(file) {
  const format=file.name.split('.').pop().toLowerCase()
  let object
  if (format==='glb' || format==='gltf') {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
    const manager = new T.LoadingManager()
    manager.setURLModifier(url => {
      if (!/^(blob:|data:)/i.test(url)) throw Error('Use GLB or glTF with embedded resources.')
      return url
    })
    object=(await new GLTFLoader(manager).parseAsync(await file.arrayBuffer(),'')).scene
  } else if (format==='obj') {
    const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js')
    object = new OBJLoader().parse(await file.text())
  } else {
    let loader
    if (format==='stl') loader = new (await import('three/addons/loaders/STLLoader.js')).STLLoader()
    else if (format==='ply') loader = new (await import('three/addons/loaders/PLYLoader.js')).PLYLoader()
    else throw Error('Select GLB, embedded glTF, OBJ, STL or PLY.')
    const geom=loader.parse(await file.arrayBuffer())
    if (!geom.attributes.normal) geom.computeVertexNormals()
    const colors=!!geom.attributes.color
    object=new T.Mesh(geom,new T.MeshStandardMaterial({color:colors?0xffffff:0xe9ded0,vertexColors:colors,side:T.DoubleSide}))
  }
  const box=new T.Box3().setFromObject(object)
  const size=box.getSize(new T.Vector3())
  const span=Math.max(size.x,size.y,size.z)
  if (!Number.isFinite(span) || span<=0) throw Error('This model has no usable geometry.')
  const group = new T.Group()
  group.add(object)
  return { group, name:file.name, span, angle:0, zUp:format==='stl' }
}

export function viewer(editPin,openSites) {
  const host=$('view')
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  const canvas=renderer.domElement
  onLanguage(()=>canvas.setAttribute('aria-label',t('Interactive terrain')))
  host.prepend(canvas)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,100000)
  const controls=new OrbitControls(camera,canvas)
  controls.maxPolarAngle=Math.PI*.48
  controls.minPolarAngle=.001
  controls.screenSpacePanning=true
  controls.minZoom=.35
  controls.maxZoom=80
  const sun=new T.DirectionalLight(0xfff6df,2.1)
  sun.position.set(-5,9,-3)
  scene.add(sun,new T.HemisphereLight(0xffffff,0xaaa996,1.8))
  const settings={flat:false,tool:'pan',opacity:.75,gain:15,shade:true,contours:false}
  let terrain,d,span,unit=1,pending=false,hover,down,dirty=false
  const models=[], pins=[], measure=[]
  const raycaster=new T.Raycaster()
  const line=document.createElementNS('http://www.w3.org/2000/svg','svg')
  line.style.cssText='position:absolute;width:100%;height:100%'
  line.innerHTML='<line stroke="#124535" stroke-width="4"/><line stroke="white" stroke-width="2" stroke-dasharray="6 4"/>'
  $('markers').append(line)
  function request(redraw=true) {
    if(redraw) dirty=true
    if (!pending) { pending=true; requestAnimationFrame(render) }
  }
  function fit() {
    const w=host.clientWidth,h=host.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
    renderer.setSize(w,h,false)
    if (!d) return
    const width=settings.flat?d.width:d.width*.88+d.depth*.47
    const depth=settings.flat?d.depth:(d.width*.47+d.depth*.88)*.625+Math.max(span*.06,(d.max-d.min)*settings.gain*.65)
    unit=Math.max(width/(w*.89),depth/(h*.77))
    Object.assign(camera,{left:-w*unit/2,right:w*unit/2,top:h*unit/2,bottom:-h*unit/2,near:span*.001,far:span*15})
    camera.updateProjectionMatrix()
    request()
  }
  new ResizeObserver(()=>{fit();if(settings.divide!=null)update()}).observe(host)
  controls.addEventListener('change',request)
  function aim(angle,polar) {
    camera.position.setFromSphericalCoords(span*5,polar,angle).add(controls.target)
    controls.update()
    request()
  }
  function reset() {
    if (!d) return
    controls.target.set(0,settings.flat?0:Math.max(span*.016,(d.max-d.min)*settings.gain*.45-span*.03),0)
    controls.maxTargetRadius=span*1.6
    camera.zoom=1
    fit()
    aim(settings.flat?0:.49,settings.flat?.001:.90)
  }
  function zoom(factor) {
    camera.zoom=T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom)
    camera.updateProjectionMatrix()
    request()
  }
  trackpad(canvas,{
    zoom,
    swipe(dx,dy){
      if(!d)return
      if(settings.flat)return controls.pan(dx,dy)
      const radians=Math.PI/host.clientHeight
      if(dx)controls.rotateLeft(dx*radians)
      if(dy)controls.rotateUp(dy*radians)
    },
    rotate(degrees){
      if(d&&!settings.flat)controls.rotateLeft(-degrees*Math.PI/180)
    }
  })
  $('plus').onclick=()=>zoom(1.3)
  $('minus').onclick=()=>zoom(1/1.3)
  $('reset').onclick=reset
  $('compass').onclick=()=>aim(0,controls.getPolarAngle())
  $('flat').onclick=()=>flat(!settings.flat)
  function flat(value) {
    settings.flat=value
    $('flat').textContent=value?'3D':'2D'
    controls.enableRotate=!value
    tool('pan')
    update()
    reset()
  }
  function tool(name) {
    if(name==='orbit' && settings.flat) return flat(false)
    settings.tool=name
    dragMoves(controls,name!=='orbit')
    document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===name))
    canvas.classList.toggle('placing',['measure','pin','place'].includes(name))
    hint()
  }
  onLanguage(hint)
  function hint(){
    const message={pin:'Click the terrain to drop a pin',place:'Click the terrain to place the model',
      measure:measure.length===2?metres(distance(...measure.map(p=>p.coord)))+' · '+t('Click to start again'):
        measure.length?'Choose the end point':'Choose the start point'}[settings.tool]
    $('hint').textContent=t(message||'')
    $('hint').hidden=!message
  }
  document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>tool(b.dataset.tool))
  function readAt(u,v) {
    const i=Math.round((d.nx-1)*u),j=Math.round((d.ny-1)*v)
    return {u,v,coord:geographic(d.bounds,u,v),z:d.values[j*d.nx+i]}
  }
  function pick(e) {
    const rect=canvas.getBoundingClientRect()
    raycaster.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera)
    const hit=hitGrid(terrain.mesh,d,raycaster.ray)
    return hit && readAt(...hit)
  }
  function position(p) {
    // Match the exact diagonal and barycentric weights of PlaneGeometry.
    const col=p.u*(d.nx-1),row=p.v*(d.ny-1)
    const i=Math.min(Math.floor(col),d.nx-2),j=Math.min(Math.floor(row),d.ny-2)
    const a=col-i,b=row-j,k=j*d.nx+i
    const y=n=>terrain.mesh.geometry.attributes.position.getY(n)
    const h=a+b<=1 ? y(k)*(1-a-b)+y(k+1)*a+y(k+d.nx)*b :
      y(k+1)*(1-b)+y(k+d.nx)*(1-a)+y(k+d.nx+1)*(a+b-1)
    return new T.Vector3((p.u-.5)*d.width,settings.flat?0:(h-d.min)*settings.gain,(p.v-.5)*d.depth)
  }
  const dots=$('dots')
  const ctx=dots.getContext('2d')
  let sites=[], clusters=[], selected=null
  function setSites(list,focus=null) {
    selected=focus
    sites=list
    for(const s of sites) {
      const [w,south,e,n]=d.bounds
      s.u=(s.lon-w)/(e-w)
      s.v=(n-s.lat)/(n-south)
    }
    if (focus) {
      const target=position(focus)
      camera.position.add(target).sub(controls.target)
      controls.target.copy(target)
      camera.zoom=Math.max(camera.zoom,5)
      camera.updateProjectionMatrix()
      controls.update()
    }
    request()
  }
  function drawSites(w,h) {
    const ratio=renderer.getPixelRatio()
    if(dots.width!==Math.round(w*ratio)||dots.height!==Math.round(h*ratio)){
      dots.width=Math.round(w*ratio)
      dots.height=Math.round(h*ratio)
    }
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    const cells=new Map()
    const level=Math.log2(camera.zoom)
    const radius=T.MathUtils.clamp(7.5+2.6*level,7,22)
    const cellSize=Math.max(radius*2.4,52-7*level)
    for(const site of sites) {
      const p=position(site).project(camera)
      const x=(p.x+1)*w/2,y=(1-p.y)*h/2
      if(x<0||x>w||y<0||y>h) continue
      const key=site===selected?'selected':Math.floor(x/cellSize)+','+Math.floor(y/cellSize)
      if(!cells.has(key)) cells.set(key,{x:0,y:0,group:[]})
      const c=cells.get(key)
      c.x+=x
      c.y+=y
      c.group.push(site)
    }
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.font='700 11px system-ui'
    const countRadius=size=>Math.max(radius,9,Math.ceil(ctx.measureText(String(size)).width/2)+3.5)
    clusters=[]
    // Neighbouring cells can place their centroids on the same border.
    // Merge those groups without shifting the separately highlighted site.
    for(const c of cells.values()){
      const size=c.group.length
      c.x/=size
      c.y/=size
      if(c.group[0]===selected)continue
      c.radius=size>1?countRadius(size):radius
      for(let i=clusters.length-1;i>=0;i--){
        const other=clusters[i]
        if((other.x-c.x)**2+(other.y-c.y)**2 >= (other.radius+c.radius+3)**2)continue
        c.group.push(...other.group)
        const fraction=other.group.length/c.group.length
        c.x+=(other.x-c.x)*fraction
        c.y+=(other.y-c.y)*fraction
        c.radius=countRadius(c.group.length)
        clusters.splice(i,1)
        i=clusters.length
      }
      clusters.push(c)
    }
    const focus=cells.get('selected')
    if(focus)clusters.push({...focus,radius:radius+5})
    for(const c of clusters){
      const size=c.group.length
      const active=c.group[0]===selected
      ctx.save()
      ctx.translate(c.x,c.y)
      ctx.strokeStyle='#fff'
      ctx.lineWidth=active?3:1.25
      if(active){
        ctx.beginPath()
        ctx.arc(0,0,c.radius+4,0,2*Math.PI)
        ctx.strokeStyle='#142d26';ctx.stroke()
        ctx.strokeStyle='#fff'
      }
      ctx.beginPath()
      ctx.arc(0,0,c.radius,0,2*Math.PI)
      if(size>1){
        const {shape,color,ring,era}=c.group[0].symbol
        ctx.fillStyle=c.group.every(s=>s.symbol.shape===shape)?color:'#243f39'
        if(c.group.every(s=>s.symbol.era===era))ctx.strokeStyle=ring
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle='#fff'
        ctx.fillText(size,0,.5)
      } else drawSymbol(ctx,c.group[0],c.radius)
      ctx.restore()
    }
  }
  function marker(p, name, list) {
    const el=document.createElement('button')
    el.className='marker'
    el.textContent=name
    Object.assign(p,{el,name})
    list.push(p)
    $('markers').append(el)
    el.onclick=()=>list===pins?editPin(p):clearMeasure()
    request()
  }
  function clearMeasure() {
    measure.splice(0).forEach(p=>p.el.remove())
    hint()
    request()
  }
  canvas.onpointerdown=e=>{down=e.isPrimary && [e.clientX,e.clientY]}
  canvas.onpointermove=e=>{hover=e;request(false)}
  canvas.onpointerleave=()=>{hover=null;request(false)}
  canvas.onclick=e=>{
    if (!terrain || !down || Math.hypot(e.clientX-down[0],e.clientY-down[1])>5) return
    if(settings.tool==='orbit'||settings.tool==='pan') {
      const rect=canvas.getBoundingClientRect()
      const c=clusters.findLast(c=>Math.hypot(e.clientX-rect.left-c.x,e.clientY-rect.top-c.y)<=c.radius+4)
      if(c) openSites(c.group)
      return
    }
    const p=pick(e)
    if (!p) return
    if (settings.tool==='pin') marker(p,t('Pin')+' '+(pins.length+1),pins)
    if (settings.tool==='measure') {
      if (measure.length===2) clearMeasure()
      marker(p,measure.length?'B':'A',measure)
      hint()
    }
    if (settings.tool==='place') {
      settings.selected.point=p
      update()
      tool('pan')
    }
  }
  function render() {
    pending=false
    if (!terrain) return
    if(dirty) {
      renderer.render(scene,camera)
      drawSites(host.clientWidth,host.clientHeight)
    }
    dirty=false
    const w=host.clientWidth,h=host.clientHeight
    const flip=controls.getAzimuthalAngle()
    $('needle').style.transform='rotate('+flip+'rad)'
    const mpp=unit/camera.zoom
    const k=10**Math.floor(Math.log10(mpp*95))
    const length=[5,2,1].find(n=>n*k<=mpp*95)*k
    $('scale').style.width=length/mpp+'px'
    $('scale').innerHTML='<span>'+metres(length)+'</span>'
    const point=(hover && pick(hover)) || readAt(.5,.5)
    const [lon,lat]=point.coord
    $('coords').textContent=Math.abs(lat).toFixed(4)+'° '+(lat<0?'S':'N')+'   '+Math.abs(lon).toFixed(4)+'° '+(lon<0?'W':language==='de'?'O':'E')
    $('alt').textContent=Number.isFinite(point.z)?Math.round(point.z)+' m':'—'
    line.style.display=measure.length===2?'block':'none'
    for (const p of [...pins,...measure]) {
      const pos=position(p).project(camera)
      const x=(pos.x+1)*w/2,y=(1-pos.y)*h/2
      p.el.style.left=x+'px'
      p.el.style.top=y+'px'
      if (measure.includes(p)) for (const l of line.children) {
        const idx=measure.indexOf(p)+1
        l.setAttribute('x'+idx,x)
        l.setAttribute('y'+idx,y)
      }
    }
  }
  function update() {
    // The dividing line is kept as a share of the width, the shader wants pixels.
    terrain?.update({...settings,split:settings.divide==null?-1:settings.divide*renderer.domElement.width})
    for (const m of models) {
      m.group.position.copy(position(m.point))
      m.group.visible=!settings.flat && !m.hidden
    }
    request()
  }
  function arrange(m) {
    const obj=m.group.children[0]
    obj.position.set(0,0,0)
    obj.rotation.x=m.zUp?-Math.PI/2:0
    const box=new T.Box3().setFromObject(obj,true)
    obj.position.copy(box.getCenter(new T.Vector3())).negate()
    obj.position.y=-box.min.y
    m.group.scale.setScalar(m.size/m.span)
    m.group.rotation.y=-m.angle*Math.PI/180
    update()
  }
  // Brings a place to the middle, for the sights of a landscape.
  function look([lon,lat],near=4) {
    if(!d) return
    const [w,s,e,n]=d.bounds
    const target=position({u:(lon-w)/(e-w),v:(n-lat)/(n-s)})
    camera.position.add(target).sub(controls.target)
    controls.target.copy(target)
    camera.zoom=near
    camera.updateProjectionMatrix()
    controls.update()
    request()
  }
  function removeModel(m) {
    dispose(m.group)
    models.splice(models.indexOf(m),1)
    if (settings.selected===m) {
      settings.selected=null
      tool('pan')
    }
    request()
  }
  function setDEM(data) {
    const next=makeTerrain(data)
    if (terrain) {
      terrain.setImage(null)
      terrain.setImage(null,1,'modern')
      for (const obj of [terrain.mesh,terrain.rim,terrain.shadow]) dispose(obj)
    }
    pins.splice(0).forEach(p=>p.el.remove())
    clearMeasure()
    models.slice().forEach(removeModel)
    sites=[]
    selected=null
    d=data
    span=Math.max(d.width,d.depth)
    terrain=next
    scene.add(terrain.mesh,terrain.rim,terrain.shadow)
    flat(false)
    return terrain.interval
  }
  function addModel(m) {
    if (settings.flat) flat(false)
    models.push(m)
    m.point=readAt(.5,.5)
    m.size=span*.15
    scene.add(m.group)
    arrange(m)
  }
  function setImage(image,layer) {
    terrain.setImage(image,Math.min(8,renderer.capabilities.getMaxAnisotropy()),layer)
    request()
  }
  tool('pan')
  return { setDEM,setSites,setImage,look,settings,update,request,reset,tool,models,addModel,removeModel,arrange,pins,measure,clearMeasure }
}
