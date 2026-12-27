import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {language} from './i18n.js'
import {lifeMap} from './lifeMap.js'
import {button,make,of,t} from './biology/parts.js'
import {credit,events,framed,halls,kin,lived,sources} from './writers.js'

// Theodor Fontane's room in the museum of writers: his life, novels, three ballads and the map of his walks. The texts stand in data/fontane.txt.
export const volumes=[[['The County of Ruppin','Die Grafschaft Ruppin'],1862,'#7c2f2b'],[['The Oder Country','Das Oderland'],1863,'#28456a'],[['Havelland','Havelland'],1873,'#2f6b43'],[['The Spree Country','Spreeland'],1882,'#7a5416'],[['Five Castles','Fünf Schlösser'],1889,'#5b3a72']]
// Names for orientation: percent of the map, water or town.
export const names=[[56.9,48.6,'Berlin'],[48,58.4,'Potsdam'],[27.5,56,'Brandenburg'],[96.4,60.4,'Frankfurt'],[7.6,38,'Elbe',1],[23.4,42.5,'Havel',1],[80,58.5,'Spree',1],[90.6,33.5,'Oder',1]]
const chosen=(buttons,at)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)))

/** The novels, their fronts in a row and the chosen one below. */
function novels(list){
  const detail=make('div','fnNovel'),tints=['#7c2f2b','#28456a','#33603f','#8f6c28','#533766','#2a6069','#8c4a24']
  detail.setAttribute('aria-live','polite')
  const fronts=list.map(([when,title,other],i)=>{
    const el=button('fnFront',()=>show(i),make('span','','Fontane'),Object.assign(make('strong','',title),{lang:'de'}),make('small','',String(when)))
    el.style.setProperty('--cloth',tints[i%tints.length])
    return el
  })
  function show(i){
    const [when,title,other,en,de,said]=list[i]
    chosen(fronts,i)
    detail.replaceChildren(make('div','',make('small','',String(when)),make('h4','',language==='de'||!other?title:other),language!=='de'&&other&&make('i','',title),make('p','',t(en,de))),
      said?make('figure','wrQuote',Object.assign(make('blockquote','',said[0]),{lang:'de'}),language!=='de'&&make('p','',said[1]),make('figcaption','',t(said[2],said[3]))):'')
  }
  const effi=list.findIndex(([,title])=>title==='Effi Briest'),row=make('div','fnRow',fronts)
  show(effi)
  // The chosen book can stand far to the right.
  requestAnimationFrame(()=>{row.scrollLeft=fronts[effi].offsetLeft-row.offsetLeft-row.clientWidth/2+56})
  return make('section','fnNovels',make('h3','',t('Seventeen novels, begun at 58','Siebzehn Romane, begonnen mit 58')),row,detail)
}
/** The ballads. The English page shows both languages side by side. */
function poems(list,wanted){
  const sheet=make('article','fnPoem'),tabs=list.map((poem,i)=>button('',()=>show(i),poem.title.replace(/ auf Ribbeck.*/,'')))
  function show(i){
    const {year,title,other,about,verses}=list[i],both=language!=='de'
    chosen(tabs,i)
    sheet.classList.toggle('both',both)
    sheet.replaceChildren(make('div','fnHead',make('h4','',title),make('small','',both&&other!==title?`${other} · ${year}`:String(year)),make('p','',of(about))),
      ...verses.map(verse=>make('div','fnVerse',Object.assign(make('p','',verse.flatMap(([german],i)=>[i?make('br'):'',german])),{lang:'de'}),both&&make('p','',verse.flatMap(([,english],i)=>[i?make('br'):'',english])))))
  }
  show(Math.max(0,list.findIndex(({id})=>id===wanted)))
  const el=make('section','fnPoems',make('h3','',t('Three ballads','Drei Balladen')),make('div','fnTabs',tabs),sheet)
  return el
}
/** Brandenburg with the places of the walks. */
function walks(places){
  const card=make('div','fnPlace'),ground=Object.assign(make('img'),{src:'./writers/brandenburg.webp',alt:t('Map of Brandenburg','Karte der Mark Brandenburg'),width:1200,height:1020,loading:'lazy',decoding:'async'})
  let volume=0,at=0
  card.setAttribute('aria-live','polite')
  const pins=places.map(([x,y,book,name],i)=>{
    const el=button('fnPin',()=>show(i),String(i+1))
    el.style.cssText=`left:${x}%;top:${y}%;--cloth:${volumes[book-1][2]}`
    el.title=el.ariaLabel=name
    return el
  })
  const board=make('div','fnBoard',ground,names.map(([x,y,name,water])=>{const el=make('span',water?'water':'',name);el.style.cssText=`left:${x}%;top:${y}%`;return el}),pins),frame=make('div','fnMap',board)
  const books=[[t('All','Alle')],...volumes].map(([name],i)=>{
    const el=button('',()=>{volume=i;chosen(books,i);pins.forEach((pin,k)=>{pin.hidden=i>0&&places[k][2]!==i});if(i&&places[at][2]!==i)show(places.findIndex(p=>p[2]===i))},i?make('i'):'',i?of(name):name)
    if(i)el.style.setProperty('--cloth',volumes[i-1][2])
    return el
  })
  const step=way=>{do{at=(at+way+places.length)%places.length}while(volume&&places[at][2]!==volume);show(at,true)}
  function show(i,centre){
    at=i
    const [x,,book,name,en,de]=places[i],[title,when,colour]=volumes[book-1]
    chosen(pins,i)
    card.style.setProperty('--cloth',colour)
    card.replaceChildren(make('small','',`${of(title)}, ${when}`),make('h4','',`${i+1}. ${name}`),make('p','',t(en,de)),make('div','',
      Object.assign(button('icon',()=>step(-1),createElement(ArrowLeft)),{ariaLabel:t('Place before','Ort davor')}),Object.assign(button('icon',()=>step(1),createElement(ArrowRight)),{ariaLabel:t('Next place','Nächster Ort')})))
    // On a phone the map is wider than the screen.
    if(centre)frame.scrollTo({left:board.offsetWidth*x/100-frame.clientWidth/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
  }
  chosen(books,0)
  show(0)
  return make('section','fnWalks',make('h3','',t('Walks through Brandenburg','Wanderungen durch die Mark Brandenburg')),make('p','',t(`Five books on villages, castles and churchyards, written over thirty years. ${places.length} of their places, the colour tells the book.`,`Fünf Bücher über Dörfer, Schlösser und Friedhöfe, geschrieben in dreißig Jahren. ${places.length} ihrer Orte, die Farbe nennt das Buch.`)),
    make('div','fnBooks',books),make('div','fnTour',frame,card),make('small','fnNote',t('Pins that would cover each other stand a little apart. Relief and waters of today.','Nadeln, die sich verdecken würden, stehen etwas auseinander. Relief und Gewässer von heute.')))
}
export function fontaneRoom(writer,room,{writers,licences},{visit,home,map,poem}){
  const section=(name,title,...parts)=>make('section',name,make('h3','',title),...parts)
  const jump=(name,target)=>button('',()=>el.querySelector(target).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),name)
  const el=make('div','wrPage fnRoom',make('div','fnHero',
    make('div','wrBack',button('',home,createElement(ArrowLeft),of(halls[writer.hall-1].title))),
    make('div','fnFace',make('figure','',framed(writer),credit(writer,licences)),make('div','',make('p','fnDates',`${lived(writer)} · ${of(writer.land)}`),make('h2','',of(writer.name)),make('p','fnShort',of(writer.short)),make('p','',of(writer.life)),
      make('nav','',jump(t('Life','Leben'),'.fnLife'),jump(t('Novels','Romane'),'.fnNovels'),jump('Effi Briest','.fnTruth'),jump(t('Ballads','Balladen'),'.fnPoems'),jump(t('Walks','Wanderungen'),'.fnWalks'))))),
    section('fnLife',t('A life in stations','Ein Leben in Stationen'),make('ol','',room.life.map(([when,title,titel,en,de])=>make('li','',make('small','',String(when)),make('strong','',t(title,titel)),make('p','',t(en,de)))))),
    novels(room.novels),
    section('fnTruth',t('The real Effi Briest','Die wirkliche Effi Briest'),make('div','',room.truth.map(([title,titel,en,de])=>make('div','',make('h4','',t(title,titel)),make('p','',t(en,de)))))),
    poems(room.poems,poem),walks(room.places),
    make('div','fnMore',map&&lifeMap(writer.places,map),make('div','',kin(writer,writers,visit),events(writer),sources(writer))))
  if(poem)requestAnimationFrame(()=>el.querySelector('.fnPoems').scrollIntoView())
  return el
}
