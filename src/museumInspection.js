import * as T from 'three'
import {language} from './i18n.js'
import {planIds,planFor,volumes,auditModel} from './museumStudies.js'

const t=(en,de)=>language==='de'?de:en
const node=(tag,...children)=>{const el=document.createElement(tag);el.append(...children);return el}
const metric=x=>Number(x.toFixed(2))+' m'

// Keep the technical drawing in world coordinates, so it remains at the
// scale of the actual ship when the camera is zoomed, turned or panned.
async function drawing(plan,key){
  const svg=plan.draw[key]({}),[x,y,w,h]=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  const map=await new T.TextureLoader().loadAsync('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ',`<svg width="${w}" height="${h}" `)))
  map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w/10,h/10),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false}))
  mesh.position.set((x+w/2)/10-plan.origin-plan.length/2,-(y+h/2)/10-plan.water,0)
  mesh.renderOrder=999
  return mesh
}
function interior(plan){
  const boxes=volumes(plan),mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),boxes.length)
  const colours=[0x829caa,0xe89c34,0xd95146,0x366494].map(c=>new T.Color(c))
  boxes.forEach(({group},i)=>mesh.setColorAt(i,colours[group]))
  const matrix=new T.Matrix4()
  function place(spacing,show){
    boxes.forEach(({group,x,y,z,l,h,w},i)=>{
      if(show>=0&&show!==group)matrix.makeScale(0,0,0)
      else matrix.makeScale(l,h,w).setPosition(x,y+spacing*plan.length*.038*(1+group),z)
      mesh.setMatrixAt(i,matrix)
    })
    mesh.instanceMatrix.needsUpdate=true
    mesh.computeBoundingSphere()
  }
  return {mesh,place}
}
// The museum can afford finer surface response than a fleet in motion.
// Keep this pass local to the exhibit. Shared sea shaders also run on TV.
function finishShip(ctx){
  const done=new Set()
  for(const root of [...ctx.model,...ctx.stand])root.traverse(o=>{
    const m=o.material
    if(!m?.isShaderMaterial||done.has(m)||m.defines?.LINES)return
    done.add(m)
    const steel=m.uniforms.uLength&&m.uniforms.uScuttles
    if(!steel&&!m.uniforms.uCloth)return
    const finish=steel?`
      float grazing=pow(1.-clamp(dot(n,view),0.,1.),4.);
      if(kind==1)colour+=uHorizon*(.018+.12*grazing)*(.7+.3*grain.z);
      if(kind==3)colour+=uHorizon*.18*grazing;
    `:`
      if(kind==2)colour+=uHorizon*edge*.05*(.75+.25*grain.z);
      if(kind==3)colour+=uHorizon*edge*.16;
      if(kind==4)colour+=c*uHorizon*sqrt(edge)*.19;
      if(kind==6)colour+=mix(c,vec3(1.),edge)*uSunColour*lit*.32*pow(max(dot(n,normalize(uSun+view)),0.),104.);
    `
    m.fragmentShader=m.fragmentShader.replace('  gl_FragColor=vec4(',finish+'  gl_FragColor=vec4(')
    m.needsUpdate=true
  })
}
function section(ctx){
  const uniform={value:new T.Vector4()},plane=new T.Plane()
  ctx.renderer.localClippingEnabled=true
  const materials=new Set()
  for(const root of ctx.model)root.traverse(o=>{if(o.material)for(const m of [o.material].flat())materials.add(m)})
  for(const m of materials){
    if(m.isShaderMaterial){
      if(!m.fragmentShader.includes('vWorld'))continue
      const compile=m.onBeforeCompile
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer)
        shader.uniforms.uMuseumClip=uniform
        shader.fragmentShader='uniform vec4 uMuseumClip;\n'+shader.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,'$& if(dot(vec4(vWorld,1.),uMuseumClip)>0.)discard;')
      }
    }else m.clippingPlanes=[plane]
    m.needsUpdate=true
  }
  return (key,f)=>{
    plane.normal.set(0,0,0)
    if(key)plane.normal[key]=-1
    plane.constant=key?T.MathUtils.lerp(ctx.box.min[key],ctx.box.max[key],f):1
    uniform.value.set(-plane.normal.x,-plane.normal.y,-plane.normal.z,-plane.constant)
  }
}

