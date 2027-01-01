import {enlargeable} from './enlarge.js'
import {createElement,ArrowLeft,ArrowUpRight,Focus,Cloud,Globe,Maximize,Minimize,Minus,Pause,Plane,Play,Plus,RotateCcw,Route,Search,Tag} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {sureMark} from './certainty.js'
import {musicButton} from './musicSwitch.js'
import {openLink} from './links.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {fetch,locate} from './files.js'
import {fillScreen} from './fullScreen.js'
import {holding} from './holding.js'
import {photoChanged,photoStage} from './photoStage.js'
import './zeppelins.css'

const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const icon=createElement
const groups=[
  ['early',['The first Zeppelins','Die ersten Zeppeline']],['airline',['The first airline','Die erste Fluglinie']],['war',['First World War','Erster Weltkrieg']],
  ['ocean',['Across the oceans','Über die Ozeane']],['others',['Other builders','Andere Erbauer']],['today',['Today','Heute']]
]
const cameras=[['follow',['Behind','Hinten'],['Behind the ship','Hinter dem Schiff']],['side',['Side','Seite'],['From the side','Von der Seite']],['front',['Front','Vorn'],['From the front','Von vorn']],['high',['Above','Oben'],['From high above','Von hoch oben']],['cabin',['Gondola','Gondel'],['From the gondola','Aus der Gondel']],['map',['Route','Route'],['The whole route','Die ganze Route']]]
/** The history globe shows some of the flights as expeditions of Discovering the World. */
const journeys={world1929:'zeppelin',africa1917:'l59-africa',america1924:'lz126-atlantic',america1928:'graf-america',orient1929:'graf-orient',brazil1930:'graf-brazil',arctic1931:'graf-arctic',hindenburg1937:'hindenburg',norge:'norge',pole1926:'norge',italia:'italia'}
const number=(v,digits=0)=>v.toLocaleString(language==='de'?'de':'en',{maximumFractionDigits:digits})
/** 1917-11-21 08:30 in words, as exact as it is given. */
export function moment(s,lang=language){
  const [day,time]=s.split(' '),parts=day.split('-'),d=new Date(`${parts[0]}-${parts[1]||'01'}-${parts[2]||'01'}T12:00Z`)
  const text=parts.length<2?parts[0]:d.toLocaleDateString(lang==='de'?'de':'en-GB',{...parts[2]&&{day:'numeric'},month:'long',year:'numeric',timeZone:'UTC'})
  return time?`${text}, ${time}${lang==='de'?' Uhr':''}`:text
}
const brief=s=>{const [y,m,d]=s.split(' ')[0].split('-');return !m?y:new Date(`${y}-${m}-${d||'01'}T12:00Z`).toLocaleDateString(language==='de'?'de':'en-GB',{...d&&{day:'numeric'},month:'short',year:'numeric',timeZone:'UTC'})}

