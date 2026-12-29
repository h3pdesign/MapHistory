import {screenPoint} from './vectorMap.js'
import {language,onLanguage} from './i18n.js'
import {enlargeable} from './enlarge.js'

// Old maps, excavation plans and views that belong to a plan of plans.js. The pictures lie in public/plans/sheets, FILE.avif and,
// 300 pixels wide, FILE-small.avif. A new one needs only a row here:
//   plan    id of the plan in plans.js
//   file    name of the picture
//   year    what the card says about its age, English and German
//   title   English and German
//   credit  author, book or archive; link: the page it comes from
//   corners longitude and latitude of the top left, top right and bottom left corner. Only with them it can be laid over the plan.
//   off     metres by which known points miss their place, where there are corners
const worm='Ole Worm, Danicorum monumentorum libri sex, 1643 · Internet Archive',wormLink='https://archive.org/details/danicorummonumen00worm'
const danevirke='https://archive.org/details/bub_gb_Qxc7AQAAMAAJ'
const baedekerEgypt={credit:'Karl Baedeker, Egypt and the Sûdân, 1908 · Internet Archive',link:'https://archive.org/details/egyptsudanhandbo00karl'}
const baedekerGreece={credit:'Karl Baedeker, Greece, 1909 · Internet Archive',link:'https://archive.org/details/greecehandbookfo00karl'}
const baedekerItaly={credit:'Karl Baedeker, Southern Italy and Sicily, 1912 · Internet Archive',link:'https://archive.org/details/southernitalysi00karl'}
const ilios={credit:'Heinrich Schliemann, Ilios, 1880 · Internet Archive',link:'https://archive.org/details/gri_33125007049196'}
export const sheets=[
  {plan:'olduppsala',file:'olduppsala-map',year:['undated','ohne Jahr'],title:['Engraved map of the mounds and farms','Gestochene Karte der Hügel und Höfe'],credit:'Upplandsmuseet · Arkivkopia',link:'https://archive.org/details/arkivkopia.se-digmus-um-DIG014414',corners:[[17.623551,59.899199],[17.63127,59.901602],[17.627261,59.896201]],off:40},
  {plan:'jelling',file:'jelling-1643',year:['1643','1643'],title:['Church, mounds and rune stones','Kirche, Hügel und Runensteine'],credit:worm,link:wormLink},
  {plan:'jelling',file:'jelling-stone-1643',year:['1643','1643'],title:['Harald’s rune stone','Runenstein Haralds'],credit:worm,link:wormLink},
  {plan:'hedeby',file:'hedeby-1650',year:['about 1650','um 1650'],title:['The rampart on a map by Johannes Mejer','Der Halbkreiswall auf einer Karte von Johannes Mejer'],credit:'Müller, Neergaard, Danevirke, 1903 · Internet Archive',link:danevirke},
  {plan:'hedeby',file:'hedeby-1722',year:['1722','1722'],title:['The hill fort, by Zacharias Wolff','Die Hochburg, von Zacharias Wolff'],credit:'Müller, Neergaard, Danevirke, 1903 · Internet Archive',link:danevirke},
  {plan:'greatzimbabwe',file:'greatzimbabwe-enclosure-1892',year:['1892','1892'],title:['The Great Enclosure, plan by R. M. W. Swan','Die Große Einfriedung, Plan von R. M. W. Swan'],credit:'J. Theodore Bent, The Ruined Cities of Mashonaland, 1892 · Internet Archive',link:'https://archive.org/details/ruinedcitiesofma00bent',corners:[[30.933737,-20.27279],[30.934603,-20.272462],[30.934085,-20.273599]],off:3},
  {plan:'greatzimbabwe',file:'greatzimbabwe-hill-1892',year:['1892','1892'],title:['The ruins on the hill','Die Ruinen auf dem Berg'],credit:'J. Theodore Bent, The Ruined Cities of Mashonaland, 1892 · Internet Archive',link:'https://archive.org/details/ruinedcitiesofma00bent'},
  {plan:'greatzimbabwe',file:'greatzimbabwe-1892',year:['1892','1892'],title:['Hill and valley','Berg und Tal'],credit:'J. Theodore Bent, The Ruined Cities of Mashonaland, 1892 · Internet Archive',link:'https://archive.org/details/ruinedcitiesofma00bent'},
  {plan:'tiwanaku',file:'tiwanaku-1877',year:['1877','1877'],title:['Plan of part of the ruins, north to the left','Plan eines Teils der Ruinen, Norden links'],credit:'E. George Squier, Peru, 1877 · Internet Archive',link:'https://archive.org/details/peruincidentsoft00squi'},
  {plan:'borobudur',file:'borobudur-1844',year:['1844','1844'],title:['Plan of the temple','Plan des Tempels'],credit:'T. S. Raffles, Antiquarian, Architectural, and Landscape Illustrations of the History of Java, 1844 · Internet Archive',link:'https://archive.org/details/antiquarianjava',corners:[[110.203067,-7.607169],[110.204556,-7.607169],[110.203067,-7.608716]],off:5},
  {plan:'prambanan',file:'sewu-1844',year:['1844','1844'],title:['Plan of the Thousand Temples, Sewu','Plan der Tausend Tempel, Sewu'],credit:'T. S. Raffles, Antiquarian, Architectural, and Landscape Illustrations of the History of Java, 1844 · Internet Archive',link:'https://archive.org/details/antiquarianjava',corners:[[110.492105,-7.743063],[110.493656,-7.743063],[110.492105,-7.744812]],off:8},
  {plan:'prambanan',file:'prambanan-1844',year:['1844','1844'],title:['The large temple at Brambanan, overgrown','Der große Tempel von Brambanan, überwachsen'],credit:'T. S. Raffles, Antiquarian, Architectural, and Landscape Illustrations of the History of Java, 1844 · Internet Archive',link:'https://archive.org/details/antiquarianjava'},
  {plan:'giza',file:'giza-1908',year:['1908','1908'],title:['Pyramids and tombs, after Lepsius. A strip is lost in the fold.','Pyramiden und Gräber, nach Lepsius. Im Falz fehlt ein Streifen.'],...baedekerEgypt,corners:[[31.122748,29.987612],[31.144307,29.987886],[31.123143,29.964209]],off:9},
  {plan:'saqqara',file:'saqqara-1908',year:['1908','1908'],title:['Pyramids and tombs of Saqqara, after Lepsius','Pyramiden und Gräber von Sakkara, nach Lepsius'],...baedekerEgypt},
  {plan:'memphis',file:'memphis-1908',year:['1908','1908'],title:['The ruins of Memphis, after Lepsius','Die Ruinen von Memphis, nach Lepsius'],...baedekerEgypt},
  {plan:'alexandria',file:'alexandria-ptolemaic-1908',year:['1908','1908'],title:['The city from 100 BCE to 100 CE, as it was imagined then','Die Stadt von 100 v. Chr. bis 100 n. Chr., wie man sie sich damals vorstellte'],...baedekerEgypt},
  {plan:'alexandria',file:'alexandria-late-1908',year:['1908','1908'],title:['The city in the 3rd to 5th centuries','Die Stadt im 3. bis 5. Jahrhundert'],...baedekerEgypt},
  {plan:'abydos',file:'abydos-1908',year:['1908','1908'],title:['The temples and tombs, after Mariette','Die Tempel und Gräber, nach Mariette'],...baedekerEgypt},
  {plan:'abydos',file:'abydos-seti-1908',year:['1908','1908'],title:['Temple of Seti I','Tempel Sethos’ I.'],...baedekerEgypt},
  {plan:'thebes',file:'karnak-1908',year:['1908','1908'],title:['The temples of Karnak','Die Tempel von Karnak'],...baedekerEgypt},
  {plan:'thebes',file:'luxor-1908',year:['1908','1908'],title:['Luxor, with houses still close to the temple','Luxor, mit Häusern noch dicht am Tempel'],...baedekerEgypt},
  {plan:'thebes',file:'medinet-habu-1908',year:['1908','1908'],title:['Medinet Habu','Medinet Habu'],...baedekerEgypt},
  {plan:'edfu',file:'edfu-1908',year:['1908','1908'],title:['Temple of Horus','Horustempel'],...baedekerEgypt,corners:[[32.87296,24.978716],[32.874024,24.978701],[32.872933,24.977218]],off:3},
  {plan:'philae',file:'philae-1908',year:['1908','1908'],title:['The island before it was flooded for good','Die Insel, bevor sie für immer überflutet wurde'],...baedekerEgypt},
  {plan:'olympia',file:'olympia-1909',year:['1909','1909'],title:['The German excavation','Die deutsche Ausgrabung'],...baedekerGreece,corners:[[21.626753,37.63964],[21.633139,37.640273],[21.627329,37.635967]],off:7},
  {plan:'pompeii',file:'pompeii-1912',year:['1912','1912'],title:['The streets dug out by then','Die bis dahin freigelegten Straßen'],...baedekerItaly,corners:[[14.48709,40.755041],[14.490892,40.748261],[14.48019,40.752803]],off:33},
  {plan:'akragas',file:'akragas-1912',year:['1912','1912'],title:['Girgenti and its temples','Girgenti und seine Tempel'],...baedekerItaly},
  {plan:'troy',file:'troy-1879',year:['1879','1879'],title:['Schliemann’s excavation on Hissarlik, by Émile Burnouf','Schliemanns Ausgrabung auf Hissarlik, von Émile Burnouf'],...ilios},
  {plan:'troy',file:'troy-ilium-1879',year:['1879','1879'],title:['The Greek and Roman town of Ilium','Die griechische und römische Stadt Ilion'],...ilios}
]
const path=(file,small='')=>`./plans/sheets/${file}${small}.avif`
// The sheet that lies over its plan, and how strongly.
let laid=null,strong=.8
const pictures={}
/** Lays an old map over its plan by the name of its file, or takes it away. For the TV app, which has buttons of its own. */
export function layOver(file,share){laid=sheets.find(s=>s.file===file&&s.corners)||null;strong=share}

