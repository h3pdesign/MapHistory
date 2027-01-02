import {createElement,ArrowLeft,ArrowRight,Box,Pause,Play} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {openLink} from './links.js'
import {still} from './flow.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {button,make,of,t} from './biology/parts.js'
import {spanText} from './routeCard.js'
import {cities,hallOf,halls,tableOf} from './cities/halls.js'
import {periodsOf} from './cities/years.js'
import './cityMuseum.css'

// The museum of cities in 3D: each city as a model on a table in its hall, and a page for each on which its table goes through the years.
// The tables are pictures from scripts/city-pictures.mjs. docs/history-of-the-world.md tells how to add a city.
const faces=['rome','paris','vienna','dresden']
const dated=year=>year<0?-year+t(' BCE',' v. Chr.'):String(year)
const table=(src,eager)=>Object.assign(new Image(660,440),{src,alt:'',decoding:'async',loading:eager?'eager':'lazy'})

export function createCityMuseum(leave){
  const el=make('dialog');el.id='cities'
  const back=button('icon',()=>city?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer')),wall=make('div','cmWall')
  back.dataset.back=''
  wall.tabIndex=-1
  const plan=hallPlan(wall,()=>t('Halls','Säle'))
  let nav=museumNav('cities')
  el.append(header,nav,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // The open city, the year on its table, what its file tells, and the timer that plays the years.
  let city=null,year=null,told=null,playing=0,asked=0,rooms=[]
  const stop=()=>{clearInterval(playing);playing=0}
  const tell=()=>el.dispatchEvent(new CustomEvent('citychange',{detail:city?`city=${city.id}${year===null||year===told?.usual?'':'&year='+year}`:''}))
  function home(){
    const room=hallOf(city).id
    leaving();enter(null)
    rooms.find(r=>r.id===room)?.el.scrollIntoView()
  }
  const visit=next=>{leaving();enter(next)}
  async function enter(next,at){
    const mine=++asked
    stop();city=next;year=told=null
    plan.el.hidden=!!city
    draw();wall.scrollTop=0
    if(!city)return tell()
    growInto(stand,'contain')
    try{
      const whole=await (await import('./cityView.js')).cityFile(city.id)
      if(mine!==asked)return
      const ages=whole.ages||[whole],tables=periodsOf(whole)
      told={
        usual:tables.at(-1).face,
        periods:whole.periods.map(([y,name])=>{const i=tables.findIndex(a=>a.years.includes(y));return {year:y,name,age:ages[i],wide:ages[i].table&&2*ages[i].table[2]}})
      }
      year=told.periods.some(p=>p.year===at)?at:told.usual
      draw()
    }catch(error){console.warn(error)}
    tell()
  }

  /* The page of a city. */
  let stand,times,now,look
  function show(next){
    const before=told.periods.find(p=>p.year===year),period=told.periods.find(p=>p.year===next)
    year=next
    const img=table(tableOf(city,year),true)
    img.width=1200;img.height=800
    // The new picture comes over the old one, which goes once the other is there. In between the houses seem to change.
    const old=[...stand.children]
    if(old.length&&!still()&&before.age===period.age)img.className='comes'
    const fresh=()=>{for(const o of old)o.remove()}
    img.decode().catch(()=>{}).then(()=>{stand.append(img);if(img.className)img.onanimationend=fresh;else fresh()})
    img.alt=t(`Table model of ${city.name[0]} around ${dated(year)}`,`Tischmodell von ${city.name[1]} um ${dated(year)}`)
    now.replaceChildren(make('strong','',dated(year)),make('span','',of(period.name)),period.wide&&make('small','',t(`A piece of the city, ${period.wide} metres wide`,`Ein Stück der Stadt, ${period.wide} Meter breit`)))
    for(const b of times.querySelectorAll('[data-year]'))b.setAttribute('aria-pressed',String(+b.dataset.year===year))
    const on=times.querySelector('[aria-pressed=true]')
    if(on&&times.scrollWidth>times.clientWidth)times.scrollLeft=on.offsetLeft-times.offsetLeft-(times.clientWidth-on.offsetWidth)/2
    drawLook(period.age)
  }
  const choose=next=>{show(next);tell()}
  function play(){
    const years=told.periods.map(p=>p.year),step=()=>{const next=years[years.indexOf(year)+1];if(next!==undefined)choose(next);if(year===years.at(-1)){stop();drawPlay()}}
    if(playing){stop();return drawPlay()}
    playing=setInterval(step,2600)
    if(year===years.at(-1))choose(years[0]);else step()
    drawPlay()
  }
  function drawPlay(){
    const b=times.querySelector('.cmPlay')
    b.replaceChildren(createElement(playing?Pause:Play),make('span','',playing?t('Pause','Anhalten'):t('Through the years','Durch die Jahre')))
  }
  const into=(at='')=>`${city.link}?year=${year}${at}`
  /** The places of the city to stand before, those that exist in the year on the table. */
  function drawLook(age){
    look.replaceChildren(make('h3','',t('Stand before it in 3D','In 3D davorstehen')),make('div','cmSights',age.sights.slice(1).filter(([,,,,,first=-Infinity])=>first<=year).map(([name,lon,lat])=>button('',()=>openLink(into(`&at=${lon},${lat}`)),of(name)))))
  }
  function page(){
    const room=hallOf(city),others=[...room.cities.slice(room.cities.indexOf(city)+1),...room.cities.slice(0,room.cities.indexOf(city))].slice(0,3),el=make('article','cmCity')
    el.style.setProperty('--wall',room.wall)
    stand=make('div','cmStand');times=make('div','cmTimes');now=make('p','cmNow');look=make('div','cmLook')
    now.setAttribute('role','status');times.setAttribute('role','group');times.setAttribute('aria-label',t('Years','Jahre'))
    el.append(make('div','cmRoom',stand,now,times),
      make('div','cmText',make('small','cmKicker',spanText(city.years)),make('h2','',of(city.name)),make('p','cmLead',of(city.about)),
        button('cmFly',()=>openLink(year===null?city.link:into()),createElement(Box),t('Fly through it in 3D','In 3D hindurchfliegen')),look,
        make('h3','',t('In the same hall','Im selben Saal')),
        make('div','cmOthers',others.map(c=>button('',()=>visit(c),table(c.table),make('span','',of(c.name),createElement(ArrowRight)))))))
    if(told){
      times.append(button('cmPlay',play),...told.periods.map(p=>{const b=button('',()=>{stop();drawPlay();choose(p.year)},make('b','',dated(p.year)),make('span','',of(p.name)));b.dataset.year=p.year;return b}))
      drawPlay()
    }else stand.append(table(city.table,true))
    return el
  }

  /* The halls. */
  function draw(){
    heading.textContent=t('Museum of cities in 3D','Museum der Städte in 3D')
    el.setAttribute('aria-label',heading.textContent)
    back.title=t('Back','Zurück');back.setAttribute('aria-label',back.title)
    if(city){
      wall.replaceChildren(page())
      if(told)show(year)
      return
    }
    rooms=halls.map(own=>({id:own.id,number:own.number,title:of(own.title),wall:own.wall,el:hall({number:own.number,title:of(own.title),dates:of(own.dates),text:of(own.text),wall:own.wall,
      standing:own.cities?own.cities.map(c=>exhibit({thing:table(c.table),label:[of(c.name),spanText(c.years)],open:()=>visit(c)})):own.towns.map(c=>exhibit({thing:Object.assign(new Image(640,600),{src:c.table,alt:'',decoding:'async',loading:'lazy'}),label:[of(c.name),of(c.place)],open:()=>openLink(c.link)}))})}))
    const door=make('section','cmDoor',make('div','',make('h2','',t('Cities on the table','Städte auf dem Tisch')),
      make('p','',t('Great cities as they once stood, house by house. Choose one, let the years pass over its table, and then fly through its streets in 3D.','Große Städte, wie sie einst standen, Haus für Haus. Wählen Sie eine, lassen Sie die Jahre über ihren Tisch ziehen und fliegen Sie dann in 3D durch ihre Straßen.'))),
      make('div','cmRow',faces.map(id=>cities.find(c=>c.id===id)).map(c=>button('',()=>visit(c),table(c.table,true),make('span','',of(c.name))))))
    wall.replaceChildren(door,...rooms.map(r=>r.el))
    plan.draw(rooms)
  }
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('cities');nav.replaceWith(next);nav=next
    stop();draw()
  })
  el.addEventListener('close',()=>{asked++;stop();wall.replaceChildren()})
  el.place=()=>{const was=city,at=year;return ()=>enter(was,at)}
  /** Opens #cities, with ?city=ID and &year, or ?hall=ID. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),one=cities.find(c=>c.id===query.get('city'))
    if(!el.open)el.showModal()
    await enter(one||null,query.has('year')?+query.get('year'):undefined)
    if(!one)rooms.find(r=>r.id===query.get('hall'))?.el.scrollIntoView()
  }
  closeButton({name:'cities',view:el,watch:[wall],open:()=>city&&'city',close:home})
  return el
}