/** The section on the Zeppelins: flights to follow over the relief of the Earth, a gallery of models and life stories. */
export function createZeppelins(leave){
  const el=make('dialog')
  el.id='zeppelins'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="zepList"><div class="zepTabs" role="group"></div><label class="zepSearch"><input type="search"></label><nav></nav></div>
    <section class="zepStage"><div class="zepView"></div><div class="zepWall" hidden></div><div class="zepStand" hidden></div>
      <div class="zepModes" role="group"></div><div class="zepSwitches" role="group"></div><div class="zepZoom"></div><p class="zepNote"></p>
      <div class="zepTold" hidden></div><div class="zepPlayer" hidden></div></section>
    <article class="zepPage" tabindex="-1"></article>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),nav=q('.zepList nav'),tabs=q('.zepTabs'),search=q('[type=search]'),page=q('.zepPage'),stage=q('.zepView'),wall=q('.zepWall'),stand=q('.zepStand'),modes=q('.zepModes'),switches=q('.zepSwitches'),player=q('.zepPlayer'),note=q('.zepNote'),told=q('.zepTold')
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  q('.zepSearch').prepend(icon(Search))
  const lists={flights:['Flyovers','Rundflüge'],ships:['Airships','Luftschiffe'],people:['People','Menschen']}
  let data=null,scene=null,model=null,list='flights',current=null,asked=0
  const kept={clouds:true,names:true,line:true}
  const shipOf=f=>data.ships.find(s=>s.id===f.ship),groupOf=x=>list==='people'?'person':x.way?x.war?'war':shipOf(x).g:x.g
  const photo=x=>x.pic&&locate(`./zeppelins/photos/${x.pic[0]}.webp`),model3=id=>locate(`./zeppelins/ships/${id}.webp`)
  const flying=()=>scene?.mode==='flight'
  // Full screen for the picture alone. A phone that has none for a page still gives it the whole window.
  const whole=()=>el.classList.contains('immersive')
  function screenLabel(){
    const b=switches.querySelector('.zepFull')
    if(!b)return
    b.replaceChildren(icon(whole()?Minimize:Maximize))
    b.title=whole()?t('Exit full screen','Vollbild beenden'):t('Full screen','Vollbild')
    b.setAttribute('aria-label',b.title)
  }
  function fullscreen(on){
    if(on===whole())return
    el.classList.toggle('immersive',on)
    screenLabel()
    fillScreen(q('.zepStage'),on,whole)
  }
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&whole()){el.classList.remove('immersive');screenLabel()}})
  el.addEventListener('cancel',e=>{if(whole()){e.preventDefault();fullscreen(false)}})

  const found=()=>{
    const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return data[list].filter(x=>words.every(w=>x.words.includes(w)))
  }
  function fillList(){
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.list===list))
    const all=found(),row=x=>{
      const b=button('',()=>show(x),make('strong','',of(x.n)),make('small','',list==='people'?of(x.y):list==='ships'?x.a.slice(0,4):x.y))
      b.dataset.item=x.id
      return make('li','',b)
    }
    const sorted=list==='people'?[['person',['People','Menschen']]]:groups
    nav.replaceChildren(...sorted.map(([id,name])=>[id,name,all.filter(x=>groupOf(x)===id)]).filter(g=>g[2].length).map(([id,name,items])=>make('div','zepGroup '+id,make('h2','',make('i'),of(name)),make('ul','',...items.map(row)))))
    if(!all.length)nav.append(make('p','zepNothing',t('Nothing matches.','Nichts passt dazu.')))
    mark()
  }
  function mark(){
    for(const b of nav.querySelectorAll('[data-item]'))b.toggleAttribute('aria-current',b.dataset.item===current?.id)
    const active=nav.querySelector('[aria-current]')
    if(active&&nav.scrollHeight>nav.clientHeight){const a=active.getBoundingClientRect(),n=nav.getBoundingClientRect();if(a.top<n.top||a.bottom>n.bottom)nav.scrollTop+=a.top-n.top-n.height/2}
    const sky=wall.hidden&&stand.hidden,going=flying()&&sky
    modes.hidden=!going;player.hidden=!going;switches.hidden=!sky;q('.zepZoom').hidden=!sky
    if(!going){told.hidden=true;fullscreen(false)}
    for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.camera===scene?.cameraName))
    for(const b of switches.children){if(b.dataset.show)b.setAttribute('aria-pressed',String(kept[b.dataset.show]));b.hidden=!going&&b.dataset.show!=='names'}
    note.hidden=!sky||going
    note.textContent=scene?.mode==='route'?t('Drag to turn, pinch or scroll to come closer.','Ziehen zum Drehen, zwei Finger oder Mausrad für nah und fern.'):t('Tap a line to read about the flight. Drag to turn the globe.','Eine Linie antippen, um mehr zu lesen. Ziehen dreht den Globus.')
    el.dataset.view=going?'flight':sky?'globe':stand.hidden?'wall':'stand'
    photoChanged()
  }
  const fill=(...parts)=>page.replaceChildren(...parts.filter(Boolean))
  const outward=(text,href)=>Object.assign(make('a','',text,icon(ArrowUpRight)),{href,target:'_blank',rel:'noopener'})
  const facts=rows=>make('dl','',...rows.filter(r=>r[1]).flatMap(([a,b])=>[make('dt','',a),make('dd','',b)]))
  const picture=(src,alt,by)=>make('figure','',enlargeable(Object.assign(new Image(),{src,alt})),by&&make('figcaption','',by))
  const tile=(x,src)=>button('',()=>show(x),src&&Object.assign(new Image(),{src,alt:'',loading:'lazy'}),make('strong','',of(x.n)),make('small','',of(x.t||x.y)))
  const pick=(ids,from)=>ids.map(id=>data[from].find(x=>x.id===id))
  const globeLink=()=>make('div','zepActions',button('',()=>openLink('#history?area=ž'),icon(Globe),t('Map with all events','Karte mit allen Ereignissen')))
  const modelOf=no=>data.ships.find(s=>s.no==='LZ '+no)
  /** A table of ships from the list of every Zeppelin. */
  function register(rows){
    const cell=(tag,...parts)=>make(tag,'',...parts),head=cell('tr',...[['No.','Nr.'],['Name','Name'],['First flight','Erste Fahrt'],['End','Ende']].map(h=>Object.assign(cell('th',of(h)),{scope:'col'})))
    return make('div','zepFleet',cell('table',cell('thead',head),cell('tbody',...rows.map(([no,name,first,end,,en,de])=>{
      const ship=modelOf(no)
      return cell('tr',cell('td',no),cell('td',ship&&ship!==current?button('',()=>show(ship),name):name),cell('td',brief(first)),cell('td',`${t(en,de)}, ${brief(end)}`))
    }))))
  }
  function welcome(){
    const built=data.ships.filter(s=>/^LZ \d/.test(s.no)).length
    const exact=make('details','',make('summary','',t('How exact is this?','Wie genau ist das?')),
      make('p','',t('Places, days and times come from the sources named with each flight. Between the places the way is drawn by hand; logs of the raids often contradict each other. The ship, her height and the mountains are drawn much larger than they were. Clouds and the finest grain of the ground are made up. Day and night follow the time of the place; on journeys of many weeks it stays day.','Orte, Tage und Uhrzeiten stammen aus den Quellen, die bei jeder Fahrt stehen. Dazwischen ist der Weg von Hand gezeichnet; die Berichte über die Angriffe widersprechen sich oft. Schiff, Höhe und Berge sind viel größer gezeichnet, als sie waren. Wolken und die feinste Körnung des Bodens sind erfunden. Tag und Nacht folgen der Ortszeit; auf Reisen von vielen Wochen bleibt es Tag.')),
      make('p','',t('The models follow published measures and photographs. The ships of 1936 to 1940 carried swastikas on their tail fins. The models leave them out.','Die Modelle folgen veröffentlichten Maßen und Fotografien. Die Schiffe von 1936 bis 1940 trugen Hakenkreuze auf den Leitwerken. Die Modelle zeigen sie nicht.')),
      make('p','',t('Photographs: H. Vissering, “Zeppelin” (1922), and Library of Congress.','Fotografien: H. Vissering, „Zeppelin“ (1922), und Library of Congress.')))
    if(list==='ships')return fill(make('p','zepKicker',t('Gallery','Galerie')),make('h2','',t('Airships from LZ 1 to today','Luftschiffe von LZ 1 bis heute')),
      make('p','',t(`119 rigid airships of the Zeppelin works flew between 1900 and 1940. ${built} of them stand here with a modern successor and ${data.ships.length-built-1} airships of other builders. Choose one to turn it, to look inside and to read its life story.`,`119 Starrluftschiffe der Zeppelin-Werke fuhren zwischen 1900 und 1940. Hier stehen ${built} von ihnen, ein heutiger Nachfolger und ${data.ships.length-built-1} Luftschiffe anderer Erbauer. Wählen Sie eines, um es zu drehen, hineinzuschauen und seine Geschichte zu lesen.`)),
      make('p','',t('The longest, LZ 129 Hindenburg, measured 245 metres. An Airbus A380 is 73 metres long.','Das längste, LZ 129 Hindenburg, maß 245 Meter. Ein Airbus A380 ist 73 Meter lang.')),globeLink(),
      make('h3','',t('Every Zeppelin, LZ 1 to LZ 130','Alle Zeppeline, LZ 1 bis LZ 130')),make('p','',t('Ships in bold stand here as models. The numbers 70, 115 to 119, 122 to 125 and 128 were planned or begun but never flew.','Schiffe in Fettschrift stehen hier als Modell. Die Nummern 70, 115 bis 119, 122 bis 125 und 128 waren geplant oder begonnen, fuhren aber nie.')),register(data.fleet),exact)
    if(list==='people')return fill(make('p','zepKicker',t('Life stories','Lebensläufe')),make('h2','',t('The people behind the airships','Die Menschen hinter den Luftschiffen')),
      make('div','zepTiles',...data.people.map(x=>tile(x,photo(x)))),globeLink())
    fill(make('p','zepKicker',t('Airships 1900 to today','Luftschiffe 1900 bis heute')),make('h2','',t('Flying with the Zeppelins','Mit den Zeppelinen unterwegs')),
      make('p','',t('Count Zeppelin’s giants carried the first airline passengers, bombed London, crossed the Atlantic and circled the world. Choose a flight and follow the ship over the landscape.','Die Riesen des Grafen Zeppelin trugen die ersten Fluggäste, bombardierten London, überquerten den Atlantik und umrundeten die Erde. Wählen Sie eine Fahrt und folgen Sie dem Schiff über die Landschaft.')),
      make('div','zepTiles',...pick(['world1929','africa1917','hindenburg1937','first1900','arctic1931','london1915'],'flights').map(f=>tile(f,photo(f)||model3(f.ship)))),globeLink(),exact)
  }
  const steps=x=>{const all=found(),i=all.indexOf(x),step=by=>{const n=all[i+by];return n&&button('zepStep',()=>show(n,false),by<0?icon(ArrowLeft):'',of(n.n),by>0?make('span','',icon(ArrowUpRight)):'')};return make('div','zepSteps',i>0&&step(-1),i>=0&&step(1))}
  const top=text=>button('zepAll',()=>back(),icon(ArrowLeft),text),source=x=>make('p','zepSource',x.more?t('Sources: ','Quellen: '):t('Source: ','Quelle: '),...[x.src,...x.more||[]].flatMap((s,i)=>[i?', ':'',outward(...s)]))
  const life=x=>[make('h3','',t('Life story','Lebenslauf')),make('ul','zepLife',...x.life.map(([d,en,de])=>make('li','',make('b','',brief(d)),make('span','',t(en,de)))))]
  const link=(x,sign,extra)=>make('li','',button('',()=>show(x),icon(sign),make('span','',of(x.n)),extra&&make('small','',extra)))
  /** How the ship was held at her stops, each place once. */
  function moorings(x){
    const seen=new Map()
    for(const s of x.way)if(s[7]?.t)seen.set(s[2]+s[7].t[0],[of(s.slice(2,4)),of(s[7].t)])
    return seen.size?[make('h3','',t('How she was held','So wurde sie gehalten')),...[...seen.values()].map(([name,text])=>{const p=make('p');p.append(make('strong','',name+'. '),text);return p})]:[]
  }
  /** The other ships of the same type. */
  function sisters(x){
    const mine=data.fleet.find(r=>'LZ '+r[0]===x.no),rows=mine?.[4]?data.fleet.filter(r=>r[4]===mine[4]&&r!==mine):[]
    return rows.length?[make('h3','',t(`Her sisters, type ${mine[4]}`,`Ihre Schwestern, Typ ${mine[4]}`)),register(rows)]:[]
  }
  function story(x){
    if(x.way){
      const ship=shipOf(x),first=x.way.find(s=>s.length>4),last=x.way.findLast(s=>s.length>4)
      return fill(top(t('All flyovers','Alle Rundflüge')),make('p','zepKicker',of(groups.find(g=>g[0]===(x.war?'war':ship.g))[1])),make('h2','',of(x.n)),make('p','zepLead',of(x.t)),
        make('div','zepActions',button('main',()=>fly(x),icon(Play),t('Follow the flight','Mitfliegen')),journeys[x.id]&&button('',()=>openLink('#'+journeys[x.id]),icon(Globe),t('As an expedition','Als Expedition'))),
        picture(photo(x)||model3(x.ship),t(`Picture of ${x.n[0]}`,`Bild zu ${x.n[1]}`),x.pic?.[1]),make('p','',of(x.p)),
        facts([[t('Start','Start'),`${t(first[2],first[3])}, ${moment(first[4])}`],[t('End','Ende'),`${t(last[2],last[3])}, ${moment(last[4])}`],[t('Distance','Strecke'),t('about ','etwa ')+number(x.km)+' km']]),
        make('h3','',t('The ship','Das Schiff')),make('ul','zepLinks',link(ship,Plane,number(ship.size[0],1)+' m')),...moorings(x),source(x),steps(x))
    }
    if(x.size){
      const [long,wide,gas]=x.size,flights=data.flights.filter(f=>f.ship===x.id),bar=(text,m)=>{const s=make('span');s.style.width=m/245*100+'%';return [make('em','',`${text}, ${number(m,1)} m`),s]}
      return fill(top(t('Gallery','Galerie')),make('p','zepKicker',of(groups.find(g=>g[0]===x.g)[1])),make('h2','',of(x.n)),make('p','',sureMark('model','estimated',['The model follows the published length and diameter and photographs. Small parts are simplified.','Das Modell folgt der veröffentlichten Länge, dem Durchmesser und Fotos. Kleine Teile sind vereinfacht.'])),make('p','zepLead',of(x.t)),
        x.pic&&picture(photo(x),t(`Photograph of ${x.n[0]}`,`Foto von ${x.n[1]}`),x.pic[1]),make('p','',of(x.p)),journeys[x.id]&&make('div','zepActions',button('',()=>openLink('#'+journeys[x.id]),icon(Globe),t('Follow the journey','Die Reise verfolgen'))),
        flights.length&&make('h3','',t('Follow her flights','Fahrten zum Mitfliegen')),flights.length&&make('ul','zepLinks',...flights.map(f=>make('li','',button('',()=>fly(f),icon(Play),make('span','',of(f.n)),make('small','',f.y))))),
        make('div','zepSize',...bar(of(x.n),long),...bar('Airbus A380',72.7)),
        facts([[/^LZ/.test(x.no)?t('Number','Baunummer'):t('Designation','Bezeichnung'),x.no],[t('First flight','Erste Fahrt'),moment(x.a)],[x.g==='today'?'':t('End','Ende'),x.z&&/^\d/.test(x.z)&&moment(x.z)],[t('Length','Länge'),number(long,1)+' m'],[t('Diameter','Durchmesser'),number(wide,1)+' m'],[t('Gas','Gas'),number(gas)+' m³'],[t('Engines','Motoren'),of(x.engines)],[t('Top speed','Höchsttempo'),x.v&&x.v+' km/h'],[t('On board','An Bord'),of(x.people)]]),
        ...life(x),...sisters(x),source(x),steps(x))
    }
    fill(top(t('All people','Alle Menschen')),make('p','zepKicker',of(x.y)),make('h2','',of(x.n)),x.t&&make('p','zepLead',of(x.t)),x.pic&&picture(photo(x),of(x.n),x.pic[1]),x.p&&make('p','',of(x.p)),...life(x),source(x),steps(x))
  }

  function gallery(){
    wall.replaceChildren(...groups.flatMap(([id,name])=>{
      const h=make('h2',id,make('i'),of(name)),box=make('div','',...data.ships.filter(s=>s.g===id).map(s=>button('',()=>show(s),Object.assign(new Image(),{src:model3(s.id),alt:'',loading:'lazy'}),make('strong','',of(s.n)),make('small','',`${s.a.slice(0,4)}, ${number(s.size[0],1)} m`))))
      return [h,box]
    }))
  }
  /** Takes the model off its stand. */
  function clear(){asked++;model?.dispose();model=null;stand.replaceChildren();stand.hidden=true}
  async function onStand(s){
    clear();wall.hidden=true;stand.hidden=false
    scene?.pause(true)
    mark()
    const mine=++asked
    try{
      const [{modelTools},{motorOf},{planeStage},{buildAirship}]=await Promise.all([import('./modelTools.js'),import('./motors.js'),import('./planeStage.js'),import('./airships.js')])
      if(mine!==asked||!el.open)return
      const small=innerWidth<=900
      model=planeStage(stand,buildAirship(s.id,!small),{title:of(s.n),sub:`${s.a.slice(0,4)} · ${number(s.size[0],1)} m`,label:t(`Model of ${s.n[0]}. The arrow keys turn it.`,`Modell von ${s.n[1]}. Die Pfeiltasten drehen es.`)})
      model.view(34,9,small?.9:.96)
      stand.append(modelTools(model,{id:'air-'+s.id,drive:motorOf('air-'+s.id)}))
    }catch(e){
      console.warn(e)
      if(mine===asked)stand.replaceChildren(Object.assign(new Image(),{src:model3(s.id),alt:of(s.n)}))
    }
  }
  /** Shows on the stage what belongs to the chosen thing. */
  function settle(){
    if(list==='ships'){
      if(current)return onStand(current)
      clear();wall.hidden=false;scene?.pause(true);return mark()
    }
    clear();wall.hidden=true
    if(list==='flights'&&current)scene?.view('route',current);else scene?.view('all')
    mark()
  }
  function fly(f,at=0,going=true,camera){
    if(!scene)return
    if(current!==f){leaving();list='flights';current=f;search.value='';story(f);page.scrollTop=0;fillList();tell(f)}
    else if(!flying())leaving()
    clear();wall.hidden=true
    controls(f)
    scene.play(f,at,going)
    scene.pace(fast)
    scene.camera(camera||(flying()&&scene.cameraName)||'follow')
    mark()
    if(innerWidth<=900)q('.zepStage').scrollIntoView({block:'start'})
  }
  const tell=x=>el.dispatchEvent(new CustomEvent('zepchange',{detail:x?`${x.way?'flight':x.size?'ship':'person'}=${x.id}`:list==='flights'?null:'list='+list}))
  let shown=null,fast=1
  function controls(f){
    const range=Object.assign(make('input'),{type:'range',min:0,max:1000,value:0}),play=button('zepPlay',()=>scene.pause()),name=make('strong'),far=make('small'),marks=make('div','zepTrack',range)
    let ready=false
    const pace=button('zepPace',()=>{fast=fast===1?2:fast===2?.5:1;scene.pace(fast);pace.textContent=fast.toLocaleString(language)+'×'})
    pace.textContent=fast.toLocaleString(language)+'×'
    pace.title=t('Speed','Tempo')
    range.setAttribute('aria-label',t('Moment of the flight','Zeitpunkt der Fahrt'))
    const held=holding(range)
    range.oninput=()=>{const at=range.value/1000;scene.pause(true);scene.seek(at*scene.playing.p.total)}
    name.textContent=of(f.n);shown=null
    const again=button('zepAgain',()=>{scene.seek(0);scene.pause(false)},icon(RotateCcw))
    again.title=t('From the beginning','Von vorn');again.setAttribute('aria-label',again.title)
    player.replaceChildren(play,make('div','zepPhase',name,far),marks,pace,again,button('zepEnd',()=>{leaving();scene.view('route',f);mark()},t('End','Ende')))
    player.update=({p,t:time,going})=>{
      if(!ready){ready=true;for(const c of p.captions.slice(1)){const i=make('i');i.style.left=`calc(8px + (100% - 16px) * ${c.start/p.total})`;marks.append(i)}}
      if(!play.matches(`[data-going="${going}"]`)){play.dataset.going=going;play.replaceChildren(icon(going?Pause:Play));play.title=going?t('Pause','Anhalten'):t('Play','Abspielen');play.setAttribute('aria-label',play.title)}
      if(!held())range.value=time/p.total*1000
      range.style.setProperty('--pct',time/p.total*100+'%')
      far.textContent=t(`${number(Math.round(p.along(time)/p.long*f.km))} of ${number(f.km)} km`,`${number(Math.round(p.along(time)/p.long*f.km))} von ${number(f.km)} km`)
      const now=p.captions.findLast(c=>time>=c.start)
      if(now===shown)return
      shown=now
      told.hidden=!now
      if(now)told.replaceChildren(make('small','',moment(now.when)),make('strong','',of(now.name)),make('p','',of(now.text)))
    }
  }

  /** Opens a flight, a ship or a person. Leafing to the next one is no step of its own. */
  function show(x,step=true){
    if(step)leaving()
    const was=flying()&&list==='flights'&&x.way&&wall.hidden&&stand.hidden
    list=x.way?'flights':x.size?'ships':'people'
    current=x
    if(!found().includes(x))search.value=''
    story(x);page.scrollTop=0
    fillList();tell(x)
    if(innerWidth<=900)q('.zepStage').scrollIntoView({block:'start'})
    if(was)return fly(x)
    return settle()
  }
  function open(next){
    leaving()
    list=next;current=null;search.value=''
    welcome();page.scrollTop=0;fillList();tell(null);settle()
  }
  function back(){
    if(!current)return false
    leaving()
    current=null
    welcome();page.scrollTop=0;fillList();tell(null);settle()
    if(innerWidth<=900)q(list==='ships'?'.zepStage':'.zepList').scrollIntoView({block:'start'})
    return true
  }
  /** same: the language did not change, so the model may stay on its stand. */
  function render(same){
    el.setAttribute('aria-label',t('The Zeppelins','Die Zeppeline'))
    q('h1').textContent=t('Zeppelins','Zeppeline')
    q('[data-back]').title=t('Back','Zurück')
    q('[data-back]').setAttribute('aria-label',t('Back','Zurück'))
    search.placeholder=t('Ship, place or person','Schiff, Ort oder Person')
    search.setAttribute('aria-label',t('Search','Suchen'))
    tabs.setAttribute('aria-label',t('Lists','Listen'))
    tabs.replaceChildren(...Object.entries(lists).map(([id,name])=>{const b=button('',()=>open(id),of(name));b.dataset.list=id;return b}))
    modes.setAttribute('aria-label',t('Where you look from','Blickrichtung'))
    modes.replaceChildren(...cameras.map(([id,name,long])=>{const b=button('',()=>{scene.camera(id);mark()},make('span','',of(name)));b.dataset.camera=id;b.title=of(long);b.setAttribute('aria-label',of(long));return b}))
    switches.setAttribute('aria-label',t('Layers','Ebenen'))
    switches.replaceChildren(...[['clouds',Cloud,['Clouds','Wolken']],['line',Route,['Line','Linie']],['names',Tag,['Names','Namen']]].map(([id,sign,name])=>{const b=button('',()=>{kept[id]=!kept[id];scene?.setShow(kept);mark()},icon(sign),make('span','',of(name)));b.dataset.show=id;b.title=of(name);b.setAttribute('aria-label',of(name));return b}),button('zepFull',()=>fullscreen(!whole())))
    screenLabel()
    q('.zepZoom').replaceChildren(...[[Plus,1.4,['Closer','Näher heran']],[Minus,1/1.4,['Farther','Weiter weg']],[Focus,0,['Usual view','Übliche Ansicht']]].map(([sign,by,name])=>{const b=button('icon',()=>by?scene?.zoom(by):scene?.home(),icon(sign));b.title=of(name);b.setAttribute('aria-label',of(name));return b}))
    if(scene)scene.canvas.setAttribute('aria-label',t('Globe with the flights of the airships. Arrow keys turn it, plus and minus bring it closer.','Globus mit den Fahrten der Luftschiffe. Die Pfeiltasten drehen, Plus und Minus holen ihn näher heran.'))
    gallery()
    if(current)story(current)
    else welcome()
    fillList()
    if(flying()&&current?.way){controls(current);player.update(scene.playing)}
    if(model&&same!==true)onStand(current)
    scene?.redraw()
  }
  let loading
  const load=()=>loading??=fetch('./zeppelins/zeppelins.json').then(r=>{if(!r.ok)throw Error(t('The airships could not be loaded.','Die Luftschiffe konnten nicht geladen werden.'));return r.json()}).then(d=>{
    data=d
    // Whoever looks for a ship without a model finds her sister.
    const kin=x=>{const mine=d.fleet.find(r=>'LZ '+r[0]===x.no);return mine?.[4]?d.fleet.filter(r=>r[4]===mine[4]).map(r=>`${r[1]} LZ ${r[0]}`):[]}
    for(const x of [...d.ships,...d.flights,...d.people])x.words=[...x.n,...x.t||[],x.no,...x.size?kin(x):[],x.y,...(x.way||[]).flatMap(s=>s.slice(2,4)),...x.way?shipOf(x).n:[]].flat().filter(Boolean).join(' ').toLowerCase()
    onLanguage(render)
  }).catch(e=>{loading=null;throw e})
  let making
  const build=()=>making??=import('./zeppelins/scene.js').then(async ({createScene})=>{
    scene=await createScene(stage,{language:()=>language,changed:p=>player.update?.(p),pick:f=>f!==current&&show(f)})
    scene.setFlights(data.flights,f=>shipOf(f).g)
    scene.setShow(kept)
    // The eye of a photo: the second of the flight, the camera, what the person has turned, and the middle of the globe.
    photoStage({canvas:scene.canvas,renderer:scene.renderer,draw:scene.still,shown:()=>wall.hidden&&stand.hidden,
      link:()=>current?.way?'#zeppelins?flight='+current.id:'#zeppelins',name:()=>current?.way?[of(current.n),of(shipOf(current).n)]:[t('Flights of the Zeppelins','Fahrten der Zeppeline')],
      eye:()=>{const {state,t,camera,hand}=scene.place();return [flying()?t:-1,cameras.findIndex(c=>c[0]===camera),hand.yaw,hand.pitch,hand.zoom,state.lon,state.lat]},
      stand([at,camera,yaw,pitch,zoom,lon,lat]){
        if(at>=0&&current?.way)fly(current,at,false,cameras[camera]?.[0])
        scene.face(lon,lat,{yaw,pitch,zoom})
      }})
    render(true)
  }).catch(e=>{console.warn(e);el.classList.add('flat');stage.replaceChildren(make('p','zepNothing',t('This device cannot draw the flyovers. The stories can still be read.','Dieses Gerät kann die Rundflüge nicht zeichnen. Die Geschichten lassen sich trotzdem lesen.')))})
  search.oninput=fillList
  q('[data-back]').onclick=()=>back()||leave()
  el.addEventListener('close',()=>{fullscreen(false);scene?.pause(true);clear()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)scene?.pause(true)})
  el.place=()=>{
    const x=current,l=list,words=search.value,was=flying()&&wall.hidden&&stand.hidden,spot=scene?.place()
    return async()=>{
      list=l;current=x;search.value=words
      if(x)story(x);else welcome()
      fillList();tell(x)
      if(was&&x)return fly(x,spot.t,false,spot.camera)
      if(scene&&spot)Object.assign(scene.state,spot.state)
      await settle()
    }
  }
  el.start=async address=>{
    await load()
    if(!el.open)el.showModal()
    const query=new URLSearchParams(address.split('?')[1]),find=(from,key)=>data[from].find(x=>x.id===query.get(key)),x=find('flights','flight')||find('ships','ship')||find('people','person')
    list=x?x.way?'flights':x.size?'ships':'people':Object.hasOwn(lists,query.get('list')||'')?query.get('list'):'flights'
    current=x||null;search.value=''
    if(x)story(x);else welcome()
    page.scrollTop=0
    fillList()
    // The gallery and the stand need no globe.
    if(list==='ships')settle()
    await build()
    if(!el.open)return
    if(x?.way&&query.has('fly'))return fly(x)
    if(list!=='ships')settle()
  }
  el.scene=()=>scene
  closeButton({name:'zeppelins',view:el,watch:[page],area:()=>innerWidth>900?page:q('.zepStage'),open:()=>current&&'story',close:back})
  return el
}
