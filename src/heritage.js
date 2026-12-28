import {createElement,ArrowLeft,Plus,Minus,House,X,ExternalLink,MapPin,ZoomIn} from 'lucide'
import {language,t as word,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {trackpad} from './trackpad.js'
import {fetch} from './files.js'
import {unpack,choose,tally,density,densityAt,topOf,ticks,CURVE,CELL,near,metres,matches,toMetres,toDegrees} from './heritageData.js'
import {typeNames} from './heritageTypes.js'
import {dotLayer} from './heritageDots.js'
import './heritage.css'

const t=(en,de)=>language==='de'?de:en
const num=n=>Math.round(n).toLocaleString(language)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
const year=y=>y==null?'?':y<0?num(-y)+' '+t('BCE','v. Chr.'):y+' '+t('CE','n. Chr.')
const icon=i=>createElement(i).outerHTML
const register='https://kulturarv.slks.dk/'

// West, south, east and north of the map in metres of UTM 32N, and of the density with the islands and the sea around.
const FRAME=[441000,6049000,893000,6403000],AREA=[430000,6030000,910000,6420000]
// From here on, in metres per pixel, single sites can be told apart and tapped.
const SINGLE=110,CLOSEST=1.5
// Towns bear the name they have today. Only the capital has another one in English and German.
const cities={Copenhagen:['Copenhagen','Kopenhagen'],Elsinore:['Helsingør','Helsingør']}
// Lightness falls evenly from few to many, so the order also shows without colour.
const ramp=[[246,239,217],[250,217,143],[244,170,84],[225,112,62],[179,58,72],[112,28,80],[56,14,58]]
const shade=f=>{
  const x=Math.max(0,Math.min(1,f))*(ramp.length-1),i=Math.min(ramp.length-2,Math.floor(x))
  return ramp[i].map((v,k)=>Math.round(v+(ramp[i+1][k]-v)*(x-i)))
}
// The coast comes from the fine tiles of src/shore.js. Which land behind it is not Danish: the German parts of the map in
// public/denmark, for the border on land, and two areas whose edges run through the sea, in degrees.
const COAST=['18-14','19-14'],HOME=['DK','NS'],GERMAN=['SS','HO','DI','LA','RU','ME']
const ABROAD=[
  [11.3,59.5,11.4,57.9,11.65,57.5,12,56.9,12.2,56.4,12.45,56.15,12.655,56.04,12.63,55.92,12.76,55.78,12.84,55.66,12.86,55.56,12.75,55.35,14,55.2,14.5,55.5,16,55.6,18,55.6,18,59.5],
  [6,55.066,8.5,55.066,8.58,54.95,8.58,54,9.75,54,9.75,54.84,10,54.81,10.3,54.68,10.9,54.62,11.3,54.59,11.9,54.5,12.4,54.75,13.3,54.8,14.6,54.8,18,54.7,18,52,6,52]
]

export function createHeritage(){
  const el=document.createElement('dialog')
  el.id='heritage'
  el.innerHTML=`<header><button class="plain" data-back>${icon(ArrowLeft)}</button><h1></h1><div class="spacer"></div></header>
    <aside class="controls"></aside>
    <div class="stage"><canvas class="ground"></canvas><canvas class="dots"></canvas><canvas class="names" tabindex="0" role="application"></canvas>
      <div class="zoom"><button data-in>${icon(Plus)}</button><button data-out>${icon(Minus)}</button><button data-home>${icon(House)}</button></div>
      <output class="where"></output><div class="legend"></div><div class="tip" hidden></div><div class="card" hidden></div><div class="notice" role="status" hidden></div></div>`
  document.body.append(el)
  const $=s=>el.querySelector(s)
  const header=$('header'),panel=$('.controls'),stage=$('.stage'),ground=$('.ground'),names=$('.names'),card=$('.card'),tip=$('.tip'),legend=$('.legend')
  musicButton(header)
  languageButton(header)
  const pen=ground.getContext('2d'),ink=names.getContext('2d'),dots=dotLayer($('.dots'),()=>draw())

  let data,land,heat,heatPicture,top=1,chosen=[],shown,loading,W=0,H=0,ratio=1,asked=0
  const pickOf={kind:'',era:'',heat:true,dots:true}
  const view={x:0,y:0,m:1000}
  let selected=null,spot=null,pointer=null

  // Geometry ----------------------------------------------------------------
  const px=x=>W/2+(x-view.x)/view.m,py=y=>H/2-(y-view.y)/view.m
  const ground2=([a,b])=>[view.x+(a-W/2)*view.m,view.y-(b-H/2)*view.m]
  // On a phone the key covers the foot of the map.
  const covered=()=>W<600?78:0
  const widest=()=>Math.max((FRAME[2]-FRAME[0])/Math.max(1,W-30),(FRAME[3]-FRAME[1])/Math.max(1,H-30-covered()))
  function limits(){
    view.m=Math.max(CLOSEST,Math.min(widest(),view.m))
    view.x=Math.max(FRAME[0],Math.min(FRAME[2],view.x))
    view.y=Math.max(FRAME[1],Math.min(FRAME[3],view.y))
  }
  function home(){Object.assign(view,{x:(FRAME[0]+FRAME[2])/2,y:(FRAME[1]+FRAME[3])/2-covered()/2*widest(),m:widest()});draw();moved()}
  function zoom(k,at=[W/2,H/2]){
    const [x,y]=ground2(at)
    view.m/=k
    view.m=Math.max(CLOSEST,Math.min(widest(),view.m))
    view.x=x-(at[0]-W/2)*view.m;view.y=y+(at[1]-H/2)*view.m
    limits();draw();moved()
  }
  function resize(){
    const whole=!W||view.m>=widest()*.999
    W=stage.clientWidth;H=stage.clientHeight;ratio=Math.min(2,devicePixelRatio||1)
    for(const c of [ground,names]){c.width=Math.round(W*ratio);c.height=Math.round(H*ratio)}
    dots.size(W,H,ratio)
    if(whole)home()
    else{limits();draw()}
  }

  // Files -------------------------------------------------------------------
  const read=file=>fetch('./'+file).then(r=>{if(!r.ok)throw Error(file);return r.json()})
  // A shape once as a path in metres, with the box it fills.
  function outline(points,closed=true){
    const path=new Path2D(),box=[Infinity,Infinity,-Infinity,-Infinity]
    for(let i=0;i<points.length;i+=2){
      const x=points[i]-FRAME[0],y=points[i+1]-FRAME[1]
      path[i?'lineTo':'moveTo'](x,y)
      box[0]=Math.min(box[0],points[i]);box[1]=Math.min(box[1],points[i+1]);box[2]=Math.max(box[2],points[i]);box[3]=Math.max(box[3],points[i+1])
    }
    if(closed)path.closePath()
    return {path,box}
  }
  const load=()=>loading??=Promise.all([read('heritage/denmark.json'),read('denmark/map.json'),read('denmark/detail.json'),...COAST.map(id=>read(`shore/${id}.json`))]).then(([records,map,detail,...coast])=>{
    data=unpack(records)
    const sea=new Path2D(),abroad=new Path2D(),waters=new Path2D(),frontier=new Path2D(),shape=line=>outline(metres(line,10000))
    const inside=({box})=>box[2]>AREA[0]-3e5&&box[0]<AREA[2]+3e5&&box[3]>AREA[1]-3e5&&box[1]<AREA[3]+3e5
    const add=(path,lines)=>{for(const line of lines){const one=shape(line);if(inside(one))path.addPath(one.path)}}
    // The sea is everything but land: it covers the density outside the coast.
    sea.rect(-3e6,-3e6,7e6,7e6)
    add(sea,coast.flat())
    add(waters,detail.lakes)
    add(abroad,GERMAN.flatMap(id=>detail.areas[map.units.indexOf(id)]))
    for(const line of ABROAD)abroad.addPath(outline(line.flatMap((v,i)=>i%2?[]:toMetres([v,line[i+1]]))).path)
    const own=HOME.map(id=>map.units.indexOf(id)),other=GERMAN.map(id=>map.units.indexOf(id))
    for(const [a,b,...line] of detail.borders)if(own.includes(a)&&other.includes(b)||own.includes(b)&&other.includes(a))frontier.addPath(outline(metres(line,10000),false).path)
    land={sea,abroad,waters,frontier,towns:map.towns.filter(([,,last])=>last===9999).map(([rank,,,lon,lat,en])=>({rank,at:toMetres([lon,lat]),names:cities[en]||[en,en]}))
      .filter(({at:[x,y]})=>x>AREA[0]-6e4&&x<AREA[2]+6e4&&y>AREA[1]-6e4&&y<AREA[3]+6e4).sort((a,b)=>a.rank-b.rank)}
  }).catch(error=>{loading=null;throw error})

  // Selection ---------------------------------------------------------------
  function refresh(){
    chosen=choose(data,pickOf.kind,pickOf.era)
    shown=new Uint8Array(data.count)
    for(const i of chosen)shown[i]=1
    heat=density(data,chosen,AREA)
    top=topOf(heat)
    paintHeat()
    dots.points(data,chosen,FRAME)
    if(selected!=null&&!shown[selected])close()
    controls();key();draw()
  }
  function paintHeat(){
    const {w,h,values}=heat
    heatPicture=document.createElement('canvas')
    heatPicture.width=w;heatPicture.height=h
    const context=heatPicture.getContext('2d'),image=context.createImageData(w,h)
    for(let r=0;r<h;r++)for(let c=0;c<w;c++)image.data.set([...shade((values[r*w+c]/top)**CURVE),255],((h-1-r)*w+c)*4)
    context.putImageData(image,0,0)
  }

  // Drawing -----------------------------------------------------------------
  function draw(){if(!asked&&el.open)asked=requestAnimationFrame(()=>{asked=0;paint()})}
  function paint(){
    if(!land||!W)return
    pen.setTransform(ratio,0,0,ratio,0,0)
    pen.fillStyle='#f6efd9'
    pen.fillRect(0,0,W,H)
    if(pickOf.heat){
      pen.imageSmoothingEnabled=true
      pen.imageSmoothingQuality='high'
      pen.drawImage(heatPicture,px(AREA[0]),py(AREA[1]+heat.h*CELL),heat.w*CELL/view.m,heat.h*CELL/view.m)
    }
    const s=ratio/view.m
    pen.setTransform(s,0,0,-s,px(FRAME[0])*ratio,py(FRAME[1])*ratio)
    pen.fillStyle='#e3e4df'
    pen.fill(land.abroad)
    pen.strokeStyle='#5f6b6e'
    pen.lineWidth=1.2*view.m
    pen.setLineDash([5*view.m,3*view.m])
    pen.stroke(land.frontier)
    pen.setLineDash([])
    pen.fillStyle='#cfdde2'
    pen.fill(land.sea,'evenodd')
    pen.fill(land.waters)
    dots.draw(view,pickOf.dots,FRAME)
    label()
    where()
  }
  function label(){
    ink.setTransform(ratio,0,0,ratio,0,0)
    ink.clearRect(0,0,W,H)
    const near=widest()/view.m,taken=[]
    ink.lineJoin='round'
    ink.textBaseline='middle'
    for(const {rank,at,names:both} of land.towns){
      if(rank>(near<2?0:near<5?1:2))break
      const x=px(at[0]),y=py(at[1]),name=both[language==='de'?1:0]
      if(x<-20||y<0||x>W+20||y>H)continue
      ink.font=`${rank?550:650} ${rank===0?13:12}px "Inter Variable",sans-serif`
      const wide=ink.measureText(name).width,box=[x-5,y-9,x+wide+12,y+9]
      if(taken.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))continue
      taken.push(box)
      ink.lineWidth=3.5;ink.strokeStyle='#fffdf5e6';ink.fillStyle='#1d2a2b'
      ink.beginPath();ink.arc(x,y,2.6,0,7);ink.stroke();ink.fill()
      ink.strokeText(name,x+8,y);ink.fillText(name,x+8,y)
    }
    // Scale
    const step=[1e5,5e4,2e4,1e4,5e3,2e3,1e3,500,200,100,50].find(d=>d/view.m<=110)||50,long=step/view.m,sy=H-(W<600&&!legend.hidden?legend.offsetHeight+22:14)
    ink.font='550 12px "Inter Variable",sans-serif'
    ink.strokeStyle='#fffdf5e6';ink.lineWidth=5
    ink.beginPath();ink.moveTo(14,sy);ink.lineTo(14+long,sy);ink.stroke()
    ink.strokeStyle='#1d2a2b';ink.lineWidth=2;ink.stroke()
    const text=step>=1000?step/1000+' km':step+' m'
    ink.lineWidth=3.5;ink.strokeStyle='#fffdf5e6';ink.strokeText(text,14,sy-12);ink.fillStyle='#1d2a2b';ink.fillText(text,14,sy-12)
    const at=selected!=null?[data.x[selected],data.y[selected]]:spot
    if(at){
      ink.beginPath();ink.arc(px(at[0]),py(at[1]),selected!=null?10:10000/view.m,0,7)
      ink.lineWidth=5;ink.strokeStyle='#fffdf5e6';ink.stroke()
      ink.lineWidth=2.2;ink.strokeStyle='#0b5c4d';ink.stroke()
    }
  }
  function where(){
    const [x,y]=ground2(pointer||[W/2,H/2]),[lon,lat]=toDegrees([x,y])
    $('.where').textContent=lat.toFixed(4)+', '+lon.toFixed(4)
  }

  // Texts -------------------------------------------------------------------
  const typeName=({item:[,type]})=>typeNames[type]?.[language==='de'?1:0]||type||t('Unspecified','Ohne Angabe')
  const spanText=({item:[,,a,b]})=>a==null&&b==null?t('undated','undatiert'):a!=null&&a<=-250000?(b===1066?t('prehistoric, no closer date','vorgeschichtlich, nicht näher datiert'):t('before ','vor ')+year(b)):a===b?year(a):year(a)+' – '+year(b)
  const leading=i=>{
    const list=data.finds[data.set[i]]
    return list.find(f=>matches([f],pickOf.kind,pickOf.era))||list[0]
  }
  const title=i=>{const f=leading(i);return f?typeName(f):t('Site without details','Fundstelle ohne Angaben')}
  function controls(){
    const {kinds,eras}=tally(data,pickOf.kind,pickOf.era),held=document.activeElement?.dataset?.pick
    const options=(list,all,now)=>`<option value="">${all}</option>`+(now&&!list.some(([k])=>k===now)?[...list,[now,0]]:list).map(([k,n])=>`<option value="${esc(k)}"${k===now?' selected':''}>${esc(word(k))} (${num(n)})</option>`).join('')
    const study=panel.querySelector('.studyHead')
    const box=document.createElement('div')
    box.innerHTML=`<section><h2>${t('Known sites in Denmark','Bekannte Fundstellen in Dänemark')}</h2>
        <p>${t('Every dot is an entry in the national register of finds and monuments, from the Ice Age to modern times. Zoom in and tap one for its record.','Jeder Punkt ist ein Eintrag im nationalen Register der Funde und Denkmäler, von der Eiszeit bis in die Neuzeit. Nah heranzoomen und antippen öffnet die Angaben.')}</p>
        <label>${t('Period','Zeit')}<select data-pick="era">${options(eras,t('All periods','Alle Zeiten'),pickOf.era)}</select></label>
        <label>${t('Kind of site','Art der Fundstelle')}<select data-pick="kind">${options(kinds,t('All kinds','Alle Arten'),pickOf.kind)}</select></label>
        <p class="count" role="status"><b>${num(chosen.length)}</b> ${t('records at','Einträge an')} <b>${num(heat.locations)}</b> ${t('locations','Orten')}</p>
        <label class="check"><input type="checkbox" data-layer="heat"${pickOf.heat?' checked':''}>${t('Density','Dichte')}</label>
        <label class="check"><input type="checkbox" data-layer="dots"${pickOf.dots?' checked':''}>${t('Single sites','Einzelne Fundstellen')}</label></section>
      <section><h2>${t('How to read it','So ist sie zu lesen')}</h2>
        <p>${t('The colour counts different locations within 10 km of each point. The scale follows the chosen period and kind.','Die Farbe zählt verschiedene Orte im Umkreis von 10 km. Die Skala richtet sich nach der gewählten Zeit und Art.')}</p>
        <p>${t('Dense areas are not simply where most people lived. They also show where museums searched, where roads and houses were built, and where ploughing spared the monuments.','Dichte Gebiete sind nicht einfach die am stärksten bewohnten. Sie zeigen auch, wo Museen gesucht haben, wo gebaut wurde und wo der Pflug die Denkmäler verschont hat.')}</p>
        <p>${t('Many sites have only a broad date. They appear under “Broad or multiple”. Positions are those of the register and can be approximate. Sites on the sea bed are dots without colour.','Viele Fundstellen sind nur grob datiert. Sie stehen unter „Epochenübergreifend“. Die Lage stammt aus dem Register und kann ungefähr sein. Fundstellen am Meeresgrund sind Punkte ohne Farbe.')}</p>
        <p>${t('Protected monuments may be visited with care. Digging and searching with a detector there are forbidden.','Geschützte Denkmäler darf man achtsam besuchen. Graben und Sondeln sind dort verboten.')}</p></section>
      <section><h2>${t('Source','Quelle')}</h2><p><a href="${register}data" target="_blank" rel="noopener">Fund og Fortidsminder</a>, Slots- og Kulturstyrelsen, ${data.date}. ${t('Coast and towns as on the map of Danish history.','Küste und Städte wie auf der Karte der dänischen Geschichte.')}</p></section>`
    panel.replaceChildren(...study?[study]:[],box)
    if(held)panel.querySelector(`[data-pick=${held}]`)?.focus()
  }
  function key(){
    legend.hidden=!pickOf.heat
    legend.innerHTML=`<b>${t('Different locations within 10\u00a0km','Verschiedene Orte im Umkreis von 10\u00a0km')}</b><i style="background:linear-gradient(90deg,${ramp.map(c=>`rgb(${c})`).join()})"></i><span>${ticks(top).map((n,i)=>`<small>${num(n)}${i===4?'+':''}</small>`).join('')}</span>`
  }
  const close=()=>{selected=spot=null;card.hidden=true;draw()}
  const head=text=>`<button class="shut" data-shut aria-label="${t('Close','Schließen')}">${icon(X)}</button><h3>${esc(text)}</h3>`
  function open(i){
    selected=i;spot=null
    const {place,x,y}=data,all=near(data,x[i],y[i],1,k=>shown[k]&&place[k]===place[i]),others=all.filter(k=>k!==i)
    const [lon,lat]=toDegrees([x[i],y[i]]),spotText=lat.toFixed(5)+','+lon.toFixed(5),list=data.finds[data.set[i]]
    card.innerHTML=head(title(i))+`<ul>${list.slice(0,8).map(f=>`<li><b>${esc(typeName(f))}</b>${typeNames[f.item[1]]?` <i lang="da">${esc(f.item[1].replace(/, uspec undergruppe| \(uspec.*\)/,''))}</i>`:''}<small>${esc(word(f.period))} · ${esc(spanText(f))}</small></li>`).join('')}</ul>
      ${list.length>8?`<p>${t('and','und')} ${num(list.length-8)} ${t('more in the record','weitere im Eintrag')}</p>`:''}
      <p>${data.ref[i]?t('Site no.','Nr.')+' '+esc(data.ref[i])+' · ':''}${lat.toFixed(5)}, ${lon.toFixed(5)}${data.kept[i]==='1'?'<br>'+t('Protected monument','Geschütztes Denkmal'):''}</p>
      <div class="links"><a href="${register}lokaliteter/${data.id[i]}" target="_blank" rel="noopener">${icon(ExternalLink)}${t('Record (Danish)','Eintrag (dänisch)')}</a><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spotText)}" target="_blank" rel="noopener">${icon(MapPin)}Google Maps</a></div>
      ${others.length?`<p>${t('Also at this point','Ebenfalls an diesem Punkt')}</p><div class="same">${others.slice(0,12).map(k=>`<button data-site="${k}">${esc(title(k))}</button>`).join('')}</div>`:''}`
    card.hidden=false;card.scrollTop=0;tip.hidden=true
    draw()
  }
  function openSpot(at){
    selected=null;spot=at
    card.innerHTML=head(num(densityAt(heat,...at))+' '+t('locations','Orte'))+`<p>${t('within about 10 km of this point, with the chosen period and kind.','im Umkreis von etwa 10 km um diesen Punkt, für die gewählte Zeit und Art.')}</p><div class="links"><button data-near>${icon(ZoomIn)}${t('Show the single sites','Einzelne Fundstellen zeigen')}</button></div>`
    card.hidden=false
    draw()
  }
  const reach=()=>12*view.m
  const at=point=>near(data,...ground2(point),reach(),i=>shown[i])
  function hover(point){
    const i=point&&data&&pickOf.dots&&view.m<=SINGLE?at(point)[0]:undefined
    names.style.cursor=i===undefined?'':'pointer'
    tip.hidden=i===undefined
    if(i===undefined)return
    const f=leading(i)
    tip.innerHTML=`<b>${esc(title(i))}</b>${f?esc(spanText(f)):''}`
    tip.style.left=Math.min(W-tip.offsetWidth-8,point[0]+14)+'px'
    tip.style.top=(point[1]+tip.offsetHeight+22>H?point[1]-tip.offsetHeight-12:point[1]+14)+'px'
  }

  // Input -------------------------------------------------------------------
  let later
  // The address follows the map, so that a view can be shared.
  function moved(){
    clearTimeout(later)
    later=setTimeout(()=>{if(el.open&&data)el.dispatchEvent(new CustomEvent('viewchange',{detail:address()}))},300)
  }
  function address(){
    const q=new URLSearchParams()
    if(view.m<widest()*.98){const [lon,lat]=toDegrees([view.x,view.y]);q.set('at',[lat.toFixed(4),lon.toFixed(4),Math.round(view.m*10)/10].join())}
    if(pickOf.era)q.set('period',pickOf.era)
    if(pickOf.kind)q.set('kind',pickOf.kind)
    return q.size?'?'+q.toString().replaceAll('%2C',','):''
  }
  const local=e=>{const r=names.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  trackpad(names,{zoom:k=>zoom(k,pointer||undefined),rotate(){},swipe:(dx,dy)=>{view.x-=dx*view.m;view.y+=dy*view.m;limits();draw();moved()}})
  const fingers=new Map()
  let travelled=0
  names.addEventListener('pointerdown',e=>{
    if(!fingers.size)travelled=0
    fingers.set(e.pointerId,local(e))
    names.setPointerCapture(e.pointerId)
  })
  names.addEventListener('pointermove',e=>{
    const now=local(e),last=fingers.get(e.pointerId)
    pointer=e.pointerType==='touch'?null:now
    if(last){
      const other=[...fingers].find(([id])=>id!==e.pointerId)?.[1]
      travelled+=Math.hypot(now[0]-last[0],now[1]-last[1])
      fingers.set(e.pointerId,now)
      if(other){
        const before=Math.hypot(last[0]-other[0],last[1]-other[1]),after=Math.hypot(now[0]-other[0],now[1]-other[1])
        if(before>5)zoom(after/before,[(now[0]+other[0])/2,(now[1]+other[1])/2])
      }else{
        view.x-=(now[0]-last[0])*view.m;view.y+=(now[1]-last[1])*view.m
        limits();draw();moved()
      }
      tip.hidden=true
    }else if(land){hover(pointer);where()}
  })
  names.addEventListener('pointerup',e=>{
    fingers.delete(e.pointerId)
    if(travelled>6||fingers.size||e.button||!data)return
    const point=local(e),i=pickOf.dots&&view.m<=SINGLE?at(point)[0]:undefined
    if(i!==undefined)open(i)
    else if(!card.hidden)close()
    else if(view.m>SINGLE&&pickOf.heat)openSpot(ground2(point))
  })
  names.addEventListener('pointercancel',e=>fingers.delete(e.pointerId))
  names.addEventListener('pointerleave',()=>{pointer=null;hover(null)})
  names.addEventListener('dblclick',e=>zoom(2,local(e)))
  names.addEventListener('keydown',e=>{
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
    if(step){view.x+=step[0]*60*view.m;view.y+=step[1]*60*view.m;limits();draw();moved()}
    else if(e.key==='+')zoom(1.5)
    else if(e.key==='-')zoom(1/1.5)
    else if(e.key==='Enter'&&data){
      const i=pickOf.dots&&view.m<=SINGLE?near(data,view.x,view.y,60*view.m,i=>shown[i])[0]:undefined
      if(i===undefined)openSpot([view.x,view.y])
      else open(i)
    }else return
    e.preventDefault()
  })
  panel.addEventListener('change',e=>{
    const {pick,layer}=e.target.dataset
    if(pick){pickOf[pick]=e.target.value;refresh();moved()}
    if(layer){pickOf[layer]=e.target.checked;key();draw()}
  })
  el.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    if('back' in b.dataset)el.close()
    if('in' in b.dataset)zoom(1.6)
    if('out' in b.dataset)zoom(1/1.6)
    if('home' in b.dataset)home()
    if('shut' in b.dataset)close()
    if('near' in b.dataset){const [x,y]=spot;Object.assign(view,{x,y,m:40});close();limits();draw();moved()}
    if(b.dataset.site)open(+b.dataset.site)
  })
  el.addEventListener('cancel',e=>{if(e.target===el&&!card.hidden){e.preventDefault();close()}})
  new ResizeObserver(()=>{if(el.open&&stage.clientWidth)resize()}).observe(stage)
  onLanguage(()=>{
    const name=t('Heat map of Danish sites','Dichtekarte dänischer Fundstellen')
    el.setAttribute('aria-label',name)
    $('h1').textContent=name
    names.setAttribute('aria-label',t('Map. Drag to move, scroll to zoom, Enter opens what lies in the middle.','Karte. Ziehen bewegt, Scrollen zoomt, Enter öffnet, was in der Mitte liegt.'))
    for(const [s,en,de] of [['[data-back]','Back to Orbiseum','Zurück zu Orbiseum'],['[data-in]','Zoom in','Vergrößern'],['[data-out]','Zoom out','Verkleinern'],['[data-home]','All of Denmark','Ganz Dänemark']]){
      $(s).title=t(en,de)
      $(s).setAttribute('aria-label',t(en,de))
    }
    if(!heat)return
    controls();key()
    if(selected!=null)open(selected)
    else if(spot)openSpot(spot)
    draw()
  })

  function follow(link){
    const q=new URLSearchParams(link.split('?')[1]||''),[lat,lon,m]=(q.get('at')||'').split(',').map(Number)
    pickOf.era=q.get('period')||''
    pickOf.kind=q.get('kind')||''
    const known=tally(data,'','')
    if(!known.eras.some(([k])=>k===pickOf.era))pickOf.era=''
    if(!known.kinds.some(([k])=>k===pickOf.kind))pickOf.kind=''
    if(Number.isFinite(lat)&&Number.isFinite(lon)&&m>0){
      const [x,y]=toMetres([lon,lat])
      Object.assign(view,{x,y,m})
      limits()
    }
  }
  return Object.assign(el,{
    async start(link='#heritage'){
      if(!el.open)el.showModal()
      const first=!data,note=$('.notice')
      if(first){note.hidden=false;note.textContent=t('Loading…','Wird geladen …')}
      try{await load()}
      catch{note.textContent=t('The sites could not be loaded. Check the connection and try again.','Die Fundstellen ließen sich nicht laden. Bitte die Verbindung prüfen und erneut versuchen.');return}
      note.hidden=true
      if(first)resize()
      if(first||link.includes('?')){follow(link);refresh()}
      draw()
    },
    place(){
      const kept={...view},picked={...pickOf},site=selected
      return ()=>{Object.assign(view,kept);Object.assign(pickOf,picked);refresh();if(site!=null)open(site)}
    }
  })
}
