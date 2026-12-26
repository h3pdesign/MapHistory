import {createElement,ArrowLeft,ArrowUpRight,Box,ChevronLeft,ChevronRight,Compass,Rotate3d,Swords} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {openLink} from './links.js'
import {leaving} from './trail.js'
import {battles} from './battles/index.js'
import {yearText} from './artData.js'
import {fetch} from './files.js'
import {specials} from './shipSpecials.js'
import './shipRegister.css'

const t=(en,de)=>language==='de'?de:en
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replaceAll('ø','o').replaceAll('æ','ae').replaceAll('ł','l').replace(/[ʻ’']/g,'')
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const icon=createElement
const number=n=>n.toLocaleString(language==='de'?'de':'en')
const metres=n=>number(Math.round(n*10)/10)

const periods=[
  ['antiquity',-9999,499,['Antiquity','Antike']],['medieval',500,1449,['Middle Ages','Mittelalter']],['discovery',1450,1649,['Age of discovery','Zeit der Entdeckungen']],
  ['sail',1650,1819,['Age of sail','Große Zeit der Segler']],['steam',1820,1899,['Sail and steam','Segel und Dampf']],['modern',1900,9999,['Since 1900','Seit 1900']]
]
const kinds={
  galley:['Rowed warships','Ruderschiffe','Rowed warship','Ruderschiff'],sail:['Sailing ships','Segelschiffe','Sailing ship','Segelschiff'],line:['Ships of the line','Linienschiffe','Ship of the line','Linienschiff'],frigate:['Frigates and corvettes','Fregatten und Korvetten','Frigate or corvette','Fregatte oder Korvette'],small:['Brigs, schooners, yachts','Briggs, Schoner, Jachten','Small sailing vessel','Kleines Segelschiff'],
  steam:['Steamers and polar ships','Dampfer und Polarschiffe','Steamer','Dampfschiff'],armour:['Ironclads and battleships','Panzerschiffe und Schlachtschiffe','Battleship','Schlachtschiff'],cruiser:['Cruisers','Kreuzer','Cruiser','Kreuzer'],destroyer:['Destroyers and torpedo boats','Zerstörer und Torpedoboote','Destroyer','Zerstörer'],carrier:['Aircraft carriers','Flugzeugträger','Aircraft carrier','Flugzeugträger'],boat:['Boats, canoes, rafts','Boote, Kanus, Flöße','Boat or raft','Boot oder Floß']
}
const countries={
  egypt:['Egypt','Ägypten'],greece:['Greeks','Griechen'],phoenicia:['Phoenicians','Phönizier'],persia:['Persian Empire','Perserreich'],carthage:['Carthage','Karthago'],rome:['Rome','Rom'],india:['India','Indien'],arabia:['Arabia','Arabien'],china:['China','China'],japan:['Japan','Japan'],korea:['Korea','Korea'],norse:['Norse','Nordleute'],rus:['Rus','Rus'],
  venice:['Venice','Venedig'],genoa:['Genoa','Genua'],papal:['Papal States','Kirchenstaat'],malta:['Malta','Malta'],ottoman:['Ottoman Empire','Osmanisches Reich'],portugal:['Portugal','Portugal'],spain:['Spain','Spanien'],england:['England','England'],scotland:['Scotland','Schottland'],britain:['Britain','Großbritannien'],ireland:['Ireland','Irland'],france:['France','Frankreich'],netherlands:['Netherlands','Niederlande'],
  denmark:['Denmark and Norway','Dänemark und Norwegen'],norway:['Norway','Norwegen'],sweden:['Sweden','Schweden'],holstein:['Holstein','Holstein'],germany:['Germany and Prussia','Deutschland und Preußen'],austria:['Austria','Österreich'],italy:['Italy','Italien'],russia:['Russia','Russland'],poland:['Poland','Polen'],belgium:['Belgium','Belgien'],
  usa:['United States','Vereinigte Staaten'],confederate:['Confederate States','Konföderierte Staaten'],canada:['Canada','Kanada'],newfoundland:['Newfoundland','Neufundland'],firstnations:['First Nations','First Nations'],argentina:['Argentina','Argentinien'],hawaii:['Hawaii','Hawaii'],australia:['Australia','Australien'],many:['Many peoples','Viele Völker']
}
export const known={periods,kinds,countries}
const STEP=90

/** The ships register: a wall of all ships of the journeys and sea battles, and a page for each with its model on a stand. */
export function createShips(leave){
  const el=make('dialog')
  el.id='ships'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="shipTools"><input type="search"><select data-kind></select><select data-country></select><button type="button" data-story aria-pressed="false"></button><span role="status"></span><div class="shipPeriods" role="group"></div></div>
    <div class="shipWall"><p class="shipLead"></p><div class="shipSpecials"></div><div class="shipTiles"></div><button class="shipMore"></button></div>
    <article class="shipOne" tabindex="-1" hidden></article>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),wall=q('.shipWall'),tiles=q('.shipTiles'),one=q('.shipOne'),search=q('[type=search]'),kind=q('[data-kind]'),country=q('[data-country]'),story=q('[data-story]'),more=q('.shipMore'),chips=q('.shipPeriods')
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  let ships=[],byId=new Map,details,found=[],shown=0,period='',current=null,special=null,stage=null,turn=0,top=0,clear=null

  const nameOf=s=>t(...s.n),picture=s=>`./ships/models/${s.p}.webp`
  const span=s=>s.z&&s.z!==s.y?s.y<0&&s.z<0?`${-s.y}–${yearText({y:s.z})}`:`${yearText({y:s.y})} – ${yearText({y:s.z})}`:yearText({y:s.y})
  const image=(s,lazy)=>Object.assign(new Image(432,288),{src:picture(s),alt:'',decoding:'async',...lazy&&{loading:'lazy'}})
  function tile(s){
    const b=button('shipTile',()=>show(s),image(s,true),make('strong','',nameOf(s)),make('small','',`${span(s)} · ${t(...countries[s.c])}`),make('small','',s.m?t(`about ${s.m} men`,`etwa ${s.m} Mann`):s.g?t(`${s.g} guns`,`${s.g} Kanonen`):t(...kinds[s.k])))
    b.dataset.ship=s.id
    return b
  }
  function draw(){
    const next=found.slice(shown,shown+STEP)
    shown+=next.length
    tiles.append(...next.map(tile))
    more.hidden=shown>=found.length
    more.textContent=t('Show more ships','Weitere Schiffe zeigen')
  }
  function filter(){
    const terms=normalize(search.value.trim()).split(/\s+/),within=periods.find(p=>p[0]===period)
    found=ships.filter(s=>(!kind.value||s.k===kind.value)&&(!country.value||s.c===country.value)&&(story.getAttribute('aria-pressed')!=='true'||s.s)&&(!within||s.y<=within[2]&&(s.z||s.y)>=within[1])&&terms.every(w=>s.words.includes(w)))
    shown=0
    tiles.replaceChildren()
    wall.scrollTop=0
    draw()
    if(!found.length)tiles.append(make('p','nothing',t('No ship matches. Try fewer filters.','Kein Schiff passt dazu. Versuchen Sie es mit weniger Filtern.')))
    q('[role=status]').textContent=t(`${number(found.length)} ships`,`${number(found.length)} Schiffe`)
    for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.period===period))
  }
  function options(select,all,list){
    const before=select.value
    select.replaceChildren(new Option(all,''),...list.map(([id,name])=>new Option(name,id)))
    select.value=before
  }

  const outward=(text,href)=>Object.assign(make('a','',text,icon(ArrowUpRight)),{href,target:'_blank',rel:'noopener'})
  const inward=(text,hash,sign)=>button('',()=>openLink(hash),sign&&icon(sign),text)
  function battleRow([id,...rest],type,d){
    const b=battles.find(b=>b.id===id),place=make('div','',make('span','year',yearText({y:b.year})),button('shipTitle',()=>openLink('#'+id),t(...b.name)))
    if(type)return make('li','',place,make('p','',t(`${rest[0]} ships of this type`,rest[0]===1?'1 Schiff dieses Typs':`${rest[0]} Schiffe dieses Typs`).replace(/^1 ships/,'1 ship')),make('div','shipLinks',inward(t('Battle in 3D','Schlacht in 3D'),`#${id}-3d`,Box)))
    const [leader,guns,losses,split,fate]=rest,men=guns&&d.men
    const loss=split?[t('killed','Tote'),t('wounded','Verwundete')].map((w,i)=>split[i]==null?'':`${number(split[i])} ${w}`).filter(Boolean).join(', '):Array.isArray(losses)?t(...losses):losses?t(`${number(losses)} casualties`,`${number(losses)} Verluste`):''
    return make('li','',place,fate&&make('p','',t(...fate)+(/[.!?]$/.test(t(...fate))?'':'.')),make('small','',[leader&&t(...leader),guns?men?t(`about ${number(guns)} men`,`etwa ${number(guns)} Mann`):t(`${number(guns)} guns`,`${number(guns)} Kanonen`):'',loss].filter(Boolean).join(' · ')),make('div','shipLinks',inward(t('Battle in 3D','Schlacht in 3D'),`#${id}-3d`,Box)))
  }
  const section=(title,...parts)=>make('section','',make('h3','',title),...parts)
  function page(s,d){
    const type=d.type?t(...d.type):t(...kinds[s.k].slice(2))
    const built=d.built&&[/^\d+$/.test(d.built[0])?String(d.built[0]):'',d.built.length>1&&t(d.built[1],d.built[2])].filter(Boolean).join(', ')
    const size=d.size&&t(`${metres(d.size[0])} m long, ${metres(d.size[1])} m wide`,`${metres(d.size[0])} m lang, ${metres(d.size[1])} m breit`)+(d.rough?t(' (estimated)',' (geschätzt)'):'')
    const facts=[[t('In this atlas','In diesem Atlas'),span(s)],[t('Built','Gebaut'),built],[t('Size','Größe'),size],[d.model.model==='voyage'||!d.guns?t('Rig and engines','Antrieb'):t('Rig','Takelung'),d.rig&&t(...d.rig)],[t('Guns','Kanonen'),d.guns&&!d.rig&&number(d.guns)],[t('Men on board','Menschen an Bord'),d.men&&!d.crew&&t(`about ${number(d.men)}`,`etwa ${number(d.men)}`)],[t('Crew','Besatzung'),d.crew&&t(...d.crew)],[t('Fate','Verbleib'),d.fate&&t(...d.fate)]].filter(f=>f[1])
    const doubts=[d.look&&t(...d.look),d.model.model==='battle'&&(d.steel?t('The model follows the class of the ship. Small fittings and paint are simplified.','Das Modell folgt der Klasse des Schiffs. Kleine Aufbauten und Anstrich sind vereinfacht.'):t('The model shows the type of the time with the flag of this navy. No plan of this very ship was used, and the paint is assumed.','Das Modell zeigt den Typ der Zeit mit der Flagge dieser Marine. Ein Plan genau dieses Schiffs lag nicht zugrunde, der Anstrich ist angenommen.')),
      d.battles&&d.battles.length>1&&!s.t&&t('Ships with the same name, navy and size in battles less than 30 years apart are taken for the same ship.','Schiffe mit gleichem Namen, gleicher Marine und Größe in Schlachten mit weniger als 30 Jahren Abstand gelten hier als dasselbe Schiff.')].filter(Boolean)
    const sources=new Map([...(d.see||[]).map(([n,u])=>[u,n]),...d.data?[[`https://www.wikidata.org/wiki/${d.data}`,t('Wikidata, for year, yard and size (CC0)','Wikidata, für Jahr, Werft und Größe (CC0)')]]:[],...(d.battles||[]).flatMap(([id])=>details.battles[id]).map(([n,u])=>[u,n]),...(d.voyages||[]).filter(v=>v[6]).map(v=>[v[6],t(v[4],v[5])])])
    const texts=[...d.story?[t(...d.story)]:[],...d.kind?[t(...d.kind)]:[]],host=make('div','shipStage',Object.assign(image(s),{alt:t(`Model of the ship ${nameOf(s)}`,`Modell des Schiffs ${nameOf(s)}`)}))
    const other=d.link&&byId.get(d.link)
    const box=make('div','shipPage',make('div','shipHead',make('p','kicker',`${type} · ${t(...countries[s.c])}`),make('h2','',nameOf(s))),
      make('figure','',host,make('figcaption','',icon(Rotate3d),make('span','',t('Drag to turn, pinch or scroll to come closer','Ziehen zum Drehen, zwei Finger oder Mausrad für nah und fern')))),
      make('div','shipText',specials[s.id]&&specialCard(s.id),...texts.map(x=>make('p','',x)),
        make('dl','',...facts.flatMap(([a,b])=>[make('dt','',a),make('dd','',b)])),
        d.voyages?.length&&section(t('Voyages','Reisen'),make('ul','shipRows',...d.voyages.map(([id,y,years,people,en,de])=>make('li','',make('div','',make('span','year',language==='de'?years.replace('BCE','v. Chr.').replace('c. ','ca. '):years),button('shipTitle',()=>openLink('#forster?route='+id),people)),make('p','',t(en,de)),make('div','shipLinks',inward(t('Follow the voyage','Reise verfolgen'),'#forster?route='+id,Compass)))))),
        d.battles?.length&&section(t('Battles','Schlachten'),make('ul','shipRows',...d.battles.map(b=>battleRow(b,s.t,d)))),
        d.days&&section(t('Day by day','Tag für Tag'),make('div','shipLinks',inward(t(d.days[1],d.days[2]),d.days[0],Compass))),
        other&&make('div','shipLinks',inward(t('See also: ','Siehe auch: ')+nameOf(other)+', '+span(other),'#ships?ship='+other.id)),
        !!doubts.length&&section(t('How sure is the look?','Wie sicher ist das Aussehen?'),make('p','',doubts.join(' '))),
        !!sources.size&&make('details','',make('summary','',t('Sources','Quellen')),make('ul','',...[...sources].map(([u,n])=>make('li','',outward(n,u)))))))
    return [box,host,type]
  }
  function bar(s){
    const list=found.includes(s)?found:ships,i=list.indexOf(s),step=by=>{const n=list[i+by];return Object.assign(button('',()=>show(n,false),by<0&&icon(ChevronLeft),make('span','',n?nameOf(n):''),by>0&&icon(ChevronRight)),{disabled:!n,title:by<0?t('Previous ship','Voriges Schiff'):t('Next ship','Nächstes Schiff')})}
    return make('div','shipBar',button('all',()=>back(),icon(ArrowLeft),t('All ships','Alle Schiffe')),make('div','spacer'),step(-1),step(1))
  }
  const specialCard=id=>{const {title,text,cover}=specials[id];return button('shipSpecial',()=>showSpecial(id),cover&&Object.assign(new Image(960,640),{src:cover,alt:''}),make('span','',make('small','',t('Special','Spezial')),make('strong','',t(...title)),make('span','',t(...text))))}
  /** The large place above all ships, for a special with feature. */
  function featureCard(id){
    const {title,feature}=specials[id],open=()=>showSpecial(id),s=byId.get(id)
    const image=Object.assign(button('',open,Object.assign(new Image(1500,1160),{src:feature.picture,alt:''})),{tabIndex:-1})
    image.setAttribute('aria-hidden','true')
    return make('div','shipFeature',image,make('div','',make('small','',t('The ship in focus','Das Schiff im Mittelpunkt')),make('h2','',t(...title)),make('p','',t(...feature.text)),make('div','shipLinks',button('main',open,t('Explore the drawings','Zeichnungen erkunden')),s&&button('',()=>show(s),icon(Rotate3d),t('Turn the model','Modell drehen')))))
  }
  function quiet(){stage?.dispose();stage=null;clear?.();clear=null;turn++}
  /** Opens the page of a special, from src/shipSpecials.js. */
  async function showSpecial(id){
    leaving()
    quiet()
    const mine=turn,s=byId.get(id),host=make('div','shipSpecialPage')
    if(one.hidden)top=wall.scrollTop
    current=null
    special=id
    one.replaceChildren(make('div','shipBar',button('all',()=>back(),icon(ArrowLeft),t('All ships','Alle Schiffe')),make('div','spacer'),button('',()=>show(s),make('span','',nameOf(s)),icon(ChevronRight))),host)
    one.hidden=false
    wall.hidden=q('.shipTools').hidden=true
    one.scrollTop=0
    one.focus({preventScroll:true})
    const {createSpecial}=await specials[id].load()
    if(mine===turn)clear=createSpecial(host)
  }
  // The ships beside one are leafed through, which is no step of its own.
  async function show(s,step=s!==current){
    if(step)leaving()
    quiet()
    const mine=turn
    if(one.hidden)top=wall.scrollTop
    current=s
    special=null
    const d=details.ships[s.id],[box,host,type]=page(s,d)
    one.replaceChildren(bar(s),box)
    one.hidden=false
    wall.hidden=true
    q('.shipTools').hidden=true
    one.scrollTop=0
    one.focus({preventScroll:true})
    el.dispatchEvent(new CustomEvent('shipchange',{detail:s.id}))
    try{
      const {shipStage}=await import('./shipStage.js')
      // The picture stays until the model stands, and for good where there is no WebGL.
      await new Promise(r=>setTimeout(r,60))
      if(mine!==turn||!el.open)return
      stage=shipStage(host,d.model,{title:nameOf(s),sub:s.t?span(s):`${type} · ${span(s)}`,label:t(`Model of the ship ${nameOf(s)}. Turn it with the arrow keys, plus and minus bring it closer.`,`Modell des Schiffs ${nameOf(s)}. Mit den Pfeiltasten drehen, mit Plus und Minus näher heran oder weiter weg.`)})
      stage.view(28,13,.9,true)
      host.classList.add('ready')
    }catch(e){console.warn(e);host.parentElement.classList.add('flat')}
  }
  /** Leads from a ship back to the wall. */
  function back(){
    if(one.hidden)return false
    leaving()
    quiet()
    const id=current?.id
    current=special=null
    one.hidden=true
    wall.hidden=q('.shipTools').hidden=false
    wall.scrollTop=top
    tiles.querySelector(`[data-ship="${id}"]`)?.focus({preventScroll:true})
    el.dispatchEvent(new CustomEvent('shipchange',{detail:null}))
    return true
  }
  function render(){
    el.setAttribute('aria-label',t('Ships register','Schiffsregister'))
    q('h1').textContent=t('Ships register','Schiffsregister')
    q('[data-back]').title=t('Back','Zurück')
    search.placeholder=t('Ship, captain, battle or voyage','Schiff, Kapitän, Schlacht oder Reise')
    search.setAttribute('aria-label',t('Search the ships','Schiffe durchsuchen'))
    kind.setAttribute('aria-label',t('Type of ship','Schiffstyp'))
    country.setAttribute('aria-label',t('Country','Land'))
    story.textContent=t('With a story','Mit Geschichte')
    chips.setAttribute('aria-label',t('Period','Zeit'))
    const has=field=>new Set(ships.map(s=>s[field]))
    options(kind,t('All types','Alle Typen'),Object.entries(kinds).filter(([id])=>has('k').has(id)).map(([id,n])=>[id,t(...n)]))
    options(country,t('All countries','Alle Länder'),Object.entries(countries).filter(([id])=>has('c').has(id)).map(([id,n])=>[id,t(...n)]).sort((a,b)=>a[1].localeCompare(b[1],language)))
    chips.replaceChildren(...[['','','',['All periods','Alle Zeiten']],...periods].map(([id,,,n])=>{const b=button('',()=>{period=id;filter()},t(...n));b.dataset.period=id;return b}))
    q('.shipLead').textContent=t('Every ship of the expeditions, sea battles and voyages in this atlas as a model on a stand. Choose one to turn it and read its story.','Alle Schiffe der Expeditionen, Seeschlachten und Fahrten dieses Atlas als Modell auf einem Sockel. Wählen Sie eines, um es zu drehen und seine Geschichte zu lesen.')
    q('.shipSpecials').replaceChildren(...Object.keys(specials).map(id=>specials[id].feature?featureCard(id):specialCard(id)))
    filter()
    if(current)show(current)
  }
  // The ship of a battle by its name there. Ships without a name of their own have a page for their type only.
  const bare=name=>normalize(name).replace(/^(hms|uss|sms|css) /,'').replace(/ \((wreck|wrack)\)$/,'')
  const inBattle=query=>query.has('name')&&ships.find(s=>!s.t&&bare(s.n[0])===bare(query.get('name'))&&details.ships[s.id].battles?.some(b=>b[0]===query.get('battle')))
  let loading
  const load=()=>loading??=Promise.all(['index','details'].map(n=>fetch(`./ships/${n}.json`).then(r=>{if(!r.ok)throw Error(t('The ships could not be loaded.','Die Schiffe konnten nicht geladen werden.'));return r.json()}))).then(([list,more])=>{
    details=more
    ships=list
    for(const s of ships){
      const d=more.ships[s.id]
      s.s=!!d.story
      byId.set(s.id,s)
      s.words=normalize([...s.n,...kinds[s.k],...countries[s.c],...d.type||[],s.y,s.z||'',...(d.built||[]).slice(1),...(d.voyages||[]).flatMap(v=>v.slice(3,6)),...(d.battles||[]).flatMap(b=>[...battles.find(x=>x.id===b[0])?.name||[],b[1]&&b[1].length?b[1][0]:''])].join(' '))
    }
    onLanguage(render)
  }).catch(e=>{loading=null;throw e})
  search.oninput=kind.onchange=country.onchange=filter
  story.onclick=()=>{story.setAttribute('aria-pressed',String(story.getAttribute('aria-pressed')!=='true'));filter()}
  more.onclick=draw
  // More tiles follow before the end of the wall is in view.
  new IntersectionObserver(([e])=>{if(e.isIntersecting&&shown&&!more.hidden)draw()},{root:wall,rootMargin:'600px'}).observe(more)
  q('[data-back]').onclick=()=>back()||leave()
  el.addEventListener('close',quiet)
  el.place=()=>{
    const ship=current,page=special,above=top,count=shown,chosen=[search,kind,country].map(field=>field.value),was=period,told=story.getAttribute('aria-pressed')
    return ()=>{
      ;[search,kind,country].forEach((field,i)=>{field.value=chosen[i]})
      period=was
      story.setAttribute('aria-pressed',told)
      filter()
      while(shown<count&&!more.hidden)draw()
      if(ship)show(ship)
      else if(page)showSpecial(page)
      top=above
    }
  }
  el.start=async link=>{
    await load()
    if(!el.open)el.showModal()
    const query=new URLSearchParams(link.split('?')[1]),s=byId.get(query.get('ship'))||inBattle(query),special=query.get('special')
    if(Object.hasOwn(specials,special||''))return showSpecial(special)
    if(s)return show(s)
    back()
    if(link.includes('?')){
      search.value=query.get('q')||battles.find(b=>b.id===query.get('battle'))?.name[language==='de'?1:0]||'';kind.value=query.get('type')||'';country.value=query.get('country')||'';period=query.get('period')||'';story.setAttribute('aria-pressed',String(query.has('stories')))
      filter()
    }
  }
  return el
}
