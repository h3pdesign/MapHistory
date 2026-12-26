import {language} from './i18n.js'
import './personPage.css'

const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
/** The detail page of a person, the same for artists, musicians and inventors. Lay it out in an element of the class personPage.
 *  portrait: nodes, such as the picture and its credit. dates, name and text: strings. text can be several paragraphs.
 *  A tap on the picture calls watch instead, where there is one, and mark is a sign for it on the picture.
 *  facts: [label, ...strings or nodes]. works: {year, title, text, image, open, note, links}, where open shows the work and links are nodes.
 *  extra: further sections. links: nodes at the end. */
export function personPage({portrait,dates,name,text,facts=[],heading=t('Main works','Hauptwerke'),works=[],extra=[],links=[]}){
  const row=({year,title,text,image,open,watch,mark,note,links=[]})=>{
    const act=(name,...parts)=>open?Object.assign(make('button',name,...parts),{type:'button',onclick:open}):make('span',name,...parts)
    const picture=image&&act('workPicture',image)
    // The title leads to the same place, so the picture needs no stop of its own.
    if(picture&&watch){picture.onclick=watch;picture.append(mark)}
    if(picture&&open){picture.tabIndex=-1;picture.setAttribute('aria-hidden','true')}
    return make('li',image?'pictured':'',make('span','year',year),picture,make('div','',act('workTitle',title),make('p','',text),note&&make('small','',note),links.length&&make('div','personLinks',...links)))
  }
  return [make('figure','portrait',...portrait),make('div','personText',
    dates&&make('p','kicker',dates),make('h2','',name),...[text].flat().map(part=>make('p','',part)),
    facts.length&&make('dl','',...facts.flatMap(([label,...value])=>[make('dt','',label),make('dd','',...value)])),
    works.length&&make('section','',make('h3','',heading),make('ul','personWorks',...works.map(row))),
    ...extra,links.length&&make('div','personLinks',...links))]
}
