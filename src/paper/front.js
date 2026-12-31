import {language} from '../i18n.js'
import {links} from '../links.js'
import {locate} from '../files.js'
import {make,of,t} from '../biology/parts.js'
import {compose,dayAt,paperName} from './edition.js'
import {once,reports} from './data.js'
import {mapOf} from './map.js'
import './fonts.css'
import './paper.css'
import './front.css'

const yearText=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):y<1000?t(' CE',' n. Chr.'):'')

/** Loads the upper part of today's front page for the start page. Returns a function that prints it into an element, again after a change of language. */
export async function loadFront(now){
  const day=dayAt(now.getFullYear(),now.getMonth()+1,now.getDate()),[pictures,list]=await Promise.all([once('pictures'),reports(day)])
  const edition=compose([list],pictures),{lead,side,notices,all,most}=edition,found=pictures[lead.key]
  const rings=!found&&await once('land')
  return place=>{
    const sheet=Object.assign(make('a','npSheet npFold'),{href:links.newspaper}),shown=make('span','npShown'),years=r=>make('small','',yearText(r.year))
    sheet.dataset.age=most.id
    if(found)shown.append(Object.assign(new Image(found[1],found[2]),{src:locate('./'+found[0]),alt:t(found[3],found[4]),decoding:'async'}))
    else{
      // Too small for numbers: a blank label gives a plain mark.
      const points=[lead,...side].filter(r=>Number.isFinite(r.lon))
      if(points.length)shown.innerHTML=mapOf(rings,points.map(r=>({lon:r.lon,lat:r.lat,label:' '})))
    }
    if(found?.[8])shown.classList.add('npFree')
    const more=[...side,...notices].slice(0,3)
    sheet.append(
      make('span','npHead',make('span','',day.toLocaleDateString(language==='de'?'de':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})),make('b','',t(...paperName)),
        make('span','',all.length===1?t('1 report','1 Meldung'):t(`${all.length} reports`,`${all.length} Meldungen`))),
      ...[shown.firstChild&&shown,make('span','npTop',years(lead),make('strong','',of(lead.title)),make('span','npBrief',of(lead.text))),
        more.length>0&&make('span','npRail',more.map(r=>make('span','',years(r),make('strong','',of(r.title)))))].filter(Boolean))
    place.replaceChildren(sheet)
  }
}
