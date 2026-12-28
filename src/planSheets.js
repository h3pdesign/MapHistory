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
  {plan:'prambanan',file:'prambanan-1844',year:['1844','1844'],title:['The large temple at Brambanan, overgrown','Der große Tempel von Brambanan, überwachsen'],credit:'T. S. Raffles, Antiquarian, Architectural, and Landscape Illustrations of the History of Java, 1844 · Internet Archive',link:'https://archive.org/details/antiquarianjava'}
]
const path=(file,small='')=>`./plans/sheets/${file}${small}.avif`
// The sheet that lies over its plan, and how strongly.
let laid=null,strong=.8
const pictures={}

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
