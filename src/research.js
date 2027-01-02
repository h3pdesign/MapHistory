import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createElement,ArrowLeft,FolderOpen,Download,Plus,Minus,Maximize,ChevronLeft,ChevronRight,Play,Pause,X} from 'lucide'
import {language,t,onLanguage,languageButton,translateTemplate} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import de from './research.de.json' with {type:'json'}
import {readDEM,readDetail} from './geo.js'
import {makeTerrain} from './terrain.js'
import {createSurface,fromGrid,sideMaterial} from './relief.js'
import {dragMoves,trackpad} from './trackpad.js'
import {download,demCredit} from './export.js'
import {groups,bases,coarse,parseCSV,toCSV,fromRegister,fromCatalogue,fromAtlas,readAtlas,selectSites,temporalSum,weightClass,classes,niceStep} from './researchData.js'
import {studyRegions} from './regions.js'
import {tone,onTone,tonePicker} from './battles/tones.js'
import './research.css'
import {fetch} from './files.js'

const tr=s=>language==='de'&&Object.hasOwn(de,s)?de[s]:t(s)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
const link=(url,text)=>/^https:\/\//.test(url||'')?`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`:esc(text)
const num=(n,digits=0)=>n.toLocaleString(language,{minimumFractionDigits:digits,maximumFractionDigits:digits})
const year=y=>Math.abs(y)+' '+(y<0?t('BCE'):t('CE'))
const span=([a,b])=>a<0&&b<0?`${-a}–${-b} ${t('BCE')}`:year(a)+' – '+year(b)

const naming=f=>f.name.split(' · ').map(tr).join(' · ')

// Study regions of the ArchaeoScape catalogue.
const registers=[{id:'aarhus',name:'Aarhus'},{id:'bryrup',name:'Bryrup'}]
// Colour repeats the symbol shape. Validated for colour vision deficiency.
const colours={Burial:'#eb6834',Settlement:'#2a78d6',Ritual:'#1baf7a','Stray finds':'#5f6368','Other or unspecified':'#80868b'}
const tint=[.22,.55,.95]
const evidence={
  direct_material:['#191919','','Direct material evidence'],
  context_association:['#191919','8 3','Context association'],
  statistical_similarity:['#5f6368','6 4','Statistical similarity (modelled)'],
  modelled_accessibility:['#5f6368','2 3','Accessibility (modelled)'],
  modelled_visibility:['#5f6368','9 3 2 3','Visibility (modelled)'],
  hypothetical:['#8a8f94','1 4','Hypothetical']
}
const outline={
  Burial:r=>`M0 ${-r*1.2}L${r*1.12} ${r*.8}H${-r*1.12}Z`,
  Settlement:r=>`M${-r*.9} ${-r*.9}H${r*.9}V${r*.9}H${-r*.9}Z`,
  Ritual:r=>`M0 ${-r*1.3}L${r*1.3} 0L0 ${r*1.3}L${-r*1.3} 0Z`,
  'Stray finds':r=>{const a=r*1.05,b=r*.38;return `M${-b} ${-a}H${b}V${-b}H${a}V${b}H${b}V${a}H${-b}V${b}H${-a}V${-b}H${-b}Z`},
  'Other or unspecified':r=>`M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`
}
const font='font-family="Inter Variable, Inter, Helvetica, Arial, sans-serif"'
// The outline shows how a site is dated: black if measured, broken if only assumed from its type.
function symbol(group,r,level,basis) {
  const assumed=basis===bases[2],measured=basis===bases[0],colour=colours[group],edge=outline[group](assumed?r*1.1:r)
  // A white base separates overlapping symbols and keeps tints independent of the relief.
  return `<path d="${edge}" fill="#fff" fill-opacity=".85" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>`+
    `<path d="${assumed?outline[group](r*.5):edge}" fill="${colour}" fill-opacity="${tint[level]}"/>`+
    `<path d="${edge}" fill="none" stroke="${measured?'#191919':colour}" stroke-width="1.2"${assumed?' stroke-dasharray="2 1.5"':''}/>`
}
const vagueRing=r=>`<circle r="${r+3.5}" fill="none" stroke="#191919" stroke-width=".9" stroke-dasharray="1.5 2"/>`
const glyph=(inner,w=18)=>`<svg class="glyph" width="${w}" height="18" viewBox="${-w/2} -9 ${w} 18" aria-hidden="true">${inner}</svg>`

function loadImage(url) {
  const img=new Image()
  img.src=url
  return img.decode().then(()=>img)
}

// Neutral relief for thematic mapping, lit from the north-west at 45°.
const reliefFactor=6
function rampColour(f) {
  const ramp=tone.land,x=T.MathUtils.clamp(f,0,1)*(ramp.length-1),i=Math.min(ramp.length-2,Math.floor(x))
  return ramp[i].map((v,k)=>v+(ramp[i+1][k]-v)*(x-i))
}
// Quarries and single peaks should not use up the scale.
function elevationRange(model) {
  if(model.elevations)return model.elevations
  const sample=[],{values}=model.grid,step=Math.max(1,Math.floor(values.length/20000))
  for(let i=0;i<values.length;i+=step)if(Number.isFinite(values[i])&&!(model.coastal&&values[i]<=.3))sample.push(values[i])
  sample.sort((a,b)=>a-b)
  const at=q=>sample[Math.floor(q*(sample.length-1))]??0
  const low=Math.round(at(.01)),high=Math.max(low+1,Math.round(at(.99)))
  return model.elevations=[low,high]
}
async function basemap(model,contours,tinted) {
  const {grid,width,depth}=model
  if(!grid)return null
  const scale=1600/Math.max(width,depth)
  const w=Math.max(2,Math.round(width*scale)),h=Math.max(2,Math.round(depth*scale))
  const canvas=document.createElement('canvas')
  Object.assign(canvas,{width:w,height:h})
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  let shade
  if(model.shade){
    ctx.drawImage(await loadImage(model.shade),0,0,w,h)
    shade=ctx.getImageData(0,0,w,h).data
  }
  const {values,nx,ny,min}=grid
  const z=new Float32Array(w*h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const c=Math.min(nx-1,Math.max(0,(x+.5)/w*nx-.5)),r=Math.min(ny-1,Math.max(0,(y+.5)/h*ny-.5))
    const i=Math.min(nx-2,Math.floor(c)),j=Math.min(ny-2,Math.floor(r)),a=c-i,b=r-j,k=j*nx+i
    z[y*w+x]=(values[k]*(1-a)+values[k+1]*a)*(1-b)+(values[k+nx]*(1-a)+values[k+nx+1]*a)*b
  }
  const image=ctx.createImageData(w,h),out=image.data
  const cell=2*width/w
  const step=contours?contourStep(model):0,[low,high]=elevationRange(model)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=y*w+x,v=z[k]
    let rgb=[255,255,255]
    if(Number.isFinite(v)){
      const west=z[x?k-1:k],east=z[x<w-1?k+1:k],north=z[y?k-w:k],south=z[y<h-1?k+w:k]
      if(model.coastal&&v<=.3)rgb=[218,227,233]
      else{
        let light
        if(shade)light=(shade[k*4]*.3+shade[k*4+1]*.59+shade[k*4+2]*.11)/190
        else{
          const p=((east-west)||0)/cell*reliefFactor,q=((south-north)||0)/cell*reliefFactor
          light=(1+(p+q)*.7071)/Math.sqrt(1+p*p+q*q)/1.0
          light=.5+.5*light/1.4142*1.2
        }
        const g=Math.round(255*Math.min(1,Math.max(.62,.52+.45*light)))
        rgb=tinted?rampColour((v-low)/(high-low)).map(c=>Math.round(Math.min(255,c*(.42+.6*g/242)))):[g,g,Math.round(g*.985)]
      }
      if(step&&!(model.coastal&&v<=.3)){
        const line=Math.floor(v/step)
        const other=[east,south].find(n=>Number.isFinite(n)&&Math.floor(n/step)!==line)
        if(other!==undefined){
          const index=Math.max(line,Math.floor(other/step))%5===0
          rgb=rgb.map((n,i)=>Math.round(n*(index?.45:.7)+[128,104,76][i]*(index?.55:.3)))
        }
      }
    }
    out.set([...rgb,255],k*4)
  }
  ctx.putImageData(image,0,0)
  return canvas
}
const contourStep=model=>Math.max(1,niceStep(model.grid.max-Math.max(0,model.grid.min),12))

