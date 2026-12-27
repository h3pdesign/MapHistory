import {createElement,ArrowLeft,ArrowRight,Globe} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {personPage} from './personPage.js'
import {yearName} from './civilisationYears.js'
import {labs} from './scienceLabs.js'
import {fetch} from './files.js'

// The great astronomers, a part of the science museum (src/science.js): six rooms with portraits, a chart of who learned from whom,
// their instruments, and a page for each of them. The columns of a person are described in scripts/astronomers.py.
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const svg=(tag,attributes,...parts)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value)
  node.append(...parts)
  return node
}
export const rooms=[
  [['Measure the sky','Den Himmel messen'],['Antiquity','Antike'],['Greeks turn stories of gods into geometry. Their books rule the sky for a thousand years and more.','Griechen machen aus Göttergeschichten Geometrie. Ihre Bücher beherrschen den Himmel weit über tausend Jahre.'],'#3a3f63'],
  [['From Baghdad to Beijing','Von Bagdad bis Peking'],['India, Islamic world, China','Indien, islamische Welt, China'],['Observatories as large as houses, better calendars and star tables that Europe will copy.','Sternwarten so groß wie Häuser, bessere Kalender und Sterntafeln, die Europa übernehmen wird.'],'#2f5560'],
  [['The Earth sets off','Die Erde setzt sich in Bewegung'],['1473 – 1687'],['A canon, a nobleman, a mathematician and a professor take the world apart and put the Sun in the middle.','Ein Domherr, ein Edelmann, ein Mathematiker und ein Professor zerlegen die Welt und setzen die Sonne in die Mitte.'],'#5b3f35'],
  [['The clockwork of the heavens','Das Uhrwerk des Himmels'],['1629 – 1848'],['One law for apple and Moon, the speed of light, comets that keep their time, and a new planet.','Ein Gesetz für Apfel und Mond, die Geschwindigkeit des Lichts, pünktliche Kometen und ein neuer Planet.'],'#2c4a45'],
  [['Distances and light','Entfernungen und Licht'],['1784 – 1910'],['How far is a star, and what does its light tell? Glass and patience give the answers.','Wie weit ist ein Stern, und was verrät sein Licht? Glas und Geduld geben die Antworten.'],'#4a3a58'],
  [['The universe grows','Das Weltall wächst'],['1863 – today','1863 – heute'],['From one Milky Way to billions of galaxies. Many of the greatest finds are made by women whom the universities did not want.','Von einer Milchstraße zu Milliarden Galaxien. Viele der größten Funde gelingen Frauen, die man an den Universitäten nicht wollte.'],'#23355c']
]
const short={hevelius:'Hevelius',tusi:'al-Tusi',guo:'Guo Shoujing',jaisingh:'Jai Singh',ulughbeg:'Ulugh Beg',bell:'Bell Burnell',wherschel:'W. Herschel',cherschel:'C. Herschel',tycho:'Tycho Brahe',galileo:['Galileo','Galilei'],leverrier:'Le Verrier',eudoxus:['Eudoxus','Eudoxos']}
const nameOf=person=>t(person[1],person[2]),shortOf=person=>short[person[0]]?[short[person[0]]].flat().at(language==='de'?-1:0):nameOf(person).split(' ').at(-1)
const year=([value,about])=>yearName(value,!about,language==='de')
// The era stands once, at the end.
const lived=person=>person[4]?`${person[4][0]<1000?year(person[3]).replace(/ (BCE|CE|v\. Chr\.|n\. Chr\.)$/,''):year(person[3])} – ${year(person[4])}`:t(`born ${year(person[3])}`,`geboren ${year(person[3])}`)
const event=(when,title)=>links.history+'?event='+encodeURIComponent(when+' '+title)

let known,charts
const load=async name=>{
  const response=await fetch(`./science/${name}.json`,{cache:'no-cache'})
  if(!response.ok)throw Error(name)
  return response.json()
}

