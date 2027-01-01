import {enlargeable} from './enlarge.js'
import {createElement,ArrowLeft,ArrowRight,Feather,Globe,Sunrise} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {links} from './links.js'
import {writers as shared} from './enlightenmentMuseum/writers.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {personPage} from './personPage.js'
import {lifeMap} from './lifeMap.js'
import {yearName} from './civilisationYears.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {fetch} from './files.js'
import './writers.css'

// The museum of writers: portraits and a bookshelf in halls by period, a page for each writer and a room of his own for Theodor Fontane
// (src/fontaneRoom.js). The texts stand in data/writers.txt, docs/writers.md tells how.
export const halls=[
  {title:['Courts and castles','Höfe und Burgen'],dates:['c. 1170 – 1230','um 1170 – 1230'],wall:'#74502f',text:['Poets ride from castle to castle and sing of love, honour and the Grail. Few of their listeners can read.','Dichter reiten von Burg zu Burg und singen von Liebe, Ehre und dem Gral. Wenige ihrer Zuhörer können lesen.']},
  {title:['Reformation and war','Reformation und Krieg'],dates:['1494 – 1676'],wall:'#4f4a42',text:['The printing press gives fools, preachers and shoemakers a voice. Then thirty years of war find their words.','Der Buchdruck gibt Narren, Predigern und Schuhmachern eine Stimme. Dann finden dreißig Jahre Krieg ihre Worte.']},
  {title:['Enlightenment and Weimar','Aufklärung und Weimar'],dates:['1748 – 1832'],wall:'#3d5f5a',text:['Reason, feeling and freedom. For one lifetime a town of 6,000 people is the capital of literature.','Vernunft, Gefühl und Freiheit. Ein Menschenleben lang ist eine Stadt von 6000 Einwohnern die Hauptstadt der Literatur.']},
  {title:['The Romantics','Die Romantiker'],dates:['1793 – 1859'],wall:'#38486c',text:['Night, forest and fairy tale. They look for the wonderful behind the everyday, and often find the uncanny.','Nacht, Wald und Märchen. Sie suchen das Wunderbare hinter dem Alltag und finden oft das Unheimliche.']},
  {title:['Between two revolutions','Zwischen zwei Revolutionen'],dates:['1826 – 1857'],wall:'#643f45',text:['The censor reads along. Some flee abroad, others into the quiet of a parsonage or the moor.','Der Zensor liest mit. Die einen fliehen ins Ausland, die anderen in die Stille eines Pfarrhauses oder ins Moor.']},
  {title:['The realists','Die Realisten'],dates:['1849 – 1912'],wall:'#4d5a3c',text:['Small towns, dykes, flats in Berlin: they look closely, and with humour. Theodor Fontane has a room of his own here.','Kleinstädte, Deiche, Berliner Wohnungen: Sie sehen genau hin, und mit Humor. Theodor Fontane hat hier sein eigenes Zimmer.']},
  {title:['Into the modern age','Aufbruch in die Moderne'],dates:['1888 – 1947'],wall:'#2f4459',text:['The city, the soul and the end of old families. Three Nobel Prizes hang on this wall.','Die Großstadt, die Seele und das Ende alter Familien. An dieser Wand hängen drei Nobelpreise.']},
  {title:['Burned and banished','Verbrannt und verbannt'],dates:['1912 – 1970'],wall:'#403733',text:['On 10 May 1933 students throw their books into the fire. Most of these writers flee. Some never come back.','Am 10. Mai 1933 werfen Studenten ihre Bücher ins Feuer. Die meisten dieser Schriftsteller fliehen. Manche kommen nie zurück.']},
  {title:['After the war','Nach dem Krieg'],dates:['1950 – today','1950 – heute'],wall:'#5b6570',text:['How can one write in this language after what happened? In two German states, in Austria, Switzerland, Paris and Romania.','Wie kann man in dieser Sprache schreiben nach dem, was geschah? In zwei deutschen Staaten, in Österreich, der Schweiz, Paris und Rumänien.']},
  {title:['Guests from England','Gäste aus England'],dates:['1564 – 1870'],wall:'#6b3034',text:['Three whom German writers have read, translated and envied. Shakespeare became almost one of their own.','Drei, die deutsche Schriftsteller gelesen, übersetzt und beneidet haben. Shakespeare wurde fast einer der Ihren.']}
]
// The cloth of the books, one colour for each writer of a hall.
export const cloth=['#7c2f2b','#28456a','#33603f','#8f6c28','#533766','#2a6069','#8c4a24','#4b4f55','#77365b','#5d6430','#1d5a86','#6b3d22']
// How books were bound: leather with raised bands and a coloured label, then cloth stamped in gold, then plain linen.
export const binding=year=>year<1840?'leather':year<1920?'cloth':'linen'
// The leather of the titles, one for each cloth.
export const labels=['#1f4632','#6b1b17','#33271f','#6b1b17','#1f4632','#33271f','#25365a','#6b1b17','#25365a','#33271f','#6b1b17','#1f4632']
const guest=writer=>writer.hall===10
/** The title in the language of the page, and the title as written if that is another one. */
export const titleOf=(work,writer)=>{
  const [,written,other]=work
  if(!other)return [written,'']
  const title=guest(writer)?t(written,other):t(other,written)
  return [title,title===written?'':written]
}
const year=([value,about])=>yearName(value,!about,language==='de')
export const lived=({born,died})=>born&&died?`${year(born)} – ${year(died)}`:born?t(`born ${year(born)}`,`geboren ${year(born)}`):t(`died ${year(died)}`,`gestorben ${year(died)}`)
const link=(name,href)=>Object.assign(make('a','',name),{href,target:'_blank',rel:'noopener'})