// A fixed projection plane through the orbit target also works with animated
// shaders whose rendered vertices differ from their CPU-side positions.
function ruler(ctx){
  const {controls,camera,host,scale}=ctx
  controls.autoRotate=false
  const tip=t('Pick two points · projected distance','Zwei Punkte wählen · projizierter Abstand')
  const output=node('output',tip),close=node('button',t('Done','Fertig')),line=node('i'),layer=node('div',output,close,line)
  layer.className='museumRuler';host.append(layer)
  close.onclick=()=>layer.remove()
  const ray=new T.Raycaster(),plane=new T.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new T.Vector3()),controls.target)
  let a
  layer.onpointerdown=e=>{
    if(e.target===close)return
    const r=layer.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
    ray.setFromCamera({x:x/r.width*2-1,y:1-y/r.height*2},camera)
    const p=ray.ray.intersectPlane(plane,new T.Vector3())
    if(!p)return
    if(!a){
      a={x,y,p};output.textContent=tip
      Object.assign(line.style,{left:x+'px',top:y+'px',width:'1px'})
    }else{
      line.style.width=Math.hypot(x-a.x,y-a.y)+'px'
      line.style.transform='rotate('+Math.atan2(y-a.y,x-a.x)+'rad)'
      output.textContent='≈ '+metric(p.distanceTo(a.p)*scale)
      a=null
    }
  }
  return layer
}

