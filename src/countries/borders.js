import {createElement,ArrowRight} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {link} from './page.js'

// The borders of a country through the ages: one map for each hall, to leaf through with the slider. scripts/country-maps.mjs draws them.
export const mapFile=(country,year)=>`./countries/${country.id}/maps/${year}.webp`
/** A hall may show another theme of the map than its museum. */
export const mapLink=(country,{map,area=country.area})=>`#history?area=${area}&years=${map}-${map}`
export const mapSize=[1200,900]
export const yearText=year=>year<0?t(`${-year} BCE`,`${-year} v. Chr.`):String(year)
export function mapPicture(country,year,name){
  const el=make('span','cmFrame cmMap',Object.assign(new Image(...mapSize),{src:mapFile(country,year),alt:name,loading:'lazy',decoding:'async'}))
  el.style.setProperty('--ratio',(mapSize[0]/mapSize[1]).toFixed(3))
  return el
}
/** toHall(id) leads to a hall. state.at keeps the map that is open while the language changes. */
export function borders(country,state,toHall){
  const halls=country.halls.filter(h=>h.map!==undefined),slider=Object.assign(make('input'),{type:'range',min:0,max:halls.length-1,step:1})
  const picture=Object.assign(new Image(...mapSize),{alt:'',decoding:'async'}),year=make('strong'),title=make('span'),hall=button('cmLink',()=>toHall(halls[state.at].id)),large=link('cmLink','',t('Open the large map','Große Karte öffnen'),createElement(ArrowRight))
  const ticks=make('div','cmTicks',halls.map((h,i)=>Object.assign(button('',()=>show(i),yearText(h.map)),{title:of(h.title)})))
  function show(at){
    state.at=at
    const own=halls[at]
    slider.value=at
    slider.style.setProperty('--pct',at/(halls.length-1)*100+'%')
    slider.setAttribute('aria-valuetext',yearText(own.map)+', '+of(own.title))
    picture.src=mapFile(country,own.map)
    picture.alt=t('Borders in the year ','Grenzen im Jahr ')+yearText(own.map)
    year.textContent=yearText(own.map);title.textContent=of(own.title)
    hall.textContent=t(`Hall ${own.number}`,`Saal ${own.number}`)
    large.href=mapLink(country,own)
    ;[...ticks.children].forEach((tick,i)=>tick.setAttribute('aria-pressed',String(i===at)))
    // The next maps wait already when the slider moves on.
    for(const next of [halls[at+1],halls[at-1]])if(next)new Image().src=mapFile(country,next.map)
  }
  slider.setAttribute('aria-label',t('Year of the map','Jahr der Karte'))
  slider.oninput=()=>show(+slider.value)
  show(Math.min(state.at,halls.length-1))
  return make('section','cmBorders',make('div','cmSheet',picture),make('div','cmYears',make('h3','',t('The borders through the ages','Die Grenzen im Wandel')),make('p','cmYear',year,title),slider,ticks,make('div','cmLinks',hall,large)))
}
