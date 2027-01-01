import {createElement,ArrowLeft} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {links,openLink} from './links.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {spanText} from './routeCard.js'
import {halls,sites} from './siteMuseum/halls.js'
import {sitePage} from './siteMuseum/page.js'
import './siteMuseum.css'

// The museum of archaeological and historic sites: models in 3D on plinths, ground plans and old excavation plans on the wall. docs/site-museum.md tells how.
const kinds={'':['All','Alle'],model:['In 3D','In 3D'],plan:['Ground plans','Grundrisse'],old:['Old plans and views','Alte Pläne und Ansichten']}
const models=halls.flatMap(h=>h.models),faces=['giza','colossus','olympiazeus','tikal','haithabu','machupicchu','pharos','karnak','lindholm'].map(id=>models.find(c=>c.id===id)).filter(Boolean).slice(0,4)
const picture=(src,w,h,name='',loading='lazy')=>Object.assign(new Image(w,h),{src,alt:'',loading,decoding:'async',className:name})
/** A model on its table. One without that picture hangs its view there instead. */
const table=(c,loading)=>{const img=picture(c.table,640,600,'seTable',loading);img.onerror=()=>{img.onerror=null;img.className+=' flat';img.src=c.picture};return img}

export function createSiteMuseum(leave){
  const el=make('dialog');el.id='siteMuseum'
  const back=button('icon',()=>state.site?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),chips=make('div','seKinds'),wall=make('div','seWall')
  count.setAttribute('role','status');chips.setAttribute('role','group')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','seTools',find,chips,count)
  let nav=museumNav('sites')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: site (its page is open), words of the search, kind of things shown
  let state={site:'',words:'',kind:''},live,rooms=[],door
  const visit=site=>{leaving();enter({...state,site})}
  function home(at=sites.get(state.site).hall){
    leaving();enter({...state,site:''})
    if(at)toHall(at)
  }
  function enter(next){
    state={site:'',words:'',kind:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('sitechange',{detail:state.site&&'site='+state.site}))
  }
  function draw(){
    live?.dispose();live=null
    heading.textContent=t('Museum of archaeological sites','Museum der archäologischen Stätten')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search sites and countries','Stätten und Länder suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    chips.setAttribute('aria-label',t('What to show','Was gezeigt wird'))
    chips.replaceChildren(...Object.entries(kinds).map(([kind,name])=>{const b=button('',()=>{state.kind=kind;filter();wall.scrollTop=0},of(name));b.dataset.kind=kind;return b}))
    tools.hidden=plan.el.hidden=!!state.site
    if(state.site){
      const site=sites.get(state.site)
      live=sitePage(site,halls.find(h=>h.id===site.hall),{visit,home})
      return wall.replaceChildren(live.el)
    }
    rooms=halls.map(own=>{
      const tiles=[],hung=(kind,thing,label,words,open)=>{
        const tile=exhibit({thing,label,open})
        tiles.push({tile,kind,words:plain(words.flat().join(' '))})
        return tile
      }
      const standing=own.models.map(c=>hung('model',table(c),[of(c.name),[of(c.place),spanText(c.years)].join(' · '),t('Walk around it in 3D','In 3D umhergehen')],[c.name,c.place,c.about],()=>openLink(c.link)))
      const hanging=own.sites.flatMap(s=>[
        hung('plan',make('span','seFrame',picture(s.picture,640,480)),[of(s.name),of(s.land),t('Ground plan','Grundriss')],[s.name,s.land,s.about,(s.plan.old||[]).flat()],()=>visit(s.id)),
        ...s.old.map(o=>hung('old',make('span','seFrame seOldFrame',picture(`./plans/sheets/${o.file}-small.avif`,300,220)),[of(o.title),`${of(s.name)}, ${of(o.year)}`],[o.title,s.name,s.land],()=>visit(s.id)))])
      const room=hall({number:own.number,title:of(own.title),dates:of(own.dates),text:of(own.text),wall:own.wall,hanging,standing})
      room.querySelector('.hallHead').append(button('seMap',()=>openLink(`${links.history}?area=${own.map}`),t('This part of history on the map','Dieser Teil der Geschichte auf der Karte')),...own.science?[button('seMap',()=>openLink(`${links.science}?culture=${own.science}`),t('What they found out about the world','Was sie über die Welt herausfanden'))]:[])
      return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,el:room}
    })
    door=make('section','seDoor',make('div','',make('h2','',t('Dug up and built again','Ausgegraben und wieder aufgebaut')),
      make('p','',t(`Temples, tombs, ports and lost cities from Stonehenge to Angkor. ${models.length} places stand here as models to walk around in 3D, and ${sites.size} ground plans show what was found, stage by stage.`,`Tempel, Gräber, Häfen und verlorene Städte von Stonehenge bis Angkor. ${models.length} Orte stehen hier als Modelle, durch die Sie in 3D gehen können, und ${sites.size} Grundrisse zeigen Phase für Phase, was gefunden wurde.`))),
      make('div','seRow',...faces.map(c=>button('',()=>openLink(c.link),table(c,'eager'),make('span','',of(c.name))))))
    const about=make('section','seAbout',make('h2','',t('How sure is this?','Wie sicher ist das?')),
      make('p','',t('The plans are drawn from surveys, excavation plans and maps, simplified and to scale. On the page of a site a mark says how sure its plan is, and dashed outlines are uncertain in place or shape. Many places were dug only in part, so an empty space on a plan often means that nobody has looked there yet.','Die Pläne sind nach Vermessungen, Grabungsplänen und Karten gezeichnet, vereinfacht und maßstäblich. Auf der Seite einer Stätte sagt ein Zeichen, wie sicher ihr Plan ist, und gestrichelte Umrisse sind in Lage oder Form unsicher. Viele Orte wurden nur zum Teil ausgegraben. Eine leere Fläche heißt darum oft nur, dass dort noch niemand nachgesehen hat.')),
      make('div','seWays',...[[['All sites on the map','Alle Stätten auf der Karte'],links.history+'?area=ű'],[['Cities, castles and more','Städte, Burgen und mehr'],links.start+'?museums']].map(([name,to])=>button('',()=>openLink(to),of(name)))),
      make('small','',t('Plans contain data © OpenStreetMap contributors.','Die Pläne enthalten Daten © OpenStreetMap-Mitwirkende.')))
    wall.replaceChildren(door,...rooms.map(r=>r.el),about)
    plan.draw(rooms)
    filter()
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean),{kind}=state
    let n=0
    wall.querySelector('.seNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {tile,kind:own,words:text} of room.tiles){tile.hidden=kind&&own!==kind||!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!some;n+=some
    }
    door.hidden=words.length>0||!!kind
    if(!n)wall.prepend(make('p','seNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind))
    plan.draw()
    count.textContent=words.length||kind?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('sites');nav.replaceWith(next);nav=next
    draw()
  })
  el.addEventListener('close',()=>{live?.dispose();live=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #sites, with ?site=ID, ?hall=ID or ?show=model, plan or old. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),site=query.get('site'),kind=query.get('show')
    if(!el.open)el.showModal()
    enter({site:sites.has(site)?site:'',kind:kinds[kind]?kind:''})
    if(!state.site)toHall(query.get('hall'))
  }
  closeButton({name:'sites',view:el,watch:[wall],open:()=>state.site&&'site',close:()=>home()})
  return el
}