export function inspectStage(stage,{id,expected,accuracy=0,drive}={}){
  const ctx=stage.inspection
  if(!ctx||ctx.attached)return
  ctx.attached=true
  if(ctx.marine)finishShip(ctx)
  const {host,scene,model,stand,u,sun,request,scale}=ctx
  const body=node('div'),menu=node('details',node('summary',t('Inspect','Untersuchen')),body)
  menu.className='museumInspect';host.append(menu)
  function select(title,items,change){
    const el=node('select',...Object.entries(items).map(([v,name])=>new Option(name,v)))
    el.onchange=()=>{const result=change(el.value);request();return result}
    body.append(node('label',title,el))
    return el
  }
  function range(title,value,change,min=0,max=100,step=1){
    const el=Object.assign(node('input'),{type:'range',min,max,step,value})
    el.oninput=()=>{change(+el.value);request()}
    body.append(node('label',title,el))
    return el
  }
  const span=ctx.box.getSize(new T.Vector3()).multiplyScalar(scale),length=ctx.length||span.x,beam=ctx.beam||span.z
  const study=ctx.study?.()||{},issues=auditModel({length,beam,expected,...study,weapons:ctx.arms})
  const bores=[...new Set(study.mounts?.map(m=>m.bore).filter(Boolean))].sort((a,b)=>b-a)
  const labels=[t('Illustrative','Illustrativ'),t('Documented dimensions','Dokumentierte Maße'),t('Measured reference','Vermessene Vorlage')]
  body.append(node('strong',labels[accuracy]),node('span',t('Length · Width · Height','Länge · Breite · Höhe')),node('span','≈ '+[length,beam,span.y].map(metric).join(' × ')))
  if(bores.length)body.append(node('span',t('Bore','Kaliber')+' · '+bores.join(' / ')+' mm'))
  const issue={extent:t('position','Position'),size:t('dimensions','Maße'),overlap:t('overlap','Überlagerung'),support:t('support','Auflage'),battery:t('armament','Bewaffnung')}
  if(issues.length)body.append(node('span',t('Check','Prüfen')+' · '+issues.map(i=>issue[i]).join(', ')))
  let layer,cut,plate,inside,serial=0,gone=false
  const measure=node('button',t('Measure distance','Abstand messen'))
  measure.onclick=()=>{menu.open=false;layer=ruler(ctx)}
  body.append(measure)
  const original=stand.map(o=>o.visible),base=model.map(o=>o.visible)
  const background=host.style.background
  const show=()=>{
    host.style.background=environment.value==='studio'?'radial-gradient(ellipse at 50% 35%,#d1e1ea,#718797 110%)':background
    stand.forEach((o,i)=>o.visible=original[i]&&environment.value==='stand'&&!inside?.mesh.visible)
    model.forEach((o,i)=>o.visible=base[i]&&(!inside?.mesh.visible||rooms.value==='layers'))
    request()
  }
  const environment=select(t('Display','Ansicht'),{stand:t('Exhibit','Ausstellung'),alone:t('Isolated','Freigestellt'),studio:t('Studio','Studio')},show)
  const daylight=u?.uSunColour.value.clone()||sun.color.clone(),sky=u?.uHorizon.value.clone()
  select(t('Light','Licht'),{day:t('Daylight','Tageslicht'),warm:t('Warm','Warm'),tech:t('Technical','Technisch')},key=>{
    const v=key==='warm'?[1.22,.84,.54]:key==='tech'?[.96,1.08,1.23]:[1,1,1]
    if(u){
      u.uSunColour.value.copy(daylight).multiply(new T.Vector3(...v))
      u.uHorizon.value.copy(sky).multiplyScalar(key==='tech'?1.45:1)
    }else sun.color.copy(daylight).multiply(new T.Color(...v))
  })
  if(ctx.canDrive&&drive){
    const label=node('span')
    const pace=n=>{label.textContent=t('Speed','Tempo')+' · '+n+'×';stage.setSpeed(n)}
    pace(1);range(label,1,pace,.25,3,.25)
  }
  if(stage.finds?.restore){
    const restore=range(t('Surviving material → restored','Erhalten → ergänzt'),100,n=>{
      ctx.resetFinds?.()
      stage.finds.restore(n/100)
    })
    ctx.resetRestore=()=>{restore.value=100}
  }
  const applyCut=()=>{cut??=section(ctx);cut(axis.value,+position.value/100);position.parentElement.hidden=!axis.value}
  const axis=select(t('Section','Schnitt'),{'':t('None','Aus'),z:t('Longitudinal','Längs'),x:t('Transverse','Quer'),y:t('Horizontal','Horizontal')},applyCut)
  const position=range(t('Cut plane','Schnittebene'),50,applyCut)
  position.parentElement.hidden=true
  const release=m=>{if(m){scene.remove(m);m.material.map?.dispose();m.material.dispose();m.geometry.dispose();m.dispose?.()}}
  let rooms
  if(Object.hasOwn(planIds,id)){
    let pending
    const load=()=>pending??=planFor(id)
    const warn=()=>{if(!gone)body.append(node('span',t('Drawing unavailable','Plan nicht verfügbar')))}
    const overlay=select(t('Plan overlay','Plan einblenden'),{'':t('None','Aus'),side:t('Profile','Seitenansicht'),long:t('Cutaway','Längsschnitt')},async key=>{
      const token=++serial
      release(plate);plate=null
      opacity.parentElement.hidden=!key
      if(!key)return
      try{
        const mesh=await drawing(await load(),key)
        if(gone||serial!==token)return release(mesh)
        plate=mesh;plate.material.opacity=+opacity.value/100;scene.add(plate);stage.view(0,0,.98)
      }catch{warn()}
    })
    const opacity=range(t('Opacity','Deckkraft'),64,n=>{if(plate)plate.material.opacity=n/100})
    opacity.parentElement.hidden=true
    const items={off:t('Off','Aus'),layers:t('Explode','Zerlegen'),all:t('Interior','Innenraum'),space:t('Rooms','Räume'),plant:t('Machinery','Maschinen'),ammo:t('Magazines','Magazine'),armour:t('Armour','Panzerung')}
    if(['titanic','mauretania'].includes(id)){delete items.ammo;delete items.armour}
    const spread=()=>inside?.place(+gap.value/100,['space','plant','ammo','armour'].indexOf(rooms.value))
    rooms=select(t('Schematic','Schema'),items,async key=>{
      gap.parentElement.hidden=key==='off'
      if(key!=='off'&&!inside){
        try{
          const plan=await load()
          if(gone||rooms.value!==key)return
          if(!inside){inside=interior(plan);scene.add(inside.mesh)}
        }catch{return warn()}
      }
      if(inside)inside.mesh.visible=key!=='off'
      if(key!=='off'){
        if(overlay.value){overlay.value='';overlay.onchange()}
        spread();stage.view(10,12,.76)
      }
      show()
    })
    const gap=range(t('Separation','Abstand'),65,spread)
    gap.parentElement.hidden=true
    body.append(node('small',t('Redrawn plans may show another refit. Room widths and armour positions are schematic.','Nachgezeichnete Pläne können einen anderen Bauzustand zeigen. Raumbreiten und Panzerlage sind schematisch.')))
  }
  const dispose=stage.dispose
  stage.dispose=()=>{gone=true;host.style.background=background;release(plate);release(inside?.mesh);layer?.remove();menu.remove();dispose()}
}
