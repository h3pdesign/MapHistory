import {geoNaturalEarth1,geoOrthographic,geoPath,geoGraticule10,geoDistance} from 'd3-geo'
import {createElement,Globe,Map,Minus,Plus,RotateCcw,ArrowLeft,ChevronLeft,ChevronRight,Download} from 'lucide'
import {download} from './export.js'
import './atlas.css'

const journeys={
  resolution:['HMS Resolution','1772–1775','#c7490a',135,-25,1],
  rhein:['Mit Humboldt','1790','#008256',3,50.9,19],
  russland:['Russlandreise','1765–1766','#7941bf',23,54,5.6],
  leben:['Lebensstationen','1768–1794','#536375',11,50,9]
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const formatDate=date=>date.split('-').reverse().join('.')
const point=f=>f.geometry.coordinates

export function createAtlas(){
  const el=document.createElement('dialog')
  el.id='atlas'
  el.lang='de'
  el.setAttribute('aria-labelledby','atlasTitle')
  el.innerHTML=`
    <div class="atlasBar">
      <button id="leave" aria-label="Zurück zum Gelände" title="Zurück zum Gelände"></button>
      <h1 id="atlasTitle">Georg Forster <small>Reisen und Lebensstationen</small></h1>
      <div class="spacer"></div>
      <div class="projections">
        <button id="world" aria-label="Weltkarte"><span>Weltkarte</span></button>
        <button id="globe" aria-label="Globus"><span>Globus</span></button>
      </div>
    </div>
    <div class="atlasMap">
      <canvas tabindex="0" aria-label="Reisekarte. Mit Pfeiltasten bewegen und mit Plus oder Minus zoomen."></canvas>
      <div class="atlasZoom card">
        <button id="near" aria-label="Vergrößern"></button>
        <button id="far" aria-label="Verkleinern"></button>
        <button id="home" aria-label="Gesamtansicht"></button>
      </div>
      <div class="mapFoot">Schematische Routen · Küstenlinien von Natural Earth</div>
    </div>
    <div class="atlasPanel">
      <div class="voyageList"></div>
      <div class="stopCard">
        <div class="stopHeading"><strong>Stationen</strong><small id="stopCount"></small></div>
        <div class="stepper">
          <button id="previous" aria-label="Vorige Station"></button>
          <select aria-label="Station wählen"></select>
          <button id="next" aria-label="Nächste Station"></button>
        </div>
        <div id="stopInfo" aria-live="polite"></div>
      </div>
      <details>
        <summary>Quellen und Genauigkeit</summary>
        <p>Die Linien verbinden ausgewählte Stationen. Der Verlauf dazwischen ist geschätzt. Die Punkte markieren auch Sichtungen und Positionen auf See. Die Küsten entsprechen der heutigen Geografie.</p>
        <p>Andrea Wulf, <i>Der Reisende</i> (2026), Kap. 1–22. Ergänzt durch die <a target="_blank" rel="noopener" href="https://www.captaincooksociety.com/cooks-life/overview/the-second-voyage">Chronologie der Captain Cook Society</a> und die <a target="_blank" rel="noopener" href="https://help.nla.gov.au/sites/default/files/blogs/m_722_captain_james_cook.pdf">Beschreibung des Schiffsjournals</a>.</p>
        <p><a target="_blank" rel="noopener" href="https://www.naturalearthdata.com/">Natural Earth</a> · Landflächen 1:50 Mio.</p>
      </details>
      <button id="saveRoute">GeoJSON exportieren</button>
    </div>`
  document.body.append(el)
  const get=id=>el.querySelector('#'+id)
  for(const [id,icon] of Object.entries({leave:ArrowLeft,globe:Globe,world:Map,near:Plus,far:Minus,home:RotateCcw,previous:ChevronLeft,next:ChevronRight,saveRoute:Download})){
    get(id).prepend(createElement(icon))
  }
  const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d')
  const select=el.querySelector('select')
  const sphere={type:'Sphere'},grid=geoGraticule10()
  const enabled=new Set(Object.keys(journeys))
  let earth,data,stops=[],lines=[],hits=[],active,globe=false,lon,lat,zoom,scale,frame
  const color=f=>journeys[f.properties.journey_id][2]
  function render(){
    frame=0
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||!earth)return
    const dpr=Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    }
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.clearRect(0,0,w,h)
    const projection=globe?geoOrthographic():geoNaturalEarth1()
    projection.fitExtent([[14,22],[w-14,h-34]],sphere)
    scale=projection.scale()*zoom
    projection.scale(scale).clipExtent([[0,0],[w,h]])
    if(globe)projection.rotate([-lon,-lat])
    else projection.rotate([-lon,0]).center([0,lat])
    const path=geoPath(projection,ctx)
    function stroke(shape,ink,width,fill){
      ctx.beginPath();path(shape)
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke()
    }
    const sea=ctx.createLinearGradient(0,0,w,h)
    sea.addColorStop(0,'#c7e5df');sea.addColorStop(1,'#9ccdd3')
    stroke(sphere,'#7caead',1,sea)
    stroke(earth,'#8e9e84',.7,'#fff6dc')
    stroke(grid,'#38666a39',.65)
    ctx.lineJoin=ctx.lineCap='round'
    for(const f of lines){
      stroke(f,'#fffdf3db',4.4)
      stroke(f,color(f),2.3)
    }
    hits=[]
    for(const f of stops){
      if(globe&&geoDistance(point(f),[lon,lat])>Math.PI/2)continue
      const [x,y]=projection(point(f))
      if(x<0||x>w||y<0||y>h)continue
      hits.push({x,y,f})
    }
    hits.sort((a,b)=>Number(b.f===active)-Number(a.f===active))
    for(const {x,y,f} of [...hits].reverse()){
      ctx.beginPath()
      ctx.arc(x,y,f===active?7:4,0,Math.PI*2)
      ctx.fillStyle=color(f);ctx.fill()
      ctx.lineWidth=f===active?2.5:1.5;ctx.strokeStyle='white';ctx.stroke()
    }
    // Reserve room for controls and fit each label around earlier place names.
    const boxes=[[w-66,h-180,w,h],[0,h-31,w,h]]
    const labelled=new Set()
    for(const {x,y,f} of hits){
      ctx.font=(f===active?'bold 13px':'600 11px')+' system-ui'
      const name=f.properties.name.split(' · ')[0],width=ctx.measureText(name).width
      if(labelled.has(name))continue
      for(const [left,top] of [[x+10,y-9],[x-width-10,y-9],[x-width/2,y-29],[x-width/2,y+10]]){
        if(left<3||left+width>w-3||top<2||top+18>h)continue
        if(boxes.some(([a,b,c,d])=>left<c&&left+width>a&&top<d&&top+18>b))continue
        if(f!==active&&hits.some(p=>p.x>left-4&&p.x<left+width+4&&p.y>top-3&&p.y<top+21))continue
        boxes.push([left-6,top-3,left+width+6,top+21])
        labelled.add(name)
        ctx.strokeStyle='#fffef5';ctx.lineWidth=3.5;ctx.strokeText(name,left,top+13)
        ctx.fillStyle=f===active?color(f):'#243d3c';ctx.fillText(name,left,top+13)
        break
      }
    }
  }
  function draw(){if(!frame)frame=requestAnimationFrame(render)}
  new ResizeObserver(draw).observe(canvas)
  function overview(id){
    if(id){
      const trip=journeys[id]
      lon=trip[3];lat=trip[4];zoom=trip[5]
      if(globe&&id!=='resolution')zoom*=.45
    }else{lon=globe?175:135;lat=globe?-32:0;zoom=1}
    if(!globe&&zoom===1)lat=0
    active=null
    describe()
  }
  function describe(){
    const i=stops.indexOf(active)
    select.value=String(i)
    select.disabled=!stops.length
    get('previous').disabled=i<=0
    get('next').disabled=i>=stops.length-1
    get('stopCount').textContent=(active?(i+1)+' / ':'')+stops.length
    const box=get('stopInfo')
    box.replaceChildren()
    if(active){
      const p=active.properties
      const title=document.createElement('strong')
      title.style.color=color(active)
      title.textContent=p.name+' · '+formatDate(p.date)
      const [x,y]=point(active)
      box.append(title,document.createElement('br'),journeys[p.journey_id][0]+' · '+Math.abs(y).toFixed(2)+'° '+(y<0?'S':'N')+' · '+Math.abs(x).toFixed(2)+'° '+(x<0?'W':'O'))
    }else box.textContent=stops.length?'Wähle eine Station auf der Karte oder in der Liste. Ziehen bewegt die Karte.':'Schalte eine Reise ein, um ihre Stationen zu sehen.'
    draw()
  }
  function focus(f){
    if(!f)return
    active=f
    lon=point(f)[0]
    lat=point(f)[1]
    zoom=Math.max(zoom,globe?1.5:2.5)
    describe()
  }
  function update(){
    const visible=data.features.filter(f=>enabled.has(f.properties.journey_id))
    stops=visible.filter(f=>f.geometry.type==='Point')
    lines=visible.filter(f=>f.geometry.type==='MultiLineString')
    select.replaceChildren(new Option('Station wählen','-1'))
    stops.forEach((f,i)=>select.add(new Option(f.properties.name+' · '+formatDate(f.properties.date),String(i))))
    if(!stops.includes(active))active=null
    get('saveRoute').disabled=!visible.length
    get('saveRoute').onclick=()=>download(JSON.stringify({type:'FeatureCollection',features:visible}),'Georg-Forster.geojson','application/geo+json')
    describe()
  }
  for(const [id,[name,dates,ink]] of Object.entries(journeys)){
    const row=document.createElement('div')
    const label=document.createElement('label')
    const check=document.createElement('input')
    check.type='checkbox';check.checked=true;check.style.accentColor=ink
    check.onchange=()=>{
      if(check.checked)enabled.add(id)
      else enabled.delete(id)
      update()
      if(enabled.size===1)overview([...enabled][0])
    }
    label.append(check,name)
    const date=document.createElement('small');date.textContent=dates
    label.append(date)
    const btn=document.createElement('button')
    btn.textContent='Zeigen'
    btn.setAttribute('aria-label',name+' zentrieren')
    btn.onclick=()=>{check.checked=true;enabled.add(id);update();overview(id)}
    row.append(label,btn)
    el.querySelector('.voyageList').append(row)
  }
  function changeProjection(isGlobe){
    globe=isGlobe
    get('world').setAttribute('aria-pressed',!globe)
    get('globe').setAttribute('aria-pressed',globe)
    if(active){zoom=1;focus(active)}
    else overview(enabled.size===1?[...enabled][0]:null)
  }
  get('globe').onclick=()=>changeProjection(true)
  get('world').onclick=()=>changeProjection(false)
  get('home').onclick=()=>overview()
  select.onchange=()=>select.value==='-1'?overview():focus(stops[+select.value])
  get('next').onclick=()=>focus(stops[stops.indexOf(active)+1])
  get('previous').onclick=()=>focus(stops[stops.indexOf(active)-1])
  function magnify(k){zoom=clamp(zoom*k,1,80);draw()}
  get('near').onclick=()=>magnify(1.5)
  get('far').onclick=()=>magnify(1/1.5)
  canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-150,150)*.004))}
  function move(dx,dy){
    lon=(lon-dx*57.3/scale+540)%360-180
    lat=clamp(lat+dy*57.3/scale,-90,90)
    draw()
  }
  canvas.onkeydown=e=>{
    const dir={ArrowUp:[0,28],ArrowDown:[0,-28],ArrowLeft:[28,0],ArrowRight:[-28,0]}[e.key]
    if(dir){e.preventDefault();move(...dir)}
    if(e.key==='+'||e.key==='=')magnify(1.4)
    if(e.key==='-')magnify(1/1.4)
  }
  let drag
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,distance:0}
  }
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.distance+=Math.hypot(dx,dy)
    drag.x=e.clientX;drag.y=e.clientY
    if(drag.distance>4)move(dx,dy)
  }
  canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return
    if(drag.distance<=4){
      const dist=p=>Math.hypot(p.x-e.offsetX,p.y-e.offsetY)
      const near=hits.filter(p=>dist(p)<15).sort((a,b)=>dist(a)-dist(b))
      if(near.length)focus(near[0].f)
    }
    drag=null
  }
  get('leave').onclick=()=>el.close()
  el.onclose=()=>{if(location.hash==='#forster'&&!window.webkit?.messageHandlers?.mapHistory)history.replaceState(null,'',location.pathname+location.search)}
  async function load(url){
    const res=await fetch(url)
    if(!res.ok)throw Error('Reisekarte konnte nicht geladen werden.')
    return res.json()
  }
  return {
    get visible(){return el.open},
    close:()=>el.close(),
    async open(){
      if(!data){
        [earth,data]=await Promise.all([load('./land.json'),load('./forster.geojson')])
        update()
        changeProjection(false)
      }
      el.showModal()
      draw()
    }
  }
}