export function createResearch() {
  const el=document.createElement('dialog')
  el.id='research'
  el.setAttribute('aria-label','Research view')
  const icon=i=>createElement(i).outerHTML
  el.innerHTML=`
    <header>
      <button class="plain" data-id="back" aria-label="Back to Orbiseum" title="Back to Orbiseum">${icon(ArrowLeft)}</button>
      <h1>Research view</h1>
      <select data-id="dataset" aria-label="Dataset"></select>
      <button data-id="open" aria-label="Open data">${icon(FolderOpen)}<span>Open data</span></button>
      <div class="spacer"></div>
      <div class="segmented" role="group" aria-label="Projection"><button data-mode="map" aria-pressed="true">Map</button><button data-mode="terrain" aria-pressed="false">3D terrain</button></div>
      <details class="menu" data-id="exportMenu"><summary aria-label="Export">${icon(Download)}<span>Export</span></summary><div>
        <button data-export="svg">Figure · SVG</button><button data-export="png">Figure · PNG, 300 dpi</button><button data-export="csv">Filtered sites · CSV</button><button data-export="gpkg">Research database · GeoPackage</button></div></details>
    </header>
    <aside class="controls" aria-label="Map content">
      <section><h2>Sites</h2><div data-id="groups"></div>
        <div data-id="spanBox"><label for="researchSpan">Longest dating interval</label>
        <select id="researchSpan" data-id="span"><option value="500">500 years</option><option value="1000">1,000 years</option><option value="1500">1,500 years</option><option value="2500" selected>2,500 years</option></select></div>
        <p class="count" data-id="count" role="status"></p></section>
      <section data-id="basisBox"><h2>Dating basis</h2><div data-id="bases"></div></section>
      <section data-id="qualityBox"><h2>Data quality</h2><label class="check" data-id="vagueBox"><input type="checkbox" data-id="vague" checked><i data-id="vagueKey"></i>Location only ± 5 km or worse<span data-id="vagueCount"></span></label>
        <label class="check" data-id="restrictedBox"><input type="checkbox" data-id="restricted">Restricted sources<span data-id="restrictedCount"></span></label></section>
      <section data-id="weights"><h2 data-id="weightTitle"></h2><div data-id="weightKey"></div></section>
      <section data-id="networkBox"><h2>Network</h2>
        <select data-id="network" aria-label="Network"></select>
        <div data-id="networkOptions"><label for="researchP">Minimum probability <output data-id="threshold"></output></label>
        <input id="researchP" data-id="p" type="range" min="0" max="0.95" step="0.05" value="0.25">
        <div data-id="edgeKey"></div>
        <div data-id="measureBox"><label for="researchSize">Symbol size</label><select id="researchSize" data-id="size"><option value="">Uniform</option><option value="degree">Degree</option><option value="betweenness">Betweenness</option></select></div></div></section>
      <section data-id="pathBox"><h2>Least-cost paths</h2><select data-id="paths" aria-label="Least-cost paths"></select><p>Select a site to see its paths.</p></section>
      <section data-id="terrainBox"><h2>Terrain</h2>
        <label class="check"><input type="checkbox" data-id="tinted" checked>Elevation tints</label><div data-id="tintKey"></div>
        <label class="check"><input type="checkbox" data-id="contours">Contour lines<span data-id="interval"></span></label>
        <div data-id="waterBox"><label for="researchWater">Water level scenario</label><select id="researchWater" data-id="water"></select></div>
        <div data-id="gainBox" hidden><label for="researchGain">Vertical exaggeration <output data-id="gainValue"></output></label><input id="researchGain" data-id="gain" type="range" min="1" max="20" step="1" value="6"></div></section>
      <section data-id="locatorBox"><h2>Location</h2><div data-id="locator"></div></section>
    </aside>
    <div class="stage" data-id="stage">
      <svg data-id="map" role="application" tabindex="0" aria-label="Map. Drag to pan, scroll to zoom.">
        <defs><clipPath id="researchClip"><rect/></clipPath></defs>
        <g clip-path="url(#researchClip)"><g data-id="base"></g><g data-id="data"></g></g><g data-id="frame"></g></svg>
      <div class="zoom"><button data-id="in" aria-label="Zoom in" title="Zoom in">${icon(Plus)}</button><button data-id="out" aria-label="Zoom out" title="Zoom out">${icon(Minus)}</button><button data-id="reset" aria-label="Reset view" title="Reset view">${icon(Maximize)}</button></div>
      <div class="tip" data-id="tip" hidden></div>
      <div class="notice" data-id="notice" role="status" hidden></div>
    </div>
    <aside class="inspector">
      <div class="tabs" role="tablist"><button role="tab" data-tab="sites">Sites</button><button role="tab" data-tab="results">Summary</button><button role="tab" data-tab="methods">Method</button></div>
      <div data-id="panel" role="tabpanel"></div>
    </aside>
    <footer>
      <div class="time"><button data-id="prev" aria-label="Previous time slice" title="Previous time slice">${icon(ChevronLeft)}</button><button data-id="play"></button><button data-id="next" aria-label="Next time slice" title="Next time slice">${icon(ChevronRight)}</button>
        <strong data-id="slice"></strong><button data-id="whole" aria-pressed="true">Whole period</button><span data-id="chartTitle"></span></div>
      <svg data-id="chart" role="slider" tabindex="0" aria-label="Time slice"></svg>
    </footer>
    <input data-id="file" type="file" multiple hidden accept=".csv,.tif,.tiff,.html">`
  document.body.append(el)
  const $=id=>el.querySelector(`[data-id="${id}"]`)
  const relabel=translateTemplate(el,tr)
  musicButton(el.querySelector('header'))
  languageButton(el.querySelector('header'))

  const records=fetch('./sites.json').then(r=>{if(!r.ok)throw Error('Site index unavailable');return r.json()})
  records.catch(()=>{})
  let model,sites=[],byId=new Map(),slice=-1,selected=null,tab='sites',mode='map',query='',timer,baseCanvas,ticket=0
  const visible=new Set(groups),basis=new Set(bases)
  const view={k:1,x:0,y:0}
  let W=0,H=0,room,box
  let relief

  // Map geometry ------------------------------------------------------------
  const margin={left:74,right:22,top:50,bottom:40}
  function layout() {
    const stage=$('stage')
    W=stage.clientWidth;H=stage.clientHeight
    room={x:margin.left,y:margin.top,w:Math.max(40,W-margin.left-margin.right),h:Math.max(40,H-margin.top-margin.bottom)}
    $('map').setAttribute('viewBox',`0 0 ${W} ${H}`)
    fit()
  }
  // The neat line hugs the mapped area, moves with it and ends at the edge of the stage.
  function fit() {
    box=room
    if(model&&mode==='map'){
      const [left,top]=mapPoint(0,0),[right,bottom]=mapPoint(1,1)
      const x=Math.max(room.x,left),y=Math.max(room.y,top)
      box={x,y,w:Math.min(room.x+room.w,right)-x,h:Math.min(room.y+room.h,bottom)-y}
    }
    const clip=el.querySelector('#researchClip rect')
    for(const [k,v] of Object.entries({x:box.x,y:box.y,width:box.w,height:box.h}))clip.setAttribute(k,v)
  }
  const mpp=()=>1/(Math.min(room.w/model.width,room.h/model.depth)*view.k)
  function limits() {
    const m=mpp()
    // The margin lets the map move by hand even when all of it is visible.
    const lx=Math.max(0,(model.width/m-room.w)/2)+room.w*.4,ly=Math.max(0,(model.depth/m-room.h)/2)+room.h*.4
    view.x=T.MathUtils.clamp(view.x,-lx,lx)
    view.y=T.MathUtils.clamp(view.y,-ly,ly)
  }
  const mapPoint=(u,v)=>{
    const m=mpp()
    return [room.x+room.w/2+view.x+(u-.5)*model.width/m,room.y+room.h/2+view.y+(v-.5)*model.depth/m]
  }
  const unproject=(x,y)=>{
    const m=mpp()
    return [(x-room.x-room.w/2-view.x)*m/model.width+.5,(y-room.y-room.h/2-view.y)*m/model.depth+.5]
  }
  const project=(u,v)=>mode==='map'?mapPoint(u,v):relief.project(u,v)
  const native=(u,v)=>[model.bounds[0]+u*(model.bounds[2]-model.bounds[0]),model.bounds[3]-v*(model.bounds[3]-model.bounds[1])]
  function zoom(factor,cx=box.x+box.w/2,cy=box.y+box.h/2) {
    if(!model)return
    if(mode==='terrain')return relief.zoom(factor)
    const [u,v]=unproject(cx,cy)
    view.k=T.MathUtils.clamp(view.k*factor,1,60)
    const [x,y]=mapPoint(u,v)
    view.x+=cx-x;view.y+=cy-y
    limits()
    draw()
  }
  function reset() {
    Object.assign(view,{k:1,x:0,y:0})
    relief?.reset()
    draw()
  }

  // One WebGL canvas below the symbols shows the relief of the map and the 3D terrain.
  let surface
  try{
    surface=createSurface()
    $('stage').prepend(surface.canvas)
    surface.canvas.addEventListener('webglcontextrestored',()=>{if(relief&&mode==='terrain')relief.request();else draw()})
  }catch{}
  // An atlas brings its own shaded relief and water levels. It keeps the plain image, as do browsers without WebGL 2.
  const plain=()=>!surface||!!model.shade||!!model.water.length
  const mapRatio=()=>Math.min(3,Math.max(1,devicePixelRatio))
  function drawSurface(ratio=mapRatio()) {
    const [x,y,right,bottom]=surface.fit(box,ratio)
    surface.uniforms.interval.value=$('contours').checked?interval():0
    surface.drawMap([...unproject(x,y),...unproject(right,bottom)])
  }
  // Closer views carry a finer contour interval.
  function interval() {
    const step=contourStep(model)
    if(plain()||mode==='terrain'||view.k<2.5)return step
    return Math.min(step,Math.max(5,niceStep(step*12/(view.k<6?2:view.k<14?4:8),12)))
  }

  // 3D uses the same terrain mesh as the main viewer.
  function openRelief() {
    const {renderer,canvas}=surface
    const scene=new T.Scene(),camera=new T.OrthographicCamera()
    const controls=new OrbitControls(camera,$('map'))
    dragMoves(controls)
    Object.assign(controls,{maxTargetRadius:Math.max(model.grid.width,model.grid.depth),minPolarAngle:.001,maxPolarAngle:1.35,minZoom:.5,maxZoom:30})
    const terrain=makeTerrain({...model.grid,coastal:model.coastal,smoothing:1})
    const side=sideMaterial()
    terrain.rim.material.dispose()
    terrain.rim.material=side
    const drape=terrain.mesh.material
    if(!plain())terrain.mesh.material=surface.material
    scene.add(terrain.mesh,terrain.rim,terrain.shadow)
    const {width,depth,nx,ny,min,max}=model.grid
    const size=Math.max(width,depth),foot=size*.036,heights=terrain.mesh.geometry.attributes.position
    const settings={gain:+$('gain').value,shade:false,contours:false,opacity:1,flat:false}
    const phi=.86,theta=.35
    let pending
    const point=new T.Vector3()
    const screen=()=>{point.project(camera);return [box.x+(point.x+1)*box.w/2,box.y+(1-point.y)*box.h/2]}
    // Extent of the whole block on the screen in the opening view.
    function frame() {
      const top=(max-min)*settings.gain,xs=[],ys=[]
      for(const x of [-width/2,width/2])for(const z of [-depth/2,depth/2]){
        xs.push(x*Math.cos(theta)-z*Math.sin(theta))
        for(const y of [-foot,top])ys.push(y*Math.sin(phi)-(x*Math.sin(theta)+z*Math.cos(theta))*Math.cos(phi))
      }
      const [low,high]=[Math.min(...ys),Math.max(...ys)]
      return {w:Math.max(...xs)-Math.min(...xs),h:high-low,middle:(high+low)/2/Math.sin(phi)}
    }
    const self={
      canvas,
      project(u,v){
        const i=T.MathUtils.clamp(Math.round(u*(nx-1)),0,nx-1),j=T.MathUtils.clamp(Math.round(v*(ny-1)),0,ny-1)
        point.set((u-.5)*width,(heights.getY(j*nx+i)-min)*settings.gain,(v-.5)*depth)
        return screen()
      },
      // A point on the lower edge of the block.
      projectFoot(u,v){point.set((u-.5)*width,-foot,(v-.5)*depth);return screen()},
      render(ratio=Math.min(2,devicePixelRatio)){
        surface.fit(box,ratio)
        surface.uniforms.interval.value=$('contours').checked?interval():0
        surface.uniforms.gain.value=settings.gain
        surface.uniforms.top.value=max
        Object.assign(side.uniforms,{gain:{value:settings.gain},base:{value:min},interval:{value:contourStep(model)},foot:{value:foot}})
        renderer.render(scene,camera)
      },
      request(){pending??=requestAnimationFrame(()=>{pending=null;if(relief===self&&mode==='terrain'){self.render();draw()}})},
      resize(){
        const {w,h}=frame(),unit=Math.max(w/Math.max(40,box.w-70),h/Math.max(40,box.h-90))
        Object.assign(camera,{left:-box.w*unit/2,right:box.w*unit/2,top:box.h*unit/2,bottom:-box.h*unit/2,near:size*.01,far:size*15})
        camera.updateProjectionMatrix()
        controls.panSpeed=W/box.w // The camera covers the frame, not the whole element.
        self.request()
      },
      reset(){
        controls.target.set(0,frame().middle,0)
        camera.position.setFromSphericalCoords(size*5,phi,theta).add(controls.target)
        camera.zoom=1
        controls.update()
        self.resize()
      },
      zoom(k){camera.zoom=T.MathUtils.clamp(camera.zoom*k,.5,30);camera.updateProjectionMatrix();self.request()},
      gain(value){settings.gain=value;terrain.update(settings);self.resize()},
      image(source){terrain.setImage(source,Math.min(8,renderer.capabilities.getMaxAnisotropy()));self.request()},
      azimuth:()=>controls.getAzimuthalAngle(),
      rotate:degrees=>controls.rotateLeft(-degrees*Math.PI/180),
      swipe:(dx,dy)=>{controls.rotateLeft(dx*Math.PI/box.h);controls.rotateUp(dy*Math.PI/box.h)},
      show(on){controls.enabled=on},
      dispose(){
        cancelAnimationFrame(pending)
        controls.dispose()
        terrain.setImage(null)
        for(const o of [terrain.mesh,terrain.rim,terrain.shadow])o.geometry.dispose()
        for(const m of [drape,side,terrain.shadow.material])m.dispose()
      }
    }
    controls.addEventListener('change',self.request)
    terrain.update(settings)
    return self
  }
  function setMode(next) {
    if(next==='terrain'){
      if(!model?.grid)return
      try{
        if(!surface)throw Error()
        if(!relief){relief=openRelief();if(plain())relief.image(composite());relief.reset()}
      }catch{notice('Enable WebGL 2 and hardware acceleration to view terrain.');return}
    }
    mode=next
    fit()
    if(next==='terrain')relief.resize()
    relief?.show(next==='terrain')
    $('gainBox').hidden=next!=='terrain'
    for(const b of el.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode)
    draw()
  }

  // Relief with the chosen water scenario on top.
  let waterImage
  function composite() {
    if(!waterImage)return baseCanvas
    const canvas=document.createElement('canvas')
    canvas.width=baseCanvas.width;canvas.height=baseCanvas.height
    const ctx=canvas.getContext('2d')
    ctx.drawImage(baseCanvas,0,0)
    ctx.globalAlpha=.55
    ctx.drawImage(waterImage,0,0,canvas.width,canvas.height)
    return canvas
  }
  async function updateBase() {
    const mine=++ticket,target=model
    if(target.grid&&!plain()){
      const {uniforms}=surface,[low,high]=elevationRange(target)
      uniforms.low.value=low
      uniforms.high.value=high
      // Low country needs a stronger light than hills.
      uniforms.stress.value=reliefFactor*T.MathUtils.clamp((250/(high-low))**.4,.7,1.6)
      uniforms.tinted.value=$('tinted').checked
      tone.land.forEach((c,i)=>uniforms.ramp.value[i].set(...c.map(v=>v/255)))
      keys()
      relief?.request()
      return draw()
    }
    const canvas=await basemap(target,$('contours').checked,$('tinted').checked)
    const level=target.water[$('water').value]
    const water=level?await loadImage(level.png):null
    if(mine!==ticket)return
    baseCanvas=canvas
    keys()
    waterImage=water
    $('base').innerHTML=canvas?`<image preserveAspectRatio="none" href="${composite().toDataURL('image/png')}"/>`:''
    relief?.image(composite())
    draw()
  }

  // Drawing -----------------------------------------------------------------
  const weight=s=>slice<0?null:s.weights[slice]||0
  const basisAt=s=>slice<0?s.basis:s.sliceBasis?.[slice]
  const levelOf=s=>slice<0?2:weightClass(model,weight(s))
  function radius(s) {
    const net=model.networks[$('network').value],measure=$('size').value
    const values=measure&&net?.centrality?.[s.id]?.[measure]
    if(!values)return sites.length>800?3:sites.length>250?4:5
    const own=slice<0?Math.max(...values):values[slice]
    const top=Math.max(1e-9,...Object.values(net.centrality).flatMap(c=>c[measure]))
    return 3+11*Math.sqrt(Math.max(0,own)/top)
  }
  function edges() {
    const net=model.networks[$('network').value]
    if(!net)return []
    const limit=+$('p').value,pairs=new Map()
    for(const e of net.edges){
      const p=slice<0?Math.max(0,...e.p):e.p[slice]||0
      if(!p||p<limit||!byId.has(e.s)||!byId.has(e.t))continue
      const key=[e.s,e.t].sort().join('\u0000')
      if(!pairs.has(key)||pairs.get(key).now<p)pairs.set(key,{...e,now:p})
    }
    return [...pairs.values()]
  }
  // Figures leave out the selection ring.
  function drawData(plain=false) {
    const parts=[]
    const paths=selected&&model.paths[$('paths').value]
    if(paths)for(const p of paths){
      if(p.s!==selected&&p.t!==selected)continue
      const [w,s,e,n]=model.bounds
      parts.push(`<path d="M${p.xy.map(([x,y])=>project((x-w)/(e-w),(n-y)/(n-s)).map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#7a4b12" stroke-width="1.2" stroke-opacity=".75"/>`)
    }
    for(const e of edges()){
      const a=byId.get(e.s),b=byId.get(e.t),[x,y]=project(a.u,a.v),[u,v]=project(b.u,b.v)
      const [stroke,dash]=evidence[e.evidence]||evidence.hypothetical
      const active=selected===e.s||selected===e.t
      parts.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${u.toFixed(1)}" y2="${v.toFixed(1)}" stroke="${stroke}" stroke-width="${active?2:1.1}" stroke-opacity="${(.25+.65*e.now).toFixed(2)}" stroke-dasharray="${dash||'none'}"/>`)
    }
    // Assumed frames and weakly dated sites go underneath.
    const rank=s=>levelOf(s)+(basisAt(s)===bases[2]?0:3)
    const order=[...sites].sort((a,b)=>rank(a)-rank(b))
    for(const s of order){
      if(slice>=0&&!weight(s))continue
      const [x,y]=project(s.u,s.v)
      parts.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" data-site="${esc(s.id)}">${symbol(s.group,radius(s),levelOf(s),basisAt(s))}${s.accuracy>=coarse?vagueRing(radius(s)):''}</g>`)
    }
    const s=!plain&&byId.get(selected)
    if(s){
      const [x,y]=project(s.u,s.v)
      if(s.accuracy&&mode==='map')parts.push(`<circle cx="${x}" cy="${y}" r="${s.accuracy/mpp()}" fill="none" stroke="#191919" stroke-width="1" stroke-dasharray="3 3"/>`)
      parts.push(`<circle cx="${x}" cy="${y}" r="${radius(s)+6}" fill="none" stroke="#fff" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${radius(s)+6}" fill="none" stroke="#191919" stroke-width="1.6"/>`)
    }
    return parts.join('')
  }
  const degrees=(v,axis,digits)=>num(Math.abs(v),digits)+'° '+(axis?(v<0?'S':'N'):v<0?'W':language==='de'?'O':'E')
  const label=(v,axis,step)=>model.geographic?degrees(v,axis,Math.max(0,-Math.floor(Math.log10(step)+1e-9))):num(v/1000,step<1000?Math.ceil(-Math.log10(step/1000)):0)+' km '+(axis?'N':'E')
  const metres=m=>m>=1000?num(m/1000)+' km':num(m)+' m'
  function scaleBar(x,y,available=150) {
    const k=mpp(),raw=k*available,power=10**Math.floor(Math.log10(raw))
    const length=[5,2,1].find(n=>n*power<=raw)*power,w=length/k
    return `<g ${font} font-size="10.5" fill="#191919"><rect x="${x-8}" y="${y-20}" width="${w+16}" height="30" fill="#fff" fill-opacity=".86"/>
      <rect x="${x}" y="${y}" width="${w/2}" height="4" fill="#191919"/><rect x="${x+w/2}" y="${y}" width="${w/2}" height="4" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="4" fill="none" stroke="#191919"/>
      <text x="${x}" y="${y-6}">0</text><text x="${x+w}" y="${y-6}" text-anchor="end">${metres(length)}</text></g>`
  }
  function northArrow(x,y,angle=0) {
    return `<g transform="translate(${x} ${y}) rotate(${angle})" ${font}><path d="M0 -15L5.5 7L0 3.5L-5.5 7Z" fill="#191919" stroke="#fff" stroke-width=".8"/><text y="19" font-size="11" font-weight="600" text-anchor="middle" fill="#191919" stroke="#fff" stroke-width="3" paint-order="stroke">N</text></g>`
  }
  const subtitle=()=>num(sites.filter(s=>slice<0||weight(s)).length)+' '+tr('sites')+(model.crs?' · '+model.crs:'')
  // Coordinates along the lower edges of the block that face the viewer.
  function blockScale() {
    const parts=[],angle=relief.azimuth(),[west,south,east,north]=model.bounds
    const inside=([x,y])=>x>box.x+22&&x<box.x+box.w-22&&y>box.y+12&&y<box.y+box.h-30
    for(const axis of [0,1]){
      const facing=axis?Math.sin(angle):Math.cos(angle),fixed=facing>=0?1:0
      if(Math.abs(facing)<.12)continue
      const [a,b]=axis?[south,north]:[west,east]
      const at=(v,out)=>{const t=(v-a)/(b-a);return axis?relief.projectFoot(fixed?1+out:-out,1-t):relief.projectFoot(t,fixed?1+out:-out)}
      // As many labels as fit along the edge.
      const [p,q]=at(a,0),[r,s]=at(b,0),step=niceStep(b-a,T.MathUtils.clamp(Math.hypot(p-r,q-s)/(axis?60:85),1.2,8))
      for(let i=Math.ceil(a/step);i*step<=b;i++){
        const [x,y]=at(i*step,0),[u,v]=at(i*step,.05),l=Math.hypot(u-x,v-y)||1,dx=(u-x)/l,dy=(v-y)/l
        if(!inside([x+dx*30,y+dy*20]))continue
        parts.push(`<path d="M${x} ${y}L${x+dx*6} ${y+dy*6}" stroke="#191919" stroke-width=".8"/><text stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke" x="${x+dx*12}" y="${y+dy*14+5}" text-anchor="${dx>.35?'start':dx<-.35?'end':'middle'}">${label(i*step,axis,step)}</text>`)
      }
    }
    return parts
  }
  function drawFrame() {
    const parts=[],{x,y,w,h}=box,band=4
    if(mode==='map'){
      const a=native(...unproject(x,y+h)),b=native(...unproject(x+w,y)),steps=[]
      for(const axis of [0,1]){
        const step=niceStep(b[axis]-a[axis],axis?Math.max(2,Math.min(5,h/90)):Math.max(2,Math.min(7,w/110)))
        const at=v=>axis?y+h*(1-(v-a[axis])/(b[axis]-a[axis])):x+w*(v-a[axis])/(b[axis]-a[axis])
        steps[axis]=[]
        // Alternating bars along the neat line show the interval of the grid.
        for(let i=Math.floor(a[axis]/step);i*step<b[axis];i++){
          if(i%2)continue
          const p=at(Math.max(a[axis],i*step)),q=at(Math.min(b[axis],(i+1)*step))
          parts.push(axis?`<path d="M${x-band/2} ${p}V${q}M${x+w+band/2} ${p}V${q}" stroke="#191919" stroke-width="${band}"/>`:
            `<path d="M${p} ${y-band/2}H${q}M${p} ${y+h+band/2}H${q}" stroke="#191919" stroke-width="${band}"/>`)
        }
        for(let i=Math.ceil(a[axis]/step);i*step<=b[axis];i++){
          const p=at(i*step),text=label(i*step,axis,step)
          steps[axis].push(p)
          parts.push(axis?`<path d="M${x-band} ${p}h-4" stroke="#191919"/><text x="${x-band-7}" y="${p+3.5}" text-anchor="end">${text}</text>`:
            `<path d="M${p} ${y+h+band}v4" stroke="#191919"/><text x="${p}" y="${y+h+band+17}" text-anchor="middle">${text}</text>`)
        }
      }
      parts.push(`<path d="${steps[0].flatMap(u=>steps[1].map(v=>`M${u-4} ${v}h8M${u} ${v-4}v8`)).join('')}" stroke="#191919" stroke-opacity=".45" stroke-width=".8"/>`)
      parts.push(`<rect x="${x-band}" y="${y-band}" width="${w+2*band}" height="${h+2*band}" fill="none" stroke="#191919" stroke-width=".8"/>`)
      parts.push(scaleBar(x+20,y+h-18,Math.min(150,w/3)))
    }else parts.push(...blockScale(),`<text x="${x+16}" y="${y+h-16}" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${esc(tr('Vertical exaggeration'))} ${$('gain').value}×</text>`)
    return `<g ${font} font-size="10.5" fill="#444">${parts.join('')}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#191919" stroke-width=".8"/>
      <g ${font}><text x="${x-band}" y="${y-28}" font-size="15" font-weight="650" fill="#191919">${esc(tr(model.name))}, ${esc($('slice').textContent)}</text><text x="${x-band}" y="${y-12}" font-size="11" fill="#555">${esc(subtitle())}</text></g>`+
      northArrow(x+w-24,y+28,mode==='map'?0:relief.azimuth()*180/Math.PI)
  }
  function draw() {
    if(!model||!W)return
    fit()
    $('base').style.display=mode==='map'?'':'none'
    if(surface){
      const shown=mode==='terrain'||!!model.grid&&!plain()
      surface.canvas.hidden=!shown
      if(shown&&mode==='map')drawSurface()
      if(model.grid)$('interval').textContent=num(interval())+' m'
    }
    const image=$('base').firstElementChild
    if(image&&mode==='map'){
      const [x,y]=mapPoint(0,0),[a,b]=mapPoint(1,1)
      for(const [k,v] of Object.entries({x,y,width:a-x,height:b-y}))image.setAttribute(k,v)
    }
    $('data').innerHTML=drawData()
    $('frame').innerHTML=drawFrame()
  }

  function chart(w,h) {
    const values=temporalSum(model,sites),assumed=temporalSum(model,sites,f=>f.basis===bases[2]),n=values.length
    if(!n)return ''
    const left=48,bottom=22,top=8,inner=w-left-12,plot=h-bottom-top,cell=inner/n
    const max=Math.max(1e-9,...values),step=niceStep(max,2),ceiling=Math.ceil(max/step)*step
    const parts=[]
    for(let v=0;v<=ceiling+1e-9;v+=step){
      const y=top+plot*(1-v/ceiling)
      parts.push(`<path d="M${left} ${y}H${w-12}" stroke="${v?'#e7e7e7':'#c2c2c2'}"/><text x="${left-8}" y="${y+3.5}" text-anchor="end">${num(v,step<1?1:0)}</text>`)
    }
    values.forEach((v,i)=>{
      const height=plot*v/ceiling,x=left+i*cell,open=hasBases()?plot*assumed[i]/ceiling:0
      const fill=slice<0||slice===i?'#33506b':'#b9c3cc'
      parts.push(`<rect x="${x+1}" y="${top+plot-height+open}" width="${Math.max(1,cell-2)}" height="${height-open}" fill="${fill}"/>${open?`<rect x="${x+1.5}" y="${top+plot-height+.5}" width="${Math.max(1,cell-3)}" height="${Math.max(0,open-1)}" fill="#fff" stroke="${fill}" stroke-dasharray="3 2"/>`:''}<rect data-slice="${i}" x="${x}" y="0" width="${cell}" height="${h}" fill="transparent"/>`)
      if(i%Math.max(1,Math.ceil(64/cell))===0&&x<w-75)parts.push(`<text x="${x}" y="${h-5}" text-anchor="middle">${Math.abs(model.slices[i][0])}</text>`)
    })
    const base=top+plot
    parts.push(`<path d="M${left} ${base}H${w-12}${values.map((_,i)=>`M${left+i*cell} ${base}v3`).join('')}M${w-12} ${base}v3" stroke="#191919" stroke-width=".8"/>`)
    return `<g ${font} font-size="10.5" fill="#555">${parts.join('')}<text x="${w-12}" y="${h-5}" text-anchor="end">${esc(t('BCE'))}</text></g>`
  }
  function drawChart() {
    const svg=$('chart'),w=svg.clientWidth,h=svg.clientHeight
    if(!w||!model)return
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`)
    svg.innerHTML=chart(w,h)
    svg.setAttribute('aria-valuemin',0);svg.setAttribute('aria-valuemax',model.slices.length-1)
    svg.setAttribute('aria-valuenow',Math.max(0,slice));svg.setAttribute('aria-valuetext',$('slice').textContent)
  }

  // Overview map from the Natural Earth outline that the globe already uses.
  let land
  function locator(w,h) {
    if(!land||!model?.geographic)return ''
    const [west,south,east,north]=model.bounds,cx=(west+east)/2,cy=(south+north)/2
    const k=h/16,kx=k*Math.cos(cy*Math.PI/180),half=w/2/kx
    const near=(v,c,d)=>T.MathUtils.clamp(v,c-d,c+d)
    const place=([x,y])=>[(w/2+(near(x,cx,half+2)-cx)*kx).toFixed(1),(h/2-(near(y,cy,10)-cy)*k).toFixed(1)].join(' ')
    const outlines=land.flatMap(rings=>{
      const lines=rings.map(ring=>ring.map(place).filter((p,i,a)=>p!==a[i-1])).filter(l=>l.length>3)
      return lines.map(l=>'M'+l.join('L')+'Z')
    }).join('')
    const rw=Math.max(5,(east-west)*kx),rh=Math.max(5,(north-south)*k)
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="#dae3e9"/><path d="${outlines}" fill="#f4f3ee" fill-rule="evenodd" stroke="#8a9096" stroke-width=".5"/>
      <rect x="${w/2-rw/2}" y="${h/2-rh/2}" width="${rw}" height="${rh}" fill="#a3281f" fill-opacity=".18" stroke="#a3281f" stroke-width="1.5"/><rect x=".5" y=".5" width="${w-1}" height="${h-1}" fill="none" stroke="#191919" stroke-width=".8"/></svg>`
  }
  function drawLocator() {
    $('locatorBox').hidden=!land||!model?.geographic
    $('locator').innerHTML=locator(203,132)
  }
  fetch('./land.json').then(r=>r.json()).then(d=>{
    land=d.geometries.flatMap(g=>g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[])
    drawLocator()
  }).catch(()=>{})
  const tinted=()=>model.grid&&$('tinted').checked
  const tintBar=(w,id)=>{
    const [low,high]=elevationRange(model)
    return `<defs><linearGradient id="${id}">${tone.land.map((c,i)=>`<stop offset="${i/(tone.land.length-1)}" stop-color="rgb(${c})"/>`).join('')}</linearGradient></defs>
      <rect x=".5" y=".5" width="${w-1}" height="9" fill="url(#${id})" stroke="#8a9096" stroke-width=".6"/><text y="22">≤ ${num(low)} m</text><text x="${w}" y="22" text-anchor="end">≥ ${num(high)} m</text>`
  }

  // Panels ------------------------------------------------------------------
  const hasVague=()=>model.sites.some(s=>s.accuracy>=coarse)
  const hiddenRecords=()=>model.sites.reduce((n,s)=>n+s.finds.filter(f=>f.interval&&f.restricted).length,0)
  const percent=p=>num(p*100,p<.1?1:0)+' %'
  const hasBases=()=>model.sites.some(s=>s.finds.some(f=>f.basis))
  const weightName=()=>tr(model.kind==='atlas'?'Probability of use':'Aoristic weight')
  const classLabels=()=>{
    const [low,high]=(model.kind==='atlas'?classes.atlas:classes.dates).map(p=>num(p*100))
    return [`< ${low} %`,`${low}–${high} %`,`≥ ${high} %`]
  }
  function keys() {
    $('weightTitle').textContent=weightName()
    $('weightKey').innerHTML=classLabels()
      .map((text,i)=>`<span>${glyph(symbol('Other or unspecified',5,i))}${text}</span>`).join('')
    $('weights').hidden=slice<0
    $('tintKey').innerHTML=tinted()?`<svg class="tint" width="203" height="26" viewBox="0 0 203 26"><g ${font} font-size="10.5" fill="#555">${tintBar(203,'researchTint')}</g></svg>`:''
    // Counts ignore the switch they stand beside, so a hidden class still shows its size.
    if(model.kind!=='atlas'){
      const options=filters()
      const tally=(list,all,key)=>{for(const b of list.querySelectorAll('input'))b.parentElement.lastElementChild.textContent=num(all.filter(s=>s[key]===b.value).length)}
      tally($('groups'),selectSites(model,{...options,visible:new Set(groups)}),'group')
      if(hasBases())tally($('bases'),selectSites(model,{...options,basis:new Set(bases)}),'basis')
    }
    const net=model.networks[$('network').value]
    $('networkOptions').hidden=!net
    $('measureBox').hidden=!net?.centrality
    $('threshold').textContent=percent(+$('p').value)
    $('edgeKey').innerHTML=net?[...new Set(net.edges.map(e=>e.evidence))].map(edgeKey).join(''):''
    const total=model.sites.length
    $('count').textContent=num(sites.length)+' '+tr('of')+' '+num(total)+' '+tr('sites meet the dating rule')
    if(model.kind==='atlas')$('count').textContent=num(sites.length)+' '+tr('sites')
    $('gainValue').textContent=$('gain').value+'×'
    $('interval').textContent=model.grid?num(interval())+' m':''
  }
  const edgeKey=kind=>{
    const [stroke,dash,name]=evidence[kind]||evidence.hypothetical
    return `<span>${glyph(`<line x1="-15" x2="15" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="${dash||'none'}"/>`,32)}${esc(tr(name))}</span>`
  }
  const row=(k,v)=>v?`<dt>${esc(tr(k))}</dt><dd>${v}</dd>`:''
  // One bar per record on the axis of the study period.
  function rangeBar(s) {
    const from=model.slices[0][0],width=model.slices.at(-1)[1]-from,at=y=>T.MathUtils.clamp((y-from)/width,0,1)*96
    return `<svg class="range" width="96" height="7" viewBox="0 0 96 7" aria-hidden="true"><path d="M0 3.5H96" stroke="#d9dcde"/>${s.used.map(f=>{
      const a=at(f.interval[0]),w=Math.max(1.5,at(f.interval[1])-a)
      return f.basis===bases[2]?`<rect x="${a+.5}" y="1.5" width="${w-1}" height="4" fill="#fff" stroke="#5f6368" stroke-dasharray="2 1.5"/>`:`<rect x="${a}" y="1" width="${w}" height="5" fill="#33506b" fill-opacity=".75"/>`}).join('')}</svg>`
  }
  function sitePanel() {
    const s=byId.get(selected)
    if(!s){
      const list=sites.filter(x=>(x.label+' '+x.id+' '+x.used.map(naming).join(' ')).toLowerCase().includes(query.toLowerCase()))
        .filter(x=>slice<0||weight(x)).sort((a,b)=>slice<0?a.label.localeCompare(b.label,language):weight(b)-weight(a))
      return `<input type="search" data-id="query" value="${esc(query)}" placeholder="${esc(tr('Name, number or type'))}" aria-label="${esc(tr('Search sites'))}">
        <table><thead><tr><th>${esc(tr('Site'))}</th><th class="n">${esc(slice<0?tr('Dating'):weightName())}</th></tr></thead><tbody>
        ${list.slice(0,200).map(x=>`<tr><td><button data-site="${esc(x.id)}">${glyph(symbol(x.group,5,2,basisAt(x)))}<span>${esc(x.label)}</span></button></td><td class="n">${slice<0?(x.used[0]?.interval?esc(span(x.used[0].interval))+rangeBar(x):'—'):percent(weight(x))}</td></tr>`).join('')}</tbody></table>
        <p>${num(Math.min(200,list.length))} ${esc(tr('of'))} ${num(list.length)}</p>`
    }
    const position=model.geographic?degrees(s.y,1,4)+', '+degrees(s.x,0,4):`E ${num(s.x)} · N ${num(s.y)}`
    return `<button class="close" data-clear aria-label="${esc(tr('Back to the list'))}">${icon(X)}</button><h2>${esc(s.label)}</h2><dl>
      ${row('Identifier',esc(s.id))}${row('Position',position+'<br><small>'+esc(s.accuracy?'± '+metres(s.accuracy):tr('Accuracy not recorded'))+'</small>')}
      ${row('Notes',s.notes.map(n=>esc(tr(n))).join('<br>'))}${row('Source',link(s.url,s.source))}</dl>
      <h3>${esc(tr('Dated records'))}</h3><table><tbody>${s.used.map(f=>`<tr><td>${esc(naming(f)||'—')}${f.basis?`<br><small><b>${esc(tr(f.basis))}</b>${f.basisText?': '+esc(f.basisText):''}</small>`:''}${f.locator?`<br><small>${link(f.locator,f.locator)}</small>`:''}${f.restricted?`<br><small>${esc(tr('Restricted source'))}</small>`:''}</td><td class="n">${f.interval?esc(span(f.interval)):'—'}</td></tr>`).join('')}</tbody></table>
      ${s.dates.length?`<h3>${esc(tr(model.kind==='atlas'?'Radiocarbon dates':'Radiocarbon dates, uncalibrated'))}</h3><table><tbody>${s.dates.map(d=>`<tr><td>${esc(d.lab)}<br><small>${esc(d.note)}</small></td><td class="n">${esc(d.bp)} ± ${esc(d.sigma)} BP</td></tr>`).join('')}</tbody></table>`:''}
      <h3>${esc(weightName())}</h3>${spark(s)}`
  }
  function spark(s) {
    const w=270,h=64,n=s.weights.length,max=Math.max(...s.weights,1e-9)
    if(!n)return ''
    return `<svg viewBox="0 0 ${w} ${h}" class="spark" role="img" aria-label="${esc(weightName())}: ${esc(tr('maximum'))} ${percent(max)}">${s.weights.map((v,i)=>`<rect x="${i*w/n+.5}" y="${46-44*v/max}" width="${w/n-1}" height="${44*v/max}" fill="${i===slice||slice<0?'#33506b':'#b9c3cc'}"><title>${esc(span(model.slices[i]))}: ${percent(v)}</title></rect>`).join('')}<path d="M0 46.5H${w}" stroke="#c2c2c2"/><g ${font} font-size="10" fill="#666"><text y="60">${esc(year(model.slices[0][0]))}</text><text x="${w}" y="60" text-anchor="end">${esc(year(model.slices.at(-1)[1]))}</text></g></svg>`
  }
  function resultsPanel() {
    const {evidence:tests=[],inequality=[]}=model.results||{}
    const parts=[]
    if(tests.length)parts.push(`<h2>${esc(tr('Hypotheses'))}</h2><table><tbody>${tests.map(e=>`<tr><td><b>${esc(e.test_id)}</b> ${esc(e.short)}<br><small>${esc(e.reason)}</small></td><td>${esc(e.status)}</td></tr>`).join('')}</tbody></table>`)
    if(inequality.length)parts.push(`<h2>${esc(tr('Inequality of rare goods (Gini)'))}</h2><table><tbody>${inequality.map(g=>`<tr><td>${esc(g.slice.split('..').map(y=>year(+y)).join(' – '))}</td><td class="n">${num(g.gini,2)} <small>[${num(g.lo,2)}; ${num(g.hi,2)}] n=${num(g.n)}</small></td></tr>`).join('')}</tbody></table>`)
    if(model.kind!=='atlas'){
      const count=f=>{
        const totals=new Map()
        for(const s of sites)for(const x of s.used)totals.set(f(x),(totals.get(f(x))||0)+1)
        return [...totals].sort((a,b)=>b[1]-a[1])
      }
      const table=(title,rows)=>`<h2>${esc(tr(title))}</h2><table><tbody>${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td class="n">${num(v)}</td></tr>`).join('')}</tbody></table>`
      parts.push(table('Records by category',count(x=>tr(x.group))),...(hasBases()?[table('Records by dating basis',count(x=>tr(x.basis||'Not stated')))]:[]),table('Records by dating interval',count(x=>span(x.interval)).slice(0,12)),table('Most frequent types',count(naming).slice(0,12)))
    }
    return parts.join('')
  }
  function methodPanel() {
    const list=items=>'<ul>'+items.map(i=>'<li>'+i+'</li>').join('')+'</ul>'
    const method=model.kind==='atlas'?(model.caveats||[]).map(esc):[
      'A record counts if at least half of its dating interval lies in 4000–1701 BCE and the interval is no longer than the chosen limit.',
      'The aoristic weight is the share of the dating interval within a 100-year slice. It assumes that every year is equally likely. It is not a probability of use.',
      'With several records at a site, the largest weight counts on the map. The chart adds all records.',
      'Density on the map also reflects survey intensity, building work and preservation.'].map(s=>esc(tr(s)))
    if(model.kind==='register')method.push(esc(tr('The register has no positional accuracy, inventories, radiocarbon dates or relationships. No network is shown for this reason.')))
    if(hasBases())method.push(esc(tr('Black outlines mark radiocarbon dates. Broken outlines mark a typological frame: a range assumed for the type of monument, not a measurement. The chart shows both parts separately.')))
    if(hasVague())method.push(esc(tr('A dotted ring marks a location known only to about 5 km or worse. The symbol stands for a district.')))
    if(hiddenRecords())method.push(esc(tr('Records from restricted sources are left out until you switch them on. Check the rights before you publish them.')))
    const excluded=[model.undated&&num(model.undated)+' '+tr('undated sites'),model.unlocated&&num(model.unlocated)+' '+tr('sites without usable coordinates'),model.outside&&num(model.outside)+' '+tr('sites outside the terrain model')].filter(Boolean).map(esc)
    return `<h2>${esc(tr('Dating and reading'))}</h2>${list(method)}
      ${excluded.length?`<h2>${esc(tr('Not on the map'))}</h2>${list(excluded)}`:''}
      <h2>${esc(tr('Map'))}</h2><dl>${row('Coordinates',esc(model.crs))}${row('Terrain',esc(tr(model.terrainSource||'No terrain model')))}
      ${model.spacing?row('Grid spacing',num(model.spacing)+' m')+row('Water',esc(tr('Copernicus water body mask, modern lakes and rivers'))):''}
      ${land&&model.geographic?row('Overview map','Natural Earth'):''}
      ${model.grid&&!model.shade?row('Hillshading',plain()?`315° / 45°, ${reliefFactor}×`:esc(tr('Main light 315° / 45°, with softer light from west and north. Its strength adapts to the scale.'))):''}</dl>
      ${model.coastal?`<p>${esc(tr('Modern coastline and modern surface. Prehistoric shorelines differ.'))}</p>`:''}
      <h2>${esc(tr('Sources'))}</h2>${list(model.sources.map(s=>`${link(s.url,s.title)}<br><small>${esc([s.restricted&&tr('Restricted source'),s.rights,s.date].filter(Boolean).join(' · '))}</small>`))}
      <p>${esc(tr('Files you open stay on this device.'))} ${esc(tr('The bundled study regions come from a GeoPackage database. Export it for QGIS or PostGIS. Its OpenStreetMap records are licensed under the ODbL.'))}</p>`
  }
  function panel() {
    for(const b of el.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',b.dataset.tab===tab)
    $('panel').innerHTML=!model?'':tab==='sites'?sitePanel():tab==='results'?resultsPanel():methodPanel()
  }

  // State -------------------------------------------------------------------
  const filters=()=>({maxSpan:+$('span').value,visible,basis,vague:$('vague').checked,restricted:$('restricted').checked})
  function refresh() {
    if(!model)return
    sites=selectSites(model,filters())
    byId=new Map(sites.map(s=>[s.id,s]))
    if(!byId.has(selected))selected=null
    render()
  }
  function render() {
    if(!model)return
    $('slice').textContent=slice<0?(model.slices.length?span([model.slices[0][0],model.slices.at(-1)[1]]):''):span(model.slices[slice])
    $('whole').setAttribute('aria-pressed',slice<0)
    $('chartTitle').textContent=tr(model.kind==='atlas'?'Expected number of sites in use per slice':'Aoristic sum: expected number of records per slice')+(hasBases()&&basis.has(bases[2])?' ('+tr('open bars: typological frame')+')':'')
    keys();panel();draw();drawChart()
  }
  function setSlice(i) {
    if(!model?.slices.length)return
    slice=T.MathUtils.clamp(i,-1,model.slices.length-1)
    render()
  }
  function play(on=!timer) {
    clearInterval(timer)
    timer=null
    if(on&&model?.slices.length){
      if(slice<0||slice===model.slices.length-1)setSlice(0)
      timer=setInterval(()=>{setSlice(slice+1);if(slice===model.slices.length-1)play(false)},900)
    }
    $('play').innerHTML=icon(timer?Pause:Play)
    $('play').title=tr(timer?'Pause':'Play')
    $('play').setAttribute('aria-label',$('play').title)
  }
  function select(id) {
    selected=id
    if(id)tab='sites'
    panel();draw()
  }
  let noticeTimer
  function notice(text,time=8000) {
    clearTimeout(noticeTimer)
    $('notice').textContent=tr(text)
    $('notice').hidden=!text
    if(text&&time)noticeTimer=setTimeout(()=>notice(''),time)
  }
  function groupKeys() {
    $('groups').innerHTML=groups.map(g=>`<label class="check"><input type="checkbox" value="${g}" ${visible.has(g)?'checked':''}>${glyph(symbol(g,5.5,2))}${esc(tr(g))}<span></span></label>`).join('')
    $('bases').innerHTML=bases.map(b=>`<label class="check"><input type="checkbox" value="${b}" ${basis.has(b)?'checked':''}>${glyph(symbol(groups[4],5.5,2,b))}${esc(tr(b))}<span></span></label>`).join('')
    $('vagueKey').innerHTML=glyph(symbol(groups[4],4,2)+vagueRing(4))
  }
  function options(select,items) {
    select.replaceChildren(...items.map(([value,text])=>new Option(text,value)))
  }
  function layers() {
    const keep=Object.fromEntries(['network','paths','water'].map(k=>[k,$(k).value]))
    options($('network'),[['',tr('None')],...Object.keys(model.networks).map(k=>[k,k.replaceAll('_',' ')])])
    options($('paths'),[['',tr('None')],...Object.keys(model.paths).map(k=>[k,k.replaceAll('_',' ')])])
    options($('water'),[['',tr('None')],...model.water.map((w,i)=>[i,(w.level>0?'+':'')+num(w.level,1)+' m'])])
    for(const [k,v] of Object.entries(keep))if([...$(k).options].some(o=>o.value===v))$(k).value=v
    $('networkBox').hidden=!Object.keys(model.networks).length
    $('pathBox').hidden=!Object.keys(model.paths).length
    $('waterBox').hidden=!model.water.length
    $('terrainBox').hidden=!model.grid
    $('basisBox').hidden=!hasBases()
    $('vagueBox').hidden=!hasVague()
    $('restrictedBox').hidden=!hiddenRecords()
    $('qualityBox').hidden=!hasVague()&&!hiddenRecords()
    $('vagueCount').textContent=num(model.sites.filter(s=>s.accuracy>=coarse).length)
    $('restrictedCount').textContent=num(hiddenRecords())
    $('groups').hidden=$('spanBox').hidden=model.kind==='atlas'
  }
  function datasets(imported) {
    const group=(title,items)=>{
      const g=document.createElement('optgroup')
      g.label=tr(title)
      g.append(...items.map(([value,text])=>new Option(text,value)))
      return g
    }
    $('dataset').replaceChildren(group('Study regions',Object.entries(studyRegions).map(([id,name])=>[id,tr(name)])),
      group('Danish register',registers.map(r=>[r.id,r.name])),...(imported?[group('Opened file',[['file',tr(imported.name)]])]:[]))
  }
  async function show(next) {
    play(false)
    relief?.dispose()
    relief=null
    ticket++
    model=next
    baseCanvas=waterImage=null
    if(model.grid&&!plain()){
      surface.field(fromGrid(model.grid,model.coastal),model)
      const [low,high]=elevationRange(model)
      $('gain').value=T.MathUtils.clamp(Math.round(.022*Math.max(model.width,model.depth)/(high-low)),2,20)
    }else $('gain').value=6
    $('base').innerHTML=''
    selected=null;slice=-1;query='';tab='sites'
    for(const g of groups)visible.add(g)
    for(const b of bases)basis.add(b)
    $('vague').checked=true
    $('restricted').checked=false
    for(const k of ['network','paths','water','size'])$(k).value=''
    groupKeys()
    layers()
    drawLocator()
    el.querySelector('[data-mode=terrain]').disabled=!model.grid
    setMode('map')
    layout()
    Object.assign(view,{k:1,x:0,y:0})
    refresh()
    await updateBase()
  }
  // The detailed grid takes longer to load, so it replaces the overview once it is there.
  async function refine(id,target) {
    try{
      const response=await fetch(`./research/${id}-detail.tif`)
      if(!response.ok)return
      const detail=await readDetail(await response.arrayBuffer())
      if(model!==target)return
      surface.field(detail,target)
      target.spacing=target.width/detail.nx
      panel()
      relief?.request()
      draw()
    }catch{}
  }
  let current,loading=0
  async function preset(id) {
    const register=registers.find(r=>r.id===id),mine=++loading
    notice('Loading…',0)
    try{
      const index=register?records:fetch(`./research/${id}.json`).then(r=>{if(!r.ok)throw Error('Site index unavailable');return r.json()})
      const [data,buffer]=await Promise.all([index,fetch(`./${register?'':'research/'}${id}.tif`).then(r=>{if(!r.ok)throw Error('Terrain unavailable');return r.arrayBuffer()})])
      const dem=await readDEM(buffer)
      const next=register?fromRegister(data,register,dem,demCredit):fromCatalogue(data,dem,studyRegions[id],demCredit)
      if(mine!==loading)return
      current=id
      datasets(imported)
      $('dataset').value=id
      await show(next)
      if(mine===loading)notice('')
      if(!register&&surface)refine(id,next)
    }catch(e){if(mine===loading){$('dataset').value=current;notice(e.message)}}
  }
  let imported
  async function read(files) {
    const mine=++loading
    notice('Loading…',0)
    try{
      if(files.some(f=>f.size>150*1024*1024))throw Error('Select a file under 150 MB.')
      const atlas=files.find(f=>/\.html?$/i.test(f.name))
      let next
      if(atlas)next=fromAtlas(readAtlas(await atlas.text()))
      else{
        const tables={},dem=files.find(f=>/\.tiff?$/i.test(f.name))
        for(const f of files){
          const name=f.name.match(/^(sources|sites|contexts|c14|artifacts|relationships)\.csv$/i)?.[1].toLowerCase()
          if(name)tables[name]=parseCSV(await f.text())
        }
        const ids=[...new Set((tables.sites||[]).map(s=>s.region_id).filter(Boolean))]
        next=fromCatalogue(tables,dem&&await readDEM(await dem.arrayBuffer()),ids.map(id=>studyRegions[id]||id).join(', ')||'ArchaeoScape',demCredit)
      }
      if(mine!==loading)return
      imported=next
      current='file'
      datasets(next)
      $('dataset').value='file'
      await show(next)
      if(mine===loading)notice('')
    }catch(e){if(mine===loading){$('dataset').value=current;notice(e.message)}}
  }

  // Export ------------------------------------------------------------------
  // The legend and sources travel with the figure.
  function wrap(text,length) {
    const lines=['']
    for(const word of text.split(' ')){
      if((lines.at(-1)+' '+word).length>length&&lines.at(-1))lines.push(word)
      else lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
    }
    return lines
  }
  function figure(picture=true) {
    draw()
    // Everything aligns with the neat line, so narrow regions leave no empty margins.
    const width=Math.max(box.w,560),left=box.x,right=left+width,inset=model.geographic&&land?150:0
    const items=[]
    let x=left,y=box.y+box.h+52
    const start=y-14
    const add=(shape,text,extra=0)=>{
      const size=26+extra+text.length*6.3+18
      if(x>left&&x+size>right-inset){x=left;y+=20}
      items.push(`<g transform="translate(${x+9+extra/2} ${y})">${shape}</g><text x="${x+22+extra}" y="${y+4}">${esc(text)}</text>`)
      x+=size
    }
    // Count only what the reader can see inside the frame.
    const drawn=sites.filter(s=>{
      if(slice>=0&&!weight(s))return false
      const [a,b]=project(s.u,s.v)
      return a>=box.x&&a<=box.x+box.w&&b>=box.y&&b<=box.y+box.h
    })
    for(const g of groups)if(model.kind!=='atlas'&&drawn.some(s=>s.group===g))add(symbol(g,5,2),tr(g))
    for(const b of bases)if(drawn.some(s=>basisAt(s)===b))add(symbol(groups[4],5,2,b),tr(b))
    if(drawn.some(s=>s.accuracy>=coarse))add(symbol(groups[4],4,2)+vagueRing(4),tr('Location only ± 5 km or worse'))
    if(slice>=0){
      for(const [i,text] of classLabels().entries())add(symbol('Other or unspecified',5,i),(i?'':weightName()+' ')+text)
    }
    for(const kind of new Set(edges().map(e=>e.evidence))){
      const [stroke,dash,name]=evidence[kind]||evidence.hypothetical
      add(`<line x1="-14" x2="14" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="${dash||'none'}"/>`,tr(name),16)
    }
    const closed=drawn.some(s=>s.restricted)
    const note=[
      closed&&tr('Contains restricted sources. Not for publication without permission'),
      !$('vague').checked&&hasVague()&&tr('Without locations known only to 5 km or worse'),
      'n = '+num(drawn.length)+(model.kind==='atlas'?'':`; ${tr('longest dating interval')} ${num(+$('span').value)} ${tr('years')}`),
      tr('Coordinates')+': '+model.crs,
      model.terrainSource&&tr('Terrain')+': '+tr(model.terrainSource)+(mode==='terrain'?`, ${$('gain').value}× ${tr('exaggerated')}`:''),
      $('contours').checked&&tr('Contour lines')+': '+num(interval())+' m',
      inset&&tr('Overview map')+': Natural Earth',
      model.kind!=='atlas'&&tr('Sources')+': '+model.sources.filter(s=>closed||!s.restricted).map(s=>[s.title,s.rights,s.date].filter(Boolean).join(', ')).join('; ')
    ].filter(Boolean).join('. ').replace(/\.?$/,'.')
    if(tinted()){
      if(x>left){x=left;y+=26}
      items.push(`<g transform="translate(${left} ${y-6})" font-size="10.5"><text y="9" font-size="11.5">${esc(tr('Elevation'))}</text><g transform="translate(80 0)">${tintBar(180,'figureTint')}</g></g>`)
      y+=22
    }
    // The time chart is part (b) of the figure.
    const below=Math.max(y+34,inset?start+126:0),chartHeight=model.slices.length?130:0
    const notes=below+(chartHeight?chartHeight+42:0)
    const lines=wrap(note,Math.floor(width/5.2))
    const top=box.y-52,height=notes+lines.length*14+8-top
    const x0=left-margin.left,w=width+margin.left+margin.right
    const map=$('map').cloneNode(true)
    map.querySelector('[data-id=base]').style.display=''
    map.querySelector('[data-id=data]').innerHTML=drawData(true)
    if(picture&&(mode==='terrain'||model.grid&&!plain())){
      // Same resolution as the 300 dpi export.
      const ratio=Math.min(300/96,8000/w,4096/Math.max(box.w,box.h)),paint=r=>mode==='terrain'?relief.render(r):drawSurface(r)
      paint(ratio)
      const href=surface.canvas.toDataURL('image/png')
      paint()
      map.querySelector('[data-id=base]').innerHTML=`<image x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" preserveAspectRatio="none" href="${href}"/>`
    }
    for(const node of map.querySelectorAll('[data-id],[data-site]')){node.removeAttribute('data-id');node.removeAttribute('data-site')}
    const part=letter=>chartHeight?`<tspan font-weight="650">(${letter})</tspan> `:''
    return {width:w,height,name:(tr(model.name)+(closed?'-RESTRICTED':'')+'-'+(slice<0?'all':model.slices[slice].map(Math.abs).join('-'))).replace(/[^\p{L}\p{N}-]+/gu,'-'),
      svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height}" viewBox="${x0} ${top} ${w} ${height}"><rect x="${x0}" y="${top}" width="${w}" height="${height}" fill="#fff"/>
      ${new XMLSerializer().serializeToString(map).replace(/^<svg[^>]*>/,'<g>').replace(/<\/svg>$/,'</g>')}
      ${closed?`<text ${font} x="${box.x+box.w}" y="${box.y-12}" font-size="11" font-weight="600" text-anchor="end" fill="#a3281f">${esc(tr('Restricted sources: not for publication'))}</text>`:''}
      ${chartHeight?`<text ${font} x="${left-24}" y="${box.y-28}" font-size="13" text-anchor="end" fill="#191919">${part('a')}</text>`:''}
      <g ${font} font-size="11.5" fill="#191919">${items.join('')}</g>
      ${inset?`<g transform="translate(${right-inset+14} ${start})">${locator(inset-14,112)}</g>`:''}
      ${chartHeight?`<text ${font} x="${left-24}" y="${below}" font-size="13" text-anchor="end" fill="#191919">${part('b')}</text><text ${font} x="${left-4}" y="${below}" font-size="11.5" fill="#191919">${esc($('chartTitle').textContent)}</text><g transform="translate(${left-48} ${below+8})">${chart(width+60,chartHeight).replace(/<rect data-slice[^>]*>/g,'')}</g>`:''}
      <g ${font} font-size="10" fill="#555">${lines.map((l,i)=>`<text x="${left}" y="${notes+i*14}">${esc(l)}</text>`).join('')}</g></svg>`}
  }
  async function save(kind) {
    if(kind==='gpkg'){
      const response=await fetch('./research/regions.gpkg')
      if(!response.ok)throw Error()
      return download(await response.blob(),'Orbiseum-research.gpkg','application/geopackage+sqlite3')
    }
    if(!model)return
    if(kind==='csv'){
      const rows=sites.filter(s=>slice<0||weight(s)).map(s=>({site_id:s.id,label:s.label,category:s.group,x:s.x,y:s.y,crs:model.crs,accuracy_m:s.accuracy,
        slice_from:slice<0?'':model.slices[slice][0],slice_to:slice<0?'':model.slices[slice][1],[model.kind==='atlas'?'probability':'aoristic_weight']:slice<0?'':weight(s).toFixed(4),
        dating:s.used.filter(f=>f.interval).map(f=>f.interval.join('..')).join('; '),dating_basis:basisAt(s)||'',restricted:s.restricted?'yes':'',source:s.source}))
      if(!rows.length)return notice('No sites to export.')
      return download('\uFEFF'+toCSV(rows),figure(false).name+'.csv','text/csv')
    }
    const f=figure()
    if(kind==='svg')return download(f.svg,f.name+'.svg','image/svg+xml')
    const url=URL.createObjectURL(new Blob([f.svg],{type:'image/svg+xml'}))
    try{
      const image=await loadImage(url)
      // CSS pixels are 96 per inch.
      const scale=Math.min(300/96,8000/f.width),canvas=document.createElement('canvas')
      canvas.width=Math.round(f.width*scale);canvas.height=Math.round(f.height*scale)
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
      download(await new Promise(resolve=>canvas.toBlob(resolve)),f.name+'.png','image/png')
    }finally{URL.revokeObjectURL(url)}
  }

  // Events ------------------------------------------------------------------
  $('back').onclick=()=>el.close()
  $('open').onclick=()=>{$('file').value='';$('file').click()}
  $('file').onchange=()=>{const files=[...$('file').files];if(files.length)read(files)}
  $('dataset').onchange=()=>$('dataset').value==='file'?show(imported):preset($('dataset').value)
  $('groups').onchange=e=>{visible[e.target.checked?'add':'delete'](e.target.value);refresh()}
  $('bases').onchange=e=>{basis[e.target.checked?'add':'delete'](e.target.value);refresh()}
  $('span').onchange=$('vague').onchange=$('restricted').onchange=refresh
  for(const id of ['network','p','size','paths'])$(id).oninput=()=>{keys();draw()}
  $('contours').onchange=$('tinted').onchange=$('water').onchange=()=>updateBase()
  $('tintKey').after(tonePicker().label)
  onTone(()=>{if(model)updateBase()})
  $('gain').oninput=()=>{keys();relief?.gain(+$('gain').value)}
  for(const b of el.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode)
  for(const b of el.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;panel()}
  for(const b of el.querySelectorAll('[data-export]'))b.onclick=()=>{
    $('exportMenu').open=false
    save(b.dataset.export).catch(()=>notice('The export failed. Try again.'))
  }
  $('in').onclick=()=>zoom(1.5)
  $('out').onclick=()=>zoom(1/1.5)
  $('reset').onclick=reset
  $('prev').onclick=()=>{play(false);setSlice(Math.max(0,slice-1))}
  $('next').onclick=()=>{play(false);setSlice(slice+1)}
  $('play').onclick=()=>play()
  $('whole').onclick=()=>{play(false);setSlice(-1)}
  $('chart').onclick=e=>{const i=e.target.dataset.slice;if(i!=null){play(false);setSlice(+i)}}
  $('chart').onkeydown=e=>{
    const next={ArrowLeft:slice-1,ArrowDown:slice-1,ArrowRight:slice+1,ArrowUp:slice+1,Home:0,End:Infinity}[e.key]
    if(next===undefined)return
    e.preventDefault();play(false);setSlice(Math.max(0,next))
  }
  $('panel').onclick=e=>{
    if(e.target.closest('[data-clear]'))return select(null)
    const id=e.target.closest('[data-site]')?.dataset.site
    if(id)select(id)
  }
  $('panel').oninput=e=>{
    if(e.target.dataset.id!=='query')return
    query=e.target.value
    const at=e.target.selectionStart
    panel()
    $('query').focus()
    $('query').setSelectionRange(at,at)
  }
  const map=$('map')
  const local=e=>{const r=map.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  trackpad(map,{zoom:k=>zoom(k,...pointer),rotate:d=>relief&&mode==='terrain'&&relief.rotate(d),
    swipe:(dx,dy)=>{if(mode==='terrain')relief.swipe(dx,dy);else{view.x+=dx;view.y+=dy;limits();draw()}}})
  let pointer=[],drag,moved=0
  const touches=new Map()
  map.addEventListener('pointerdown',e=>{
    moved=0
    touches.set(e.pointerId,local(e))
    if(mode==='map'&&e.button===0){drag=true;map.setPointerCapture(e.pointerId)}
  })
  map.addEventListener('pointermove',e=>{
    const at=local(e)
    pointer=at
    const last=touches.get(e.pointerId)
    if(last){
      moved+=Math.hypot(at[0]-last[0],at[1]-last[1])
      if(drag&&mode==='map'){
        const other=[...touches].find(([id])=>id!==e.pointerId)?.[1]
        if(other){
          const before=Math.hypot(last[0]-other[0],last[1]-other[1]),after=Math.hypot(at[0]-other[0],at[1]-other[1])
          if(before>5)zoom(after/before,(at[0]+other[0])/2,(at[1]+other[1])/2)
        }else{view.x+=at[0]-last[0];view.y+=at[1]-last[1];limits();draw()}
      }
      touches.set(e.pointerId,at)
    }
    hover(e.pointerType==='touch'?null:nearest(at),at)
  })
  const lift=e=>{touches.delete(e.pointerId);if(!touches.size)drag=false}
  map.addEventListener('pointerup',e=>{
    if(moved<5&&e.button===0&&model){
      const s=nearest(local(e))
      if(s)select(s.id)
      else if(selected)select(null)
    }
    lift(e)
  })
  map.addEventListener('pointercancel',lift)
  map.addEventListener('pointerleave',()=>hover(null))
  map.addEventListener('dblclick',e=>zoom(2,...local(e)))
  map.addEventListener('keydown',e=>{
    const step={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key]
    if(step&&mode==='map'){view.x+=step[0];view.y+=step[1];limits();draw()}
    else if(e.key==='+')zoom(1.5)
    else if(e.key==='-')zoom(1/1.5)
    else return
    e.preventDefault()
  })
  function nearest([x,y]) {
    if(!model||x<box.x||y<box.y||x>box.x+box.w||y>box.y+box.h)return null
    let best=null,limit=14
    for(const s of sites){
      if(slice>=0&&!weight(s))continue
      const [a,b]=project(s.u,s.v),d=Math.hypot(a-x,b-y)
      if(d<limit){limit=d;best=s}
    }
    return best
  }
  function hover(s,at) {
    $('tip').hidden=!s
    map.style.cursor=s?'pointer':''
    if(!s)return
    $('tip').innerHTML=`<b>${esc(s.label)}</b>${esc(tr(s.group))}${s.used[0]?.interval?'<br>'+esc(span(s.used[0].interval)):''}${basisAt(s)?'<br>'+esc(tr(basisAt(s))):''}${slice>=0?'<br>'+esc(weightName())+': '+percent(weight(s)):''}`
    const w=$('tip').offsetWidth,h=$('tip').offsetHeight
    $('tip').style.left=Math.min(W-w-8,at[0]+14)+'px'
    $('tip').style.top=(at[1]+h+20>H?at[1]-h-12:at[1]+14)+'px'
  }
  new ResizeObserver(()=>{if(!el.open)return;layout();if(model)limits();relief?.resize();draw();drawChart()}).observe($('stage'))
  el.addEventListener('close',()=>{
    play(false)
    if(/^#research(\?|$)/.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search)
  })
  onLanguage(()=>{
    relabel()
    el.setAttribute('aria-label',tr('Research view'))
    const value=$('dataset').value
    datasets(imported)
    if(value)$('dataset').value=value
    groupKeys()
    play(!!timer)
    if(model){layers();render()}
  })
  return Object.assign(el,{place(){
    const id=current
    return ()=>{if(id&&id!=='file'&&id!==current)return preset(id)}
  },start(){
    if(!el.open)el.showModal()
    layout()
    // #research?region=FAL opens a study region directly.
    const wanted=location.hash.match(/^#research\?region=([\w-]+)$/)?.[1]
    if(wanted!==current&&(Object.hasOwn(studyRegions,wanted)||registers.some(r=>r.id===wanted)))return preset(wanted)
    if(!current&&!loading)return preset(Object.keys(studyRegions)[0])
    draw();drawChart()
  }})
}