/** The portrait of a person in a frame, or a star where there is no free picture. */
function framed(person){
  const box=make('span','starFrame'+(person[16]?'':' blank'))
  if(person[16])box.append(Object.assign(make('img'),{src:`./science/people/${person[0]}.webp`,alt:'',loading:'lazy',decoding:'async',width:384,height:480}))
  else box.append(svg('svg',{viewBox:'0 0 80 100','aria-hidden':'true'},svg('path',{d:'M40 22C42 44 46 48 66 50C46 52 42 56 40 78C38 56 34 52 14 50C34 48 38 44 40 22Z'})),make('i','',nameOf(person)))
  return box
}
/** Who learned from whom, as a chart of stars from left to right in time. */
function chain(people,show){
  const step=43,high=330,levels=[.2,.66,.4,.84,.1,.53,.3,.74],at=new Map(people.toSorted((a,b)=>a[3][0]-b[3][0]).map((person,i)=>[person[0],[34+i*step,18+levels[i%levels.length]*(high-60)]]))
  const wide=68+people.length*step,lines=svg('svg',{viewBox:`0 0 ${wide} ${high}`,style:`width:${wide}px;height:${high}px`,'aria-hidden':'true'}),host=make('div','starChart',lines),scroller=make('div','starChain',host)
  host.style.width=wide+'px'
  const drawn=new Map
  for(const person of people)for(const [other] of person[14]){
    const pair=[person[0],other].sort().join(' ')
    if(drawn.has(pair))continue
    const [[x,y],[X,Y]]=[person[0],other].map(id=>at.get(id)),bend=Math.min(60,Math.abs(X-x)*.16)
    const line=svg('path',{d:`M${x} ${y}Q${(x+X)/2} ${(y+Y)/2-bend} ${X} ${Y}`})
    lines.append(line)
    drawn.set(pair,line)
  }
  const light=(id,on)=>{for(const [pair,line] of drawn)line.classList.toggle('on',on&&pair.split(' ').includes(id))}
  for(const [id,[x,y]] of at){
    const person=people.find(own=>own[0]===id),b=button('',()=>show(id),make('i'),make('span','',shortOf(person)),make('small','',String(Math.abs(person[3][0]))+(person[3][0]<0?t(' BCE',' v. Chr.'):'')))
    b.style.cssText=`left:${x}px;top:${y}px`
    b.title=nameOf(person)
    b.onpointerenter=b.onfocus=()=>light(id,true)
    b.onpointerleave=b.onblur=()=>light(id,false)
    host.append(b)
  }
  scroller.tabIndex=-1
  return scroller
}
const labCard=(lab,openLab)=>button('sciTry',()=>openLab(lab),make('span','sciStill',Object.assign(make('img'),{src:`./science/labs/${lab.id}.webp`,alt:'',loading:'lazy',decoding:'async',width:720,height:405}),lab.space&&make('b','','3D')),make('strong','',t(...lab.title)),make('small','',t(...lab.ask)))

/** The rooms. show(id) opens a person, home the science museum. */
function museum(host,{people},{show,home,openLab}){
  const plan=hallPlan(host,()=>t('Rooms','Räume'))
  const list=rooms.map(([title,dates,text,wall],i)=>{
    const own=people.filter(person=>person[5]===i+1)
    const el=hall({number:i+1,title:t(...title),dates:t(dates[0],dates.at(-1)),text:t(...text),wall,light:false,hanging:own.map(person=>exhibit({thing:framed(person),label:[nameOf(person),lived(person),t(person[7],person[8])],open:()=>show(person[0])}))})
    return {el,number:i+1,title:t(...title),wall}
  })
  const used=new Set(people.flatMap(person=>person[13])),instruments=labs.filter(({id})=>used.has(id))
  host.replaceChildren(museumNav('science'),
    make('div','starHead',make('div','',button('starHome',home,createElement(ArrowLeft),t('Science museum','Museum der Wissenschaft')),make('h2','',t('The great astronomers','Die großen Astronomen')),
      make('p','',t(`${people.length} portraits from 24 centuries: people who lifted their eyes and changed the world with what they saw. Each line joins two who learned from each other, helped each other or quarrelled.`,`${people.length} Porträts aus 24 Jahrhunderten: Menschen, die den Blick hoben und mit dem, was sie sahen, die Welt veränderten. Jede Linie verbindet zwei, die voneinander lernten, einander halfen oder stritten.`)))),
    chain(people,show),plan.el,...list.map(({el})=>el),
    make('section','sciLabs',make('h2','',t('Their instruments','Ihre Instrumente')),make('p','',t('Models to turn and to use.','Modelle zum Drehen und Benutzen.')),make('div','',instruments.map(lab=>labCard(lab,openLab)))),
    make('section','sciNotes',make('p','',t('The choice is ours, and many who belong here are missing. Portraits from antiquity and the Middle Ages were imagined much later. Where no free picture exists, a star hangs in the frame.','Die Auswahl ist unsere, und viele, die hierher gehören, fehlen. Porträts aus Antike und Mittelalter sind viel spätere Erfindungen. Wo es kein freies Bild gibt, hängt ein Stern im Rahmen.')))
  )
  plan.draw(list)
}

