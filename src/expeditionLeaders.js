import {createElement,ArrowLeft,ArrowRight,ExternalLink,Globe,LayoutGrid,Search,Users} from 'lucide'
import {onLanguage,languageButton,language,t as term} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {links,openLink} from './links.js'
import {fetch} from './files.js'
import {byPeriod,dates,expeditions,loadExpedition} from './catalogue.js'
import {credit,explorers} from './explorers.js'
import {enlargeable} from './enlarge.js'
import {travellers} from './travellers.js'
import {hallPlan} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {amount,bars,crowd,kinds,panel} from './expeditionLeaders/charts.js'
import {overview,route,sketch,world} from './expeditionLeaders/map.js'
import {cut,drawn} from './expeditionLeaders/pictures.js'
import {openFirst,overviewFirst} from './expeditionLeaders/first.js'
import {records} from './expeditionLeaders/records.js'
import {statistics} from './expeditionLeaders/statistics.js'
import './expeditionLeaders.css'

// The overview of all expeditions and those who led them, which opens before the globe of Discovering the World. docs/expeditions.md tells how.
const icon=(i,size=17)=>createElement(i,{width:size,height:size})
// The wall behind the pictures of each period of catalogue.js.
const walls=['#a4562f','#7d3a50','#1f6286','#3f6f4a','#6b4b90','#27707a','#3f4f78']
// In front of the map stand some whose photograph could be cut out well.
const greeters=['darwin','livingstone-last','stanley','nansen','bly','bell','amundsen','shackleton','henson','earhart','everest','gagarin']
const globeLink=links.expeditions+'?globe'