/** Draws the chosen old map over the plan of its city. The globe is flat at this scale, so three corners place the picture. */
export function drawSheet(ctx,view,city,alpha,draw){
  if(laid?.plan!==city)return
  const picture=pictures[laid.file]??=Object.assign(new Image(),{onload:draw,src:path(laid.file)})
  if(!picture.naturalWidth)return
  const {naturalWidth:wide,naturalHeight:tall}=picture,[[x,y],[a,b],[c,d]]=laid.corners.map(corner=>screenPoint(corner,view))
  ctx.save()
  ctx.globalAlpha=alpha*strong
  ctx.transform((a-x)/wide,(b-y)/wide,(c-x)/tall,(d-y)/tall,x,y)
  ctx.drawImage(picture,0,0)
  ctx.restore()
}

/** The old maps and pictures of the plan in view, as a small card on the map. Returns the function that says which plan that is. */
export function sheetCard(host,draw){
  const make=(tag,text='',more={})=>Object.assign(document.createElement(tag),{textContent:text,...more})
  let shown=null
  function fill(){
    const german=Number(language==='de'),found=sheets.filter(s=>s.plan===shown)
    host.hidden=!found.length
    if(!found.length)return host.replaceChildren()
    const row=make('div','',{className:'oldSheetRow'})
    for(const sheet of found){
      const {file,title,year,credit,link,corners,off}=sheet,card=make('figure'),words=make('figcaption'),said=`${title[german]}, ${year[german]}`
      const image=enlargeable(make('img','',{alt:`${said} · ${credit}`,src:path(file,'-small'),loading:'lazy'}),path(file))
      words.append(make('span',said),make('a',['Source','Quelle'][german],{href:link,target:'_blank',rel:'noopener',title:credit}))
      card.append(image,words)
      if(corners){
        const lay=make('button',['Lay over the plan','Über den Plan legen'][german],{type:'button',title:[`Known points lie up to about ${off} m off`,`Bekannte Punkte liegen bis etwa ${off} m daneben`][german]})
        const range=make('input','',{type:'range',min:.15,max:1,step:.05})
        range.value=strong
        range.setAttribute('aria-label',['Strength of the old map','Deckkraft der alten Karte'][german])
        const state=()=>{const on=laid===sheet;range.style.setProperty('--pct',(strong-.15)/.85*100+'%');lay.setAttribute('aria-pressed',on);range.hidden=!on}
        lay.onclick=()=>{laid=laid===sheet?null:sheet;state();draw()}
        range.oninput=()=>{strong=Number(range.value);state();draw()}
        state()
        card.append(lay,range)
      }
      row.append(card)
    }
    const narrow=matchMedia('(max-width:760px)').matches,box=make('details','',{open:host.firstElementChild?.open??!narrow})
    box.append(make('summary',['Old maps and pictures','Alte Karten und Bilder'][german]),row)
    host.replaceChildren(box)
  }
  onLanguage(fill)
  return id=>{if(id!==shown){shown=id;fill()}}
}