let known,charts
const load=async name=>{
  const response=await fetch(`./writers/${name}.json`,{cache:'no-cache'})
  if(!response.ok)throw Error(name)
  return response.json()
}

/** The portrait of a writer in a frame, or a quill where there is no free picture. */
export function framed(writer,large){
  const box=make('span','wrFrame'+(writer.portrait?'':' blank'))
  if(writer.portrait)box.append(Object.assign(make('img'),{src:`./writers/people/${writer.id}.webp`,alt:'',loading:'lazy',decoding:'async',width:384,height:480}))
  if(writer.portrait&&large)enlargeable(Object.assign(box.firstChild,{alt:of(writer.name)}))
  else if(!writer.portrait)box.append(createElement(Feather),make('i','',of(writer.name)))
  return box
}
export function credit(writer,licences){
  if(!writer.portrait)return make('figcaption','',t('We found no picture of this writer that is free to use.','Wir haben kein Bild gefunden, das frei verwendet werden darf.'))
  const [file,author,licence,kind]=writer.portrait,[name,href]=licences[licence]
  return make('figcaption','',{i:t('Imagined later. ','Später erdacht. ')}[kind]||'',link(author||'Wikimedia Commons','https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replace(/ /g,'_'))),', ',href?link(name,href):t(name,name.replace('Public domain','gemeinfrei')))
}
/** The books of a hall on boards, in the order of their years. open(id, number of the work). */
function shelf(writers,open){
  const books=writers.flatMap((writer,i)=>writer.works.map((work,number)=>({writer,work,number,colour:cloth[i%cloth.length]}))).sort((a,b)=>a.work[0][0]-b.work[0][0])
  const spines=books.map(({writer,work,number,colour},i)=>{
    const [when,written]=work,text=written.length,high=184+(text*7+i*13)%34,lines=Math.ceil(text*6.7/(high-(when[0]<1840?100:82)))
    const el=button('wrBook '+binding(when[0]),()=>open(writer.id,number),make('span','',written),make('small','',String(when[0])))
    el.style.cssText=`--cloth:${colour};--label:${labels[cloth.indexOf(colour)]};--tall:${high}px;--thick:${27+lines*13+(text*5+i)%8}px`
    el.title=`${of(writer.name)}: ${titleOf(work,writer)[0]}, ${year(when)}`
    el.setAttribute('aria-label',el.title)
    return {el,writer,words:plain([...work.slice(1),...writer.name].join(' '))}
  })
  return {el:make('div','wrShelf',spines.map(({el})=>el)),spines}
}
/** Portraits of writers who are joined with this one. */
export const kin=(writer,writers,open)=>writer.kin.length?make('section','',make('h3','',t('Joined with','Verbunden mit')),make('div','wrKins',writer.kin.map(([id,en,de])=>{
  const other=writers.find(w=>w.id===id)
  return button('wrKin',()=>open(id),framed(other),make('span','',make('strong','',of(other.name)),make('small','',t(en,de))))
}))):''
export const events=writer=>writer.events.length?make('section','',make('h3','',t('On the globe','Auf dem Globus')),make('ul','wrEvents',writer.events.map(([when,en,de,exact])=>
  make('li','',Object.assign(make('a','',createElement(Globe),make('span','',t(en,de)),make('small','',yearName(when,exact,language==='de'))),{href:links.history+'?event='+encodeURIComponent(when+' '+en)}))))):''
// Those of Goethe's and Schiller's time also have a page in the museum of the Enlightenment, Schiller a room.
const enlightened=({id})=>shared.includes(id)?make('section','',make('h3','',t('In the museum of the Enlightenment','Im Museum der Aufklärung')),make('ul','wrEvents',make('li','',Object.assign(make('a','',createElement(Sunrise),make('span','',id==='schiller'?t('Schiller’s room: journeys, paper theatre, poems','Schillers Zimmer: Reisen, Papiertheater, Gedichte'):t('Meetings, stories and journeys','Begegnungen, Geschichten und Reisen'))),{href:links.aufklaerung+(id==='schiller'?'?schiller':'?person='+id)})))):''
export const sources=writer=>make('section','wrSources',make('h3','',t('Sources','Quellen')),make('p','',writer.sources.flatMap(([name,href],i)=>[i?' · ':'',link(name,href)])))
function quote(writer){
  if(!writer.quote)return ''
  const [words,translation,where,wo,modern]=writer.quote,home=guest(writer)?'en':'de'
  const second=home==='en'?t(words,translation):t(translation,modern)
  const said=Object.assign(make('blockquote','',words),{lang:home})
  return make('figure','wrQuote',said,second&&second!==words&&make('p','',second),make('figcaption','',t(where,wo)))
}
function page(host,{writers,licences},map,writer,{visit,home}){
  const at=writers.indexOf(writer),room=halls[writer.hall-1]
  const works=writer.works.map(work=>{
    const [title,written]=titleOf(work,writer)
    return {year:year(work[0]),title,note:written,text:t(work[3],work[4])}
  })
  const door=(other,before)=>other&&button(before?'before':'after',()=>visit(other.id),before&&createElement(ArrowLeft),make('span','',make('small','',before?t('Before','Davor'):t('Next','Weiter')),of(other.name)),!before&&createElement(ArrowRight))
  const own=make('div','personPage wrPerson',...personPage({portrait:[framed(writer,true),credit(writer,licences)],dates:`${lived(writer)} · ${of(writer.land)}`,name:of(writer.name),text:[of(writer.short),of(writer.life)],works:[],
    extra:[quote(writer),make('section','',make('h3','',t('Works','Werke')),make('ul','personWorks',works.map(({year,title,note,text})=>make('li','',make('span','year',year),make('div','',make('strong','workTitle',title),note&&make('small','',note),make('p','',text)))))),
      map&&lifeMap(writer.places,map),kin(writer,writers,visit),enlightened(writer),events(writer),sources(writer)].filter(Boolean)}))
  own.style.setProperty('--wall',room.wall)
  const ways=make('nav','wrNext',door(writers[at-1],true),door(writers[at+1]))
  ways.setAttribute('aria-label',t('Next writers','Nächste Schriftsteller'))
  host.replaceChildren(make('div','wrPage',make('div','wrBack',button('',home,createElement(ArrowLeft),of(room.title))),own,ways))
}

export function createWriters(leave){
  const el=make('dialog');el.id='writers'
  const back=button('icon',()=>state.writer?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','wrWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','wrTools',find,count)
  let nav=museumNav('writers')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: writer (whose page is open), words (of the search)
  let state={writer:'',words:''},data,rooms=[],door,opening=0
  function visit(writer,work){leaving();return enter({...state,writer,work})}
  async function home(){
    const own=data.writers.find(w=>w.id===state.writer)
    leaving();await enter({...state,writer:''})
    rooms[own.hall-1]?.el.scrollIntoView()
  }
  async function enter({writer='',words='',work,poem}){
    state={writer,words}
    el.dispatchEvent(new CustomEvent('writerchange',{detail:writer&&'writer='+writer}))
    await draw(poem)
    wall.scrollTop=0
    if(work>=0&&writer===state.writer){
      const book=wall.querySelectorAll('.personWorks li')[work]
      book?.classList.add('found')
      book?.scrollIntoView({block:'center'})
    }
  }
  async function draw(poem){
    const mine=++opening
    heading.textContent=t('Museum of writers','Museum der Schriftsteller')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search a writer or a book','Schriftsteller oder Buch suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!state.writer
    if(state.writer){
      const writer=data.writers.find(w=>w.id===state.writer),ways={visit,home}
      charts||=load('maps').catch(()=>{charts=null})
      const [maps,room]=await Promise.all([charts,writer.id==='fontane'&&import('./fontaneRoom.js').then(m=>Promise.all([m.fontaneRoom,load('fontane')])).catch(()=>null)])
      if(mine!==opening)return
      if(room)wall.replaceChildren(room[0](writer,room[1],data,{...ways,map:maps?.[writer.id],poem}))
      else page(wall,data,maps?.[writer.id],writer,ways)
      return
    }
    const {writers}=data,fontane=writers.find(w=>w.id==='fontane')
    rooms=halls.map((own,i)=>{
      const people=writers.filter(w=>w.hall===i+1),books=shelf(people,visit)
      const tiles=people.map(w=>({words:plain([...w.name,...w.land,...w.works.flatMap(work=>work.slice(1,3))].join(' ')),el:exhibit({thing:framed(w),label:[of(w.name),lived(w),of(w.short)],open:()=>visit(w.id)})}))
      const room=hall({number:i+1,title:of(own.title),dates:own.dates[language==='de'?own.dates.length-1:0],text:of(own.text),wall:own.wall,light:false,hanging:tiles.map(tile=>tile.el)})
      room.append(books.el)
      return {number:i+1,title:of(own.title),wall:own.wall,tiles,books,el:room}
    })
    const works=writers.reduce((sum,w)=>sum+w.works.length,0)
    door=make('section','wrDoor',
      make('div','wrWelcome',make('h2','',t('Museum of writers','Museum der Schriftsteller')),make('p','',t(`${writers.length} writers and ${works} of their books, from the minnesingers to Herta Müller: from Germany, Austria, Switzerland, Prague and wherever people wrote in German. In the last hall wait three guests from England. Tap a portrait or a book.`,`${writers.length} Schriftstellerinnen und Schriftsteller und ${works} ihrer Bücher, von den Minnesängern bis Herta Müller: aus Deutschland, Österreich, der Schweiz, Prag und von überall, wo man deutsch schrieb. Im letzten Saal warten drei Gäste aus England. Tippen Sie auf ein Porträt oder ein Buch.`))),
      button('wrFeature',()=>visit('fontane'),framed(fontane),make('span','',make('small','',t('A room of his own','Ein eigenes Zimmer')),make('strong','',of(fontane.name)),make('q','',t('All is quiet here. And yet, from time to time this very spot comes alive.','Alles still hier. Und doch, von Zeit zu Zeit wird es an eben dieser Stelle lebendig.')),
        make('span','',t('His life, his seventeen novels, three ballads to read and the map of his walks through Brandenburg.','Sein Leben, seine siebzehn Romane, drei Balladen zum Lesen und die Karte seiner Wanderungen durch die Mark.')),make('b','',t('Enter','Eintreten'),createElement(ArrowRight)))))
    wall.replaceChildren(door,...rooms.map(r=>r.el),make('p','wrNotes',t('The choice is ours, and many who belong here are missing. Portraits of the Middle Ages were painted long after the lives of the poets. The bindings are invented, only their style follows the time of the book: leather, then stamped cloth, then linen. Books of one colour in a hall belong to one writer.','Die Auswahl ist unsere, und viele, die hierher gehören, fehlen. Die Bilder des Mittelalters entstanden lange nach dem Leben der Dichter. Die Einbände sind erfunden, nur ihre Art folgt der Zeit des Buches: Leder, dann geprägtes Leinen, dann schlichtes. Bücher einer Farbe gehören in einem Saal zu einer Person.')))
    plan.draw(rooms)
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean),fits=text=>words.every(w=>text.includes(w))
    let n=0
    wall.querySelector('.wrNone')?.remove()
    for(const room of rooms){
      let people=0,books=0
      for(const tile of room.tiles)people+=!(tile.el.hidden=!fits(tile.words))
      for(const spine of room.books.spines)books+=!(spine.el.hidden=!fits(spine.words))
      room.books.el.hidden=!books
      room.el.hidden=!people&&!books
      n+=people
    }
    door.hidden=words.length>0
    if(!n)wall.prepend(make('p','wrNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open||!data)return
    const next=museumNav('writers');nav.replaceWith(next);nav=next
    draw()
  })
  el.addEventListener('close',()=>{opening++;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #writers, with ?writer=ID, for Fontane also &poem=ID, or with ?hall=NUMBER. */
  el.start=async address=>{
    const query=new URLSearchParams(address.split('?')[1]),writer=query.get('writer')
    if(!el.open)el.showModal()
    known||=load('writers').catch(error=>{known=null;throw error})
    data=await known
    if(!el.open)return
    await enter({writer:data.writers.some(w=>w.id===writer)?writer:'',poem:query.get('poem')})
    if(!state.writer)rooms[query.get('hall')-1]?.el.scrollIntoView()
  }
  closeButton({name:'writers',view:el,watch:[wall],open:()=>state.writer&&'writer',close:home})
  return el
}