export function createExpeditionLeaders(leave){
  const el=make('dialog');el.id='leaders'
  const back=button('icon',()=>state.journey?home():leave(),icon(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const wall=make('div','elWall'),plan=hallPlan(wall,()=>t('Periods','Epochen'))
  el.append(header,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  let state={journey:'',words:'',kind:'',sort:'time',told:false,far:'sea',store:'franklin',order:'worst',every:false,seen:''},data,watcher,drawing=0,from=null
  async function load(){
    if(data)return data
    const [rows,texts,lines]=await Promise.all([expeditions(),explorers(),overview()])
    const leaders=new Map()
    for(const row of rows){
      const name=row.people.split(' · ')[0],own=leaders.get(name)||leaders.set(name,{rows:[]}).get(name)
      own.rows.push(row);row.leader=own
    }
    // A leader is shown with the journey of which most is known.
    for(const own of leaders.values()){
      own.row=own.rows.find(r=>records[r.id])||own.rows[0]
      own.km=own.rows.reduce((s,r)=>s+(lines.journeys[r.id]?.km||0),0)
      own.known=own.rows.some(r=>records[r.id])
      own.terms=own.rows.map(r=>r.terms+' '+plain(travellers(r,'de'))).join(' ')
    }
    return data={rows,byId:new Map(rows.map(r=>[r.id,r])),leaders:[...leaders.values()],texts,lines}
  }
  const leaderOf=row=>travellers(row,language).split(' · ')[0],title=row=>t(row.en,row.de)
  const roundKm=km=>km<1000?Math.round(km/10)*10:Math.round(km/100)*100

  // A photograph or a statue without its background, a painting or print in a frame, or the line of the journey where there is no picture.
  function portrait(row,large){
    const id=data.texts.journeys[row.id]?.[0],known=data.texts.pictures[id]
    if(!known||drawn.has(id))return data.lines.journeys[row.id]?sketch(data.lines.journeys[row.id]):make('span','elSketch')
    const free=cut.has(id),img=Object.assign(new Image(),{alt:t(known[3],known[4]),decoding:'async',loading:large?'eager':'lazy',draggable:false,src:`./expeditions/${free?'cut':'portraits'}/${id}.webp`})
    return free?make('span','elCut',img):make('span','elFrame',large?enlargeable(img,known[5]&&`./expeditions/large/${id}.avif`):img)
  }
  // The way back leads to the place in the statistics, or to the card of the leader.
  const open=id=>()=>{from=wall.querySelector('.elStats')?.getBoundingClientRect().bottom>200?{id,top:wall.scrollTop}:null;leaving();enter({...state,journey:id})}
  function home(){
    const row=data.byId.get(state.journey),top=from?.id===row.id&&from.top
    leaving();enter({...state,journey:''})
    if(top)wall.scrollTop=top
    else wall.querySelector(`[data-journey="${row.leader.row.id}"]`)?.scrollIntoView({block:'center'})
  }
  function enter(next){
    state={...state,...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('piecechange',{detail:state.journey&&'journey='+state.journey}))
  }
  function draw(){
    drawing++
    watcher?.disconnect();watcher=null
    heading.textContent=t('Expeditions and their leaders','Expeditionen und ihre Leiter')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    wall.replaceChildren(...(state.journey?page(data.byId.get(state.journey)):front()))
    if(!state.journey){
      plan.draw(eras);filter()
      // Drawn at once, so that a place further down can be found again.
      wall.querySelector('.elSwarm').paint()
    }
  }
  function redrawn(canvas,paint){
    watcher??=new ResizeObserver(list=>list.forEach(({target})=>target.paint?.()))
    canvas.paint=paint
    watcher.observe(canvas)
    return canvas
  }

  // The first page: the map of all journeys, statistics, and everyone by period.
  let eras=[],cards=[]
  function front(){
    const {rows,leaders,lines}=data,style=getComputedStyle(el)
    const colours=Object.fromEntries(Object.keys(kinds).map(id=>[id,style.getPropertyValue('--on-'+id).trim()]))
    const map=redrawn(make('canvas','elWorld'),()=>world(map,lines,rows,colours))
    map.setAttribute('role','img');map.setAttribute('aria-label',t('World map with the lines of all journeys','Weltkarte mit den Linien aller Reisen'))
    const total=rows.reduce((s,r)=>s+(lines.journeys[r.id]?.km||0),0),first=rows.reduce((a,b)=>b.year<a.year?b:a),last=rows.reduce((a,b)=>b.year>a.year?b:a)
    const figure=(big,words)=>make('p','',make('b','',big),words)
    const always=Object.assign(make('input'),{type:'checkbox',checked:!overviewFirst(),onchange(){openFirst(this.checked?'globe':'overview')}})
    const hero=make('section','elHero',map,make('div','elTitle',
      make('h2','',t('Who led, what they carried, what they found','Wer sie führte, was sie mitnahmen, was sie fanden')),
      make('div','elFigures',
        figure(amount(rows.length),t('expeditions','Expeditionen')),
        figure(amount(leaders.length),t('leaders and groups','Leiter und Gruppen')),
        figure(t(`${(total/1e6).toFixed(1)} million km`,`${(total/1e6).toFixed(1).replace('.',',')} Mio. km`),t('of drawn routes','gezeichnete Wege')),
        figure(t(`${-first.year} BCE to ${last.year}`,`${-first.year} v. Chr. bis ${last.year}`),t('from the first to the last','von der ersten bis zur letzten'))),
      make('div','elViews',make('span','elSwitch',make('button','',icon(LayoutGrid),t('Overview','Übersicht')),button('',()=>openLink(globeLink),icon(Globe),t('Globe','Globus'))),
        make('label','',always,t('Open the globe first','Zuerst den Globus öffnen')))),
      make('div','elGreeters',greeters.map(id=>data.byId.get(id)).filter(row=>row&&cut.has(data.texts.journeys[row.id]?.[0])).map(row=>{
        const one=button('',open(row.id),portrait(row),make('span','',leaderOf(row)))
        one.querySelector('img').loading='eager'
        return one
      })))
    const here=hero.querySelector('.elSwitch>button');here.type='button';here.setAttribute('aria-current','true')

    eras=byPeriod(rows).map(({names,rows:own},i)=>{
      const members=leaders.filter(l=>own.includes(l.rows[0])),grid=make('div','elGrid'),section=make('section','elEra',make('div','elEraHead',make('h2','',of(names)),make('p')),grid)
      section.style.setProperty('--wall',walls[i])
      return {number:i+1,title:of(names),wall:walls[i],el:section,grid,note:section.querySelector('p'),members:members.map(leader=>({leader,card:card(leader)}))}
    })
    cards=eras.flatMap(e=>e.members)
    const find=Object.assign(make('input'),{type:'search',value:state.words,placeholder:t('Search names, places, ships','Namen, Orte, Schiffe suchen'),oninput(){state.words=this.value;filter()}})
    find.setAttribute('aria-label',find.placeholder)
    const choice=(label,name,options)=>{
      const select=make('select','',options.map(([value,words])=>Object.assign(new Option(words,value),{selected:value===state[name]})))
      select.setAttribute('aria-label',label);select.onchange=()=>{state[name]=select.value;filter()}
      return select
    }
    const told=Object.assign(make('input'),{type:'checkbox',checked:state.told,onchange(){state.told=this.checked;filter()}})
    const tools=make('div','elTools',make('label','elFind',icon(Search),find),
      choice(t('Way of travel','Art der Reise'),'kind',[['',t('All ways of travel','Alle Arten zu reisen')],...Object.entries(kinds).map(([id,name])=>[id,of(name)])]),
      choice(t('Order','Reihenfolge'),'sort',[['time',t('By time','Nach Zeit')],['name',t('By name','Nach Namen')],['km',t('Farthest first','Weiteste zuerst')]]),
      make('label','elCheck',told,t('Only with crew and supplies','Nur mit Mannschaft und Ausrüstung')),make('span','elCount'))
    tools.lastChild.setAttribute('role','status')
    return [hero,numbers(),make('section','elPeople',make('h2','',t('All leaders','Alle Leiter')),make('p','elLead',t('Photographs and statues stand free, paintings and prints hang in a frame. Where nobody was portrayed, the line of the journey stands in.','Fotografien und Statuen stehen frei, Gemälde und Drucke hängen im Rahmen. Wo es kein Bildnis gibt, steht die Linie der Reise.')),tools,plan.el),...eras.map(e=>e.el),about()]
  }
  function card(leader){
    const {row,rows}=leader,record=rows.map(r=>records[r.id]).find(r=>r?.out)
    const facts=[[t(`${amount(roundKm(leader.km))} km`,`${amount(roundKm(leader.km))} km`)],record&&[icon(Users,13),amount(record.out)]].filter(Boolean)
    const rest=rows.length>1?'':travellers(row,language).split(' · ').slice(1).join(', ')
    const el=button('elCard',open(row.id),make('span','elStage',portrait(row)),make('span','elLabel',make('strong','',leaderOf(row)),
      make('small','',rows.length>1?t(`${rows.length} journeys, `,`${rows.length} Reisen, `)+dates(rows[0].years.split('–')[0])+'–'+rows.at(-1).years.split('–').at(-1):title(row)+', '+dates(row.years)),rest&&make('small','',t('With ','Mit ')+rest),
      make('span','elFacts',facts.map(parts=>make('i','',...parts)))))
    el.dataset.journey=row.id
    el.style.setProperty('--mark',`var(--${row.kind})`)
    return el
  }
  function filter(){
    const words=plain(state.words.trim()).split(/\s+/).filter(Boolean)
    const fits=({leader})=>(!state.told||leader.known)&&(!state.kind||leader.rows.some(r=>r.kind===state.kind))&&words.every(w=>leader.terms.includes(w))
    const order={time:(a,b)=>a.leader.rows[0].year-b.leader.rows[0].year,name:(a,b)=>leaderOf(a.leader.row).localeCompare(leaderOf(b.leader.row),language),km:(a,b)=>b.leader.km-a.leader.km}[state.sort]
    let n=0
    for(const era of eras){
      const shown=era.members.filter(fits).sort(order)
      era.grid.replaceChildren(...shown.map(m=>m.card))
      era.el.hidden=!shown.length
      era.note.textContent=t(`${shown.length} leaders and groups`,`${shown.length} Leiter und Gruppen`)
      n+=shown.length
    }
    plan.draw()
    wall.querySelector('.elCount').textContent=n===cards.length?t(`${n} in all`,`${n} insgesamt`):n?t(`${n} found`,`${n} gefunden`):t('Nobody found. Try another word.','Niemand gefunden. Versuchen Sie ein anderes Wort.')
  }

  const numbers=()=>statistics({data,state,open,leaderOf,titleOf:title,portrait,wall:row=>walls[eraOf(row)],km:row=>roundKm(data.lines.journeys[row.id]?.km||0),
    watch:redrawn,list:()=>wall.querySelector('.elPeople').scrollIntoView()})
  const eraOf=row=>byPeriod(data.rows).findIndex(p=>p.rows.includes(row))
  function about(){
    const n=Object.keys(records).length
    return make('section','elAbout',make('h2','',t('How the figures were checked','Wie die Zahlen geprüft sind')),
      make('p','',t(`Crew, supplies and results are given for ${n} expeditions so far. Each figure was read in the source linked on the page of the expedition: reports of the travellers themselves, museums, archives and naval offices. Where sources differ, the page says so.`,`Mannschaft, Ausrüstung und Ergebnisse sind bisher für ${n} Expeditionen angegeben. Jede Zahl ist in der Quelle nachgelesen, die auf der Seite der Expedition verlinkt ist: Berichte der Reisenden selbst, Museen, Archive und Marineämter. Wo Quellen voneinander abweichen, steht es dort.`)),
      make('p','',t('All lengths are measured along the lines drawn on the globe. For old journeys these lines are partly conjecture, and some show only the way out. They tell the order of size, not the exact distance.','Alle Längen sind entlang der Linien auf dem Globus gemessen. Bei alten Reisen sind diese Linien zum Teil vermutet, manche zeigen nur den Hinweg. Sie geben die Größenordnung an, nicht die genaue Strecke.')))
  }

  // The page of one expedition.
  function page(row){
    const {texts,lines}=data,told=texts.journeys[row.id],record=records[row.id]||{},line=lines.journeys[row.id],era=eraOf(row)
    const facts=[[dates(row.years),t('when','wann')],[of(kinds[row.kind]),t('way of travel','Art der Reise')],line&&[amount(roundKm(line.km))+' km',t('drawn on the globe','auf dem Globus gezeichnet')],[amount(row.count),t('stops','Stationen')],record.out&&[amount(record.out),t('people set out','Menschen brachen auf')],record.ships&&[amount(record.ships),record.ships===1?t('ship or boat','Schiff oder Boot'):t('ships or boats','Schiffe oder Boote')]].filter(Boolean)
    const id=told?.[0],stage=make('div','elStage',portrait(row,true)),others=row.leader.rows
    const top=make('section','elTop',stage,make('div','elIntro',
      make('p','elEraName',of(byPeriod(data.rows)[era].names)),make('h2','',leaderOf(row)),make('p','elJourney',title(row)),
      travellers(row,language).includes(' · ')&&make('p','elWith',t('With ','Mit ')+travellers(row,language).split(' · ').slice(1).join(', ')),
      told&&make('p','elSummary',t(told[1],told[2])),
      make('div','elActions',button('elPrimary',()=>openLink(links.expeditions+'?route='+row.id),icon(Globe),t('Follow on the globe','Auf dem Globus folgen')),
        others.length>1&&make('span','elOthers',others.map(r=>{const b=button('',open(r.id),title(r),make('small','',dates(r.years)));if(r===row)b.setAttribute('aria-current','true');return b}))),
      id&&!drawn.has(id)&&texts.pictures[id]&&credit(texts.pictures[id],texts.licences)))
    top.style.setProperty('--wall',walls[era])
    const canvas=make('canvas','elRoute'),stops=make('ol','elStops'),source=make('p','elAside')
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t('Map of the route','Karte des Weges'))
    if(line)fill(row,canvas,stops,source).catch(error=>console.error(error))
    const big=list=>make('ul','elBig',list.map(([n,en,de])=>make('li','',make('b','',amount(n)),make('span','',t(en,de)))))
    const people=(typeof record.out==='number'&&(record.out<=450)||record.note)&&panel(t('The people','Die Menschen'),record.note&&of(record.note),typeof record.out==='number'&&record.out<=450&&crowd(record))
    const cargo=(record.carried?.length||record.load||record.costs)&&panel(t('What they carried','Was sie mitnahmen'),'',record.carried?.length&&big(record.carried),
      record.load&&make('h4','',t('Weights in kilograms','Gewichte in Kilogramm')),record.load&&bars(record.load.map(([value,en,de])=>({name:t(en,de),value}))),
      record.costs&&make('h4','',t('What it cost, in ','Was es kostete, in ')+of(record.costUnit)),record.costs&&bars(record.costs.map(([value,en,de])=>({name:t(en,de),value}))))
    const results=(told||record.brought?.length)&&panel(t('Results','Ergebnisse'),'',record.brought?.length&&big(record.brought),told&&make('ul','elPoints',t(told[3],told[4]).map(p=>make('li','',p))))
    const link=([name,url])=>make('li','',Object.assign(make('a','',name,icon(ExternalLink,13)),{href:url,target:'_blank',rel:'noopener'}))
    return [top,make('div','elBand',facts.map(([big,words])=>make('p','',make('b','',big),words))),
      make('div','elPanels elBody',...(cargo?[[people,results],[cargo]]:[[people],[results]]).map(own=>own.filter(Boolean)).filter(own=>own.length).map(own=>make('div','elPile',own)),
        line&&make('section','elPanel elWide',make('h3','',t('The route','Der Weg')),make('div','elWay',canvas,stops),source),
        make('section','elPanel elWide',make('h3','',t('Sources of the figures','Quellen der Zahlen')),record.sources?make('ul','elSources',record.sources.map(link)):make('p','elAside',t('No checked figures on crew and supplies yet for this journey. Its length is measured on the globe.','Für diese Reise gibt es noch keine geprüften Zahlen zu Mannschaft und Ausrüstung. Ihre Länge ist auf dem Globus gemessen.')))),
      neighbours(row)]
  }
  async function fill(row,canvas,list,source){
    const turn=drawing
    let stops,from,path
    if(row.page===null){
      const [{features},{default:english}]=await Promise.all([fetch('./forster.geojson').then(r=>r.json()),import('./atlas.en.json')])
      const own=features.filter(f=>f.properties.journey_id===row.id&&f.geometry.type==='Point')
      stops=own.map(({geometry,properties:p})=>{const said=language==='de'?p:{...p,name:term(p.name),...english[p.id]};return {at:geometry.coordinates,date:p.date,name:said.name,text:said.description}})
      path=features.find(f=>f.properties.journey_id===row.id&&f.geometry.type!=='Point').geometry
      from=[own[0].properties.reference,own[0].properties.source]
    }else{
      const record=await loadExpedition(row)
      stops=record.stops.map(([lon,lat,date,en,de,enText,deText])=>({at:[lon,lat],date,name:t(en,de),text:t(enText,deText)}))
      path={type:'MultiLineString',coordinates:record.path}
      from=[record.credit,record.source]
    }
    if(turn!==drawing)return
    list.append(...stops.map(s=>make('li','',make('strong','',s.name),make('small','',day(s.date)),s.text&&make('p','',s.text))))
    if(/^https?:/.test(from[1]))source.append(t('Course of the journey: ','Verlauf der Reise: '),Object.assign(make('a','',from[0]||from[1]),{href:from[1],target:'_blank',rel:'noopener'}))
    else if(from[0])source.append(t('Course of the journey: ','Verlauf der Reise: ')+from[0])
    const colour=getComputedStyle(el).getPropertyValue('--mapLine-'+row.kind).trim()
    redrawn(canvas,()=>route(canvas,path,stops.map(s=>s.at),colour).catch(error=>console.error(error)))
  }
  function neighbours(row){
    const all=data.leaders.toSorted((a,b)=>a.rows[0].year-b.rows[0].year),at=all.indexOf(row.leader)
    const leaf=(leader,name,...inside)=>leader&&button(name,()=>enter({journey:leader.row.id}),...inside)
    return make('nav','elNext',leaf(all[at-1],'',icon(ArrowLeft),all[at-1]&&leaderOf(all[at-1].row))||make('span'),leaf(all[at+1],'',all[at+1]&&leaderOf(all[at+1].row),icon(ArrowRight)))
  }

  onLanguage(()=>{if(el.open&&data)draw()})
  // A closed overview draws nothing.
  el.addEventListener('close',()=>{drawing++;watcher?.disconnect();watcher=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #leaders, with ?journey=ID. */
  el.start=async link=>{
    await load()
    const id=new URLSearchParams(link.split('?')[1]).get('journey')
    if(!el.open)el.showModal()
    enter({journey:data.byId.has(id)?id:''})
  }
  closeButton({name:'leaders',view:el,watch:[wall],open:()=>state.journey&&'journey',close:home})
  return el
}
function day(date){
  if(!/^\d{4}(-\d{2}){0,2}$/.test(date))return dates(date)
  const [year,month,own]=date.split('-')
  return month?new Intl.DateTimeFormat(language==='de'?'de-DE':'en-GB',{year:'numeric',month:'long',day:own?'numeric':undefined,timeZone:'UTC'}).format(new Date(Date.UTC(+year,month-1,own||1))):year
}
