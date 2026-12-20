import {geoNaturalEarth1,geoNaturalEarth1Raw,geoProjection,geoOrthographic,geoPath,geoGraticule10,geoDistance} from 'd3-geo'
import {createElement,Globe,Map,X,Scan,Minus,Plus,RotateCcw,ArrowLeft,ChevronLeft,ChevronRight,Download} from 'lucide'
import {download} from './export.js'
import {createSurface} from './atlasSurface.js'
import {trackpad} from './trackpad.js'
import './atlas.css'

const journeys={
  endeavour:['1. Reise · Endeavour','1768–1771','#0063cd',165,-18,1],
  resolution:['2. Reise · Resolution','1772–1775 · mit Forster','#d54a08',135,-25,1],
  discovery:['3. Reise · Resolution','1776–1780','#b20a71',-170,30,1],
  rhein:['Mit Humboldt','1790','#008256',3,50.9,19],
  russland:['Russlandreise','1765–1766','#7941bf',23,54,5.6],
  leben:['Lebensstationen','1768–1794','#536375',11,50,9]
}
const cook={
  endeavour:{dash:[8,5],symbol:'M0 -6L6 0L0 6L-6 0Z',ships:'HMS Endeavour'},
  resolution:{dash:[],symbol:'M5 0A5 5 0 1 1-5 0A5 5 0 1 1 5 0',ships:'Resolution & Adventure'},
  discovery:{dash:[2,5],symbol:'M0 -6L6 5H-6Z',ships:'Resolution & Discovery'}
}
const markers=Object.fromEntries(Object.entries(cook).map(([id,v])=>[id,new Path2D(v.symbol)]))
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
      <h1 id="atlasTitle">Forster &amp; Cook</h1><small>Reiseatlas &nbsp; / &nbsp; 1765–1794</small>
      <div class="spacer"></div>
      <div class="projections">
        <button id="world" aria-label="Weltkarte"><span>Weltkarte</span></button>
        <button id="globe" aria-label="Globus"><span>3D-Globus</span></button>
      </div>
    </div>
    <div class="atlasMap">
      <div id="atlasLoading" role="status">Reiseatlas wird geladen …</div>
      <canvas class="routeCanvas" tabindex="0" aria-label="Reisekarte. Mit Pfeiltasten bewegen und mit Plus oder Minus zoomen."></canvas>
      <div class="windRose" aria-hidden="true">
        <svg viewBox="-35 -44 70 80">
          <circle r="26"/><circle r="20" stroke-dasharray="1 3"/>
          <path d="M-17 -17L17 17M-17 17L17 -17"/>
          <path d="M0 -30L5 -5L29 0L5 5L0 30L-5 5L-29 0L-5 -5Z"/>
          <path fill="currentColor" d="M0 -30L5 -5L0 0ZM0 0L29 0L5 5ZM0 0L0 30L-5 5ZM0 0L-29 0L-5 -5Z"/>
          <text y="-34" text-anchor="middle" fill="currentColor" stroke="none">N</text>
        </svg>
      </div>
      <article id="entry" hidden>
        <button id="dismiss" aria-label="Eintrag schließen"></button>
        <div class="entryMeta"></div><h3></h3><p></p><div class="entrySource"></div>
        <button id="otherVisit"></button>
      </article>
      <div class="atlasZoom card">
        <button id="near" aria-label="Vergrößern"></button>
        <button id="far" aria-label="Verkleinern"></button>
        <button id="home" aria-label="Gesamtansicht"></button>
      </div>
      <div class="mapFoot"><span id="credit"></span> · Natural Earth · Routen schematisch</div>
    </div>
    <div class="atlasPanel">
      <div class="atlasHeading">Kartengrundlage</div>
      <div class="sheetControl">
        <label><img src="./roberts1784.webp" alt=""><span>Seekarte von 1784<small>Henry Roberts</small></span><input type="checkbox" role="switch" id="oldSheet" checked aria-label="Historische Seekarte"></label>
        <label for="oldAlpha">Deckkraft <output id="oldValue"></output></label>
        <input id="oldAlpha" type="range" min="0" max="100" value="60">
        <label for="atlasHeight">Geländeüberhöhung <output id="atlasGain"></output></label>
        <input id="atlasHeight" type="range" min="0" max="8" step="1" value="3">
        <div id="mapTilt">
          <label for="tiltAngle">Neigung <output id="tiltValue"></output></label>
          <input id="tiltAngle" type="range" min="0" max="55" step="5" value="0">
        </div>
        <small hidden id="sheetError">Nur die Vektorkarte ist verfügbar.</small>
      </div>
      <div class="cookHeading"><div class="atlasHeading">Cooks Weltreisen</div><button id="allCook">Alle drei</button></div>
      <div class="voyageList" id="cookList"></div>
      <div class="atlasHeading">Weitere Reisen Forsters</div>
      <div class="voyageList" id="forsterList"></div>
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
        <p><a href="https://commons.wikimedia.org/wiki/File:A_general_chart_exhibiting_the_discoveries_made_by_captain_James_Cook_in_this_and_his_two_preceedings_voyages.jpg" target="_blank" rel="noopener">Henry Roberts, A General Chart, 1784</a>. Stich von William Palmer, Bibliothèque nationale de France, gemeinfrei. Das Gradnetz wurde entzerrt. Auf dem Stich bleiben die gedruckten Kurse auch bei ausgeschalteten Farblinien sichtbar. Jenseits von 72° Breite bleibt das heutige Relief sichtbar.</p>
        <p>Heutige Landhöhen aus <a target="_blank" rel="noopener" href="https://www.generic-mapping-tools.org/remote-datasets/earth-relief.html">IGPP Earth Relief · SRTM15+ V2.7</a> (Tozer et al., 2019). Bei 0× bleibt nur die Kartengrafik sichtbar.</p>
        <p>Georg Forster nahm nur an der zweiten Reise teil. Die Routen folgen dem jeweiligen Führungsschiff. Nach Cooks Tod am 14. Februar 1779 setzten Charles Clerke und später John Gore die dritte Reise fort.</p>
        <p>Die Linien verbinden ausgewählte Stationen. Der Verlauf dazwischen ist geschätzt. Die Punkte markieren auch Sichtungen und Positionen auf See. Die historischen Küsten können vom heutigen Verlauf abweichen.</p>
        <p>Andrea Wulf, <i>Der Reisende</i> (2026), Kap. 1–22. Ergänzt durch die Chronologien der Captain Cook Society (<a target="_blank" rel="noopener" href="https://www.captaincooksociety.com/cooks-life/overview/the-first-voyage">1. Reise</a>, <a target="_blank" rel="noopener" href="https://www.captaincooksociety.com/cooks-life/overview/the-second-voyage">2. Reise</a>, <a target="_blank" rel="noopener" href="https://www.captaincooksociety.com/cooks-life/overview/the-third-voyage">3. Reise</a>) und die <a target="_blank" rel="noopener" href="https://help.nla.gov.au/sites/default/files/blogs/m_722_captain_james_cook.pdf">Beschreibung des Schiffsjournals</a>.</p>
        <p><a target="_blank" rel="noopener" href="https://www.naturalearthdata.com/">Natural Earth</a> · Relief und Landflächen 1:50 Mio.</p>
      </details>
      <button id="saveRoute">GeoJSON exportieren</button>
    </div>`
  document.body.append(el)
  const get=id=>el.querySelector('#'+id)
  for(const [id,icon] of Object.entries({dismiss:X,leave:ArrowLeft,globe:Globe,world:Map,near:Plus,far:Minus,home:RotateCcw,previous:ChevronLeft,next:ChevronRight,saveRoute:Download})){
    get(id).prepend(createElement(icon))
  }
  const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d')
  const select=el.querySelector('select')
  const host=el.querySelector('.atlasMap')
  const popup=get('entry')
  const gain=get('atlasHeight'),angle=get('tiltAngle')
  const alpha=get('oldAlpha'),old=get('oldSheet')
  let paint,preview,pinned=false,blend=0
  function sheet(){
    get('tiltValue').textContent=angle.value+'°'
    angle.style.setProperty('--pct',Number(angle.value)/55*100+'%')
    get('atlasGain').textContent=gain.value+'×'
    gain.style.setProperty('--pct',Number(gain.value)/8*100+'%')
    alpha.disabled=!old.checked
    blend=old.checked?Number(alpha.value)/100:0
    get('oldValue').textContent=Math.round(blend*100)+'%'
    get('credit').textContent=blend?'Roberts 1784':'Relief'
    alpha.style.setProperty('--pct',alpha.value+'%')
    draw()
  }
  angle.oninput=gain.oninput=alpha.oninput=old.onchange=sheet
  const sphere={type:'Sphere'},grid=geoGraticule10()
  const enabled=new Set(Object.keys(journeys))
  let earth,data,stops=[],lines=[],hits=[],active,globe=false,lon,lat,zoom,scale,frame
  const color=f=>journeys[f.properties.journey_id][2]
  function render(){
    frame=0
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||!data)return
    const dpr=Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    }
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.clearRect(0,0,w,h)
    const tilt=globe?0:Number(angle.value)*Math.PI/180
    // Use the same orthographic foreshortening for the vector overlays.
    const projection=globe?geoOrthographic():!tilt?geoNaturalEarth1():geoProjection((lambda,phi)=>{
      const [x,y]=geoNaturalEarth1Raw(lambda,phi)
      return [x,y*Math.cos(tilt)]
    })
    const pad=Math.min(45,w*.045,h*.065)
    projection.fitExtent([[pad,pad],[w-pad,h-pad-12]],sphere)
    scale=projection.scale()*zoom
    projection.scale(scale).clipExtent([[0,0],[w,h]])
    if(globe)projection.rotate([-lon,-lat])
    else projection.rotate([-lon,0]).center([0,lat])
    paint?.({w,h,dpr,globe,lon,lat,projection,blend,tilt,gain:Number(gain.value)})
    const path=geoPath(projection,ctx)
    function stroke(shape,ink,width,fill){
      ctx.beginPath();path(shape)
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke()
    }
    if(!paint){
      stroke(sphere,'#7caead',1,'#609da0')
      stroke(earth,'#8e9e84',.7,'#dfd4b8')
    }else{
      stroke(sphere,'#ffe7b077',1)
      if(zoom>3&&blend<.95)stroke(earth,'#2d473c66',.7)
    }
    if(blend<.8)stroke(grid,'#233c3c35',.6)
    ctx.lineJoin=ctx.lineCap='round'
    for(const f of lines){
      ctx.setLineDash(cook[f.properties.journey_id]?.dash||[])
      stroke(f,'#ffffe9d9',4.1)
      stroke(f,color(f),2.15)
    }
    ctx.setLineDash([])
    hits=[]
    for(const f of stops){
      if(globe&&geoDistance(point(f),[lon,lat])>Math.PI/2)continue
      const [x,y]=projection(point(f))
      if(x<0||x>w||y<0||y>h)continue
      hits.push({x,y,f})
    }
    hits.sort((a,b)=>Number(b.f===active)-Number(a.f===active))
    for(const {x,y,f} of [...hits].reverse()){
      const marker=markers[f.properties.journey_id]||markers.resolution
      const size=f===active?1.45:.9
      ctx.save()
      ctx.translate(x,y);ctx.scale(size,size)
      ctx.fillStyle=color(f);ctx.fill(marker)
      ctx.lineWidth=1.6;ctx.strokeStyle='white';ctx.stroke(marker)
      ctx.restore()
    }
    // Reserve room for controls and fit each label around earlier place names.
    const boxes=[[w-66,h-180,w,h],[0,h-31,w,h]]
    boxes.push([0,0,83,98])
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
        ctx.strokeStyle='#122e36e6';ctx.lineWidth=3;ctx.strokeText(name,left,top+13)
        ctx.fillStyle=f===active?'#ffe89a':'#fffdf3';ctx.fillText(name,left,top+13)
        break
      }
    }
    placeEntry()
  }
  function draw(){if(!frame)frame=requestAnimationFrame(render)}
  new ResizeObserver(draw).observe(canvas)
  function hideEntry(){
    popup.hidden=true
    pinned=false
    preview=null
    canvas.style.cursor=''
  }
  function placeEntry(){
    if(!preview)return
    const spot=hits.find(p=>p.f===preview)
    if(!spot){hideEntry();return}
    const {x,y}=spot
    const w=popup.offsetWidth,h=popup.offsetHeight
    const maxX=host.clientWidth-w-8,maxY=host.clientHeight-h-8
    let left=x+16,top=y-h/2
    if(left>maxX)left=x-w-16
    if(left<8){left=x-w/2;top=y>h+20?y-h-14:y+14}
    popup.style.left=clamp(left,8,maxX)+'px'
    popup.style.top=clamp(top,8,maxY)+'px'
  }
  function entry(f,lock){
    if(f===preview&&lock===pinned)return
    preview=f;pinned=lock
    const p=f.properties
    popup.classList.toggle('pinned',lock)
    popup.style.setProperty('--ink',color(f))
    popup.querySelector('.entryMeta').textContent=journeys[p.journey_id][0]+' · '+formatDate(p.date)
    popup.querySelector('h3').textContent=p.name
    popup.querySelector('p').textContent=p.description
    const source=popup.querySelector('.entrySource')
    source.textContent=lock?p.reference:'Zum Öffnen auf den Punkt klicken'
    if(lock&&p.source){
      const link=document.createElement('a')
      link.href=p.source;link.target='_blank';link.rel='noopener'
      link.textContent='Quelle ↗'
      source.append(' · ',link)
    }
    const visits=stops.filter(s=>point(s)[0]===point(f)[0]&&point(s)[1]===point(f)[1])
    const other=get('otherVisit')
    other.hidden=visits.length<2
    other.textContent='Besuch '+(visits.indexOf(f)+1)+' von '+visits.length+' · Weiter →'
    other.onclick=()=>focus(visits[(visits.indexOf(f)+1)%visits.length])
    get('dismiss').hidden=!lock
    popup.hidden=false
    if(!lock)placeEntry()
  }
  get('dismiss').onclick=()=>{hideEntry();canvas.focus()}
  el.addEventListener('cancel',e=>{
    if(pinned){e.preventDefault();hideEntry()}
  })
  function overview(id){
    hideEntry()
    if(id){
      const trip=journeys[id]
      lon=trip[3];lat=trip[4];zoom=trip[5]
      if(globe&&zoom>1)zoom*=.45
    }else{lon=globe?155:135;lat=globe?-24:0;zoom=1}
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
    }else box.textContent=stops.length?'Wähle eine Station auf der Karte oder in der Liste. Scrollen zum Zoomen, Umschalt + Scrollen zum Drehen des Globus.':'Schalte eine Reise ein, um ihre Stationen zu sehen.'
    draw()
  }
  function focus(f){
    if(!f)return
    active=f
    lon=point(f)[0]
    lat=point(f)[1]
    zoom=Math.max(zoom,globe?1.5:2.5)
    describe()
    entry(f,true)
  }
  function update(){
    hideEntry()
    const visible=[]
    select.replaceChildren(new Option('Station wählen','-1'))
    let index=0
    for(const [id,[name]] of Object.entries(journeys)){
      const checked=enabled.has(id)
      get('layer-'+id).checked=checked
      if(!checked)continue
      const group=document.createElement('optgroup')
      group.label=name
      for(const f of data.features){
        const p=f.properties
        if(p.journey_id!==id)continue
        visible.push(f)
        if(f.geometry.type==='Point')group.append(new Option(p.name+' · '+formatDate(p.date),String(index++)))
      }
      select.append(group)
    }
    stops=visible.filter(f=>f.geometry.type==='Point')
    lines=visible.filter(f=>f.geometry.type==='MultiLineString')
    // Draw the solid route beneath broken strokes on shared passages.
    lines.sort((a,b)=>Number(b.properties.journey_id==='resolution')-Number(a.properties.journey_id==='resolution'))
    if(!stops.includes(active))active=null
    get('saveRoute').disabled=!visible.length
    get('saveRoute').onclick=()=>download(JSON.stringify({type:'FeatureCollection',features:visible}),'Cook-Forster.geojson','application/geo+json')
    describe()
  }
  function isolate(ids){
    enabled.clear()
    ids.forEach(id=>enabled.add(id))
    update()
    overview(ids.length===1?ids[0]:null)
  }
  get('allCook').onclick=()=>isolate(Object.keys(cook))
  for(const [id,[name,dates,ink]] of Object.entries(journeys)){
    const row=document.createElement('div')
    const label=document.createElement('label')
    const check=document.createElement('input')
    check.id='layer-'+id
    check.type='checkbox';check.checked=true;check.style.accentColor=ink
    check.onchange=()=>{
      if(check.checked)enabled.add(id)
      else enabled.delete(id)
      update()
      if(enabled.size===1)overview([...enabled][0])
    }
    const voyage=cook[id]
    label.append(check)
    if(voyage){
      const sample=document.createElement('span')
      sample.innerHTML=`<svg width="35" height="16" viewBox="-18 -8 36 16" aria-hidden="true"><path d="M-18 0H18" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="${voyage.dash.join(' ')||'none'}"/><path d="${voyage.symbol}" fill="${ink}" stroke="white"/></svg>`
      label.append(sample)
      label.title=name+' · '+voyage.ships
    }
    label.append(voyage?name.split(' · ')[0]:name)
    const date=document.createElement('small');date.textContent=dates
    label.append(date)
    if(voyage){
      const ships=document.createElement('small')
      ships.textContent=voyage.ships
      label.append(ships)
    }
    const btn=document.createElement('button')
    btn.append(createElement(Scan))
    btn.title=name+' zentrieren'
    btn.setAttribute('aria-label',btn.title)
    btn.onclick=()=>{check.checked=true;enabled.add(id);update();overview(id)}
    row.append(label)
    if(voyage){
      const only=document.createElement('button')
      only.textContent='Nur'
      only.title='Nur '+name+' anzeigen'
      only.setAttribute('aria-label',only.title)
      only.onclick=()=>isolate([id])
      row.append(only)
    }
    row.append(btn)
    get(voyage?'cookList':'forsterList').append(row)
  }
  function changeProjection(isGlobe){
    globe=isGlobe
    get('mapTilt').hidden=globe
    host.classList.toggle("isGlobe",globe)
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
  function magnify(k){if(!pinned)hideEntry();zoom=clamp(zoom*k,1,80);draw()}
  get('near').onclick=()=>magnify(1.5)
  get('far').onclick=()=>magnify(1/1.5)
  trackpad(canvas,{
    swipe:(dx,dy)=>move(dx,dy),
    rotate:degrees=>{if(globe)move(-degrees*scale/57.3,0)},
    zoom:magnify
  })
  function move(dx,dy){
    hideEntry()
    lon=(lon-dx*57.3/scale+540)%360-180
    const verticalScale=globe?scale:scale*Math.cos(Number(angle.value)*Math.PI/180)
    lat=clamp(lat+dy*57.3/verticalScale,-90,90)
    draw()
  }
  canvas.onkeydown=e=>{
    const dir={ArrowUp:[0,28],ArrowDown:[0,-28],ArrowLeft:[28,0],ArrowRight:[-28,0]}[e.key]
    if(dir){e.preventDefault();move(...dir)}
    if(e.key==='+'||e.key==='=')magnify(1.4)
    if(e.key==='-')magnify(1/1.4)
  }
  function hit(e){
    const dist=p=>Math.hypot(p.x-e.offsetX,p.y-e.offsetY)
    return hits.filter(p=>dist(p)<(e.pointerType==='touch'?18:11)).sort((a,b)=>dist(a)-dist(b))[0]?.f
  }
  let drag
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,distance:0}
  }
  canvas.onpointermove=e=>{
    if(!drag&&e.pointerType!=='touch'&&!pinned){
      const f=hit(e)
      if(f){canvas.style.cursor='pointer';entry(f,false)}
      else hideEntry()
    }
    if(!drag||!e.isPrimary)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.distance+=Math.hypot(dx,dy)
    drag.x=e.clientX;drag.y=e.clientY
    if(drag.distance>4)move(dx,dy)
  }
  canvas.onpointerleave=()=>{if(!pinned)hideEntry()}
  canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return
    if(drag.distance<=4){
      const f=hit(e)
      if(f)focus(f)
      else hideEntry()
    }
    drag=null
  }
  get('leave').onclick=()=>el.close()
  el.onclose=()=>{hideEntry();if(location.hash.startsWith('#forster')&&!window.webkit?.messageHandlers?.mapHistory)history.replaceState(null,'',location.pathname+location.search)}
  async function load(url){
    const res=await fetch(url)
    if(!res.ok)throw Error('Reisekarte konnte nicht geladen werden.')
    return res.json()
  }
  async function prepare(){
    const surface=createSurface(host).catch(()=>{
      old.checked=false
      old.disabled=gain.disabled=true
      get('sheetError').hidden=false
    })
    const [land,features,renderSurface]=await Promise.all([load('./land.json'),load('./forster.geojson'),surface])
    earth=land
    data=features
    paint=renderSurface
    sheet()
    update()
    changeProjection(location.hash==='#forster-globe')
  }
  let loading
  return {
    get visible(){return el.open},
    close:()=>el.close(),
    async open(){
      el.showModal()
      if(!data){
        el.setAttribute('aria-busy','true')
        const controls=el.querySelectorAll('.atlasMap,.atlasPanel,.projections')
        controls.forEach(control=>control.inert=true)
        try{
          loading??=prepare()
          await loading
          get('atlasLoading').hidden=true
        }catch(error){
          loading=null
          el.close()
          throw error
        }finally{
          controls.forEach(control=>control.inert=false)
          el.removeAttribute('aria-busy')
        }
      }
      draw()
    }
  }
}