/** A small map with the numbered places of a person. */
function chart(person,map){
  const [land,dots]=map
  const picture=svg('svg',{viewBox:'0 0 480 270','aria-hidden':'true',class:'starMap'},svg('path',{d:land,class:'land'}),
    dots.length>1?svg('path',{d:'M'+dots.map(([x,y])=>`${x} ${y}`).join('L'),class:'way'}):'',
    ...dots.map(([x,y,X,Y],i)=>svg('g',{},svg('path',{d:`M${x} ${y}L${X} ${Y}`,class:'pin'}),svg('circle',{cx:x,cy:y,r:11}),svg('text',{x,y:y+4},String(i+1)))))
  return make('section','starPlaces',make('h3','',t('Places of a life','Orte eines Lebens')),picture,
    make('ol','',person[11].map(([years,en,de,what,was])=>make('li','',make('div','',make('strong','',t(en,de)),make('small','',years.replace(/~/g,t('c. ','um ')).replace(/(^|\s)-(\d+)/g,(_,gap,value)=>gap+value+t(' BCE',' v. Chr.')).replace(/^–/,t('until ','bis '))),make('span','',t(what,was)))))))
}
function page(host,{people,licences},maps,person,{show,all,openLab,openEntry}){
  const at=people.indexOf(person),picture=person[16]
  const credit=picture&&make('figcaption','',{i:t('Imagined much later. ','Viel später erdacht. ')}[picture[3]]||'',Object.assign(make('a','',picture[1]||'Wikimedia Commons'),{href:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(picture[0].replace(/ /g,'_')),target:'_blank',rel:'noopener'}),', ',licences[picture[2]][1]?Object.assign(make('a','',licences[picture[2]][0]),{href:licences[picture[2]][1],target:'_blank',rel:'noopener'}):t(licences[picture[2]][0],licences[picture[2]][0].replace('Public domain','gemeinfrei')))
  const works=person[12].map(([when,en,de,exact,own])=>({year:yearName(when,exact,language==='de'),title:t(en,de),open:own?()=>openEntry(when+' '+en):undefined,
    links:[Object.assign(make('a','',createElement(Globe),t('On the globe','Auf dem Globus')),{href:event(when,en)})]}))
  const tools=person[13].map(id=>labs.find(lab=>lab.id===id)).filter(Boolean)
  const kin=person[14].map(([id,en,de])=>{
    const other=people.find(own=>own[0]===id)
    return button('starKin',()=>show(id),framed(other),make('span','',make('strong','',nameOf(other)),make('small','',t(en,de))))
  })
  const door=(other,before)=>other&&button(before?'before':'after',()=>show(other[0]),before&&createElement(ArrowLeft),make('span','',make('small','',before?t('Before','Davor'):t('Next','Weiter')),nameOf(other)),!before&&createElement(ArrowRight))
  const room=rooms[person[5]-1]
  const own=make('div','personPage starPerson',...personPage({
    portrait:[framed(person),credit],dates:lived(person),name:nameOf(person),text:[t(person[7],person[8]),t(person[9],person[10])],
    heading:t('In the history of the world','In der Geschichte der Welt'),works,
    extra:[maps?.[person[0]]&&chart(person,maps[person[0]]),
      tools.length&&make('section','starTools',make('h3','',t('Try it yourself','Selbst ausprobieren')),make('div','',tools.map(lab=>labCard(lab,openLab)))),
      kin.length&&make('section','',make('h3','',t('Joined by a line','Durch eine Linie verbunden')),make('div','starKins',kin)),
      make('section','starSources',make('h3','',t('Sources','Quellen')),make('p','',person[15].flatMap(([name,href],i)=>[i?' · ':'',Object.assign(make('a','',name),{href,target:'_blank',rel:'noopener'})])))].filter(Boolean)
  }))
  const ways=make('nav','sciNext',door(people[at-1],true),door(people[at+1]))
  ways.setAttribute('aria-label',t('Next astronomers','Nächste Astronomen'))
  own.style.setProperty('--wall',room[3])
  host.replaceChildren(museumNav('science'),make('div','starBack',button('starHome',all,createElement(ArrowLeft),t('The great astronomers','Die großen Astronomen')),make('span','',t(...room[0]))),own,ways)
}
/**
 * Fills host with the rooms, or with the page of the person id. ways: show(id), all(), home(), openLab(lab), openEntry(key).
 * current() tells whether that is still wanted once the files are there.
 */
export async function astronomers(host,id,ways,current){
  known||=load('astronomers').catch(error=>{known=null;throw error})
  const data=await known
  const person=data.people.find(own=>own[0]===id)
  if(!current())return
  if(!person)return museum(host,data,ways)
  charts||=load('astronomers-maps').catch(()=>{charts=null})
  const maps=await charts
  if(current())page(host,data,maps,person,ways)
}
