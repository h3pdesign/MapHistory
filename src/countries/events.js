import {createElement,ChevronDown} from 'lucide'
import {link,yearOf} from './page.js'
import {make,of,t} from '../biology/parts.js'

// All events of a museum's theme in the years of a hall, each with its link to the map. The list loads when it is opened, so that an open hall costs nothing.
// The museum has area, the letter of its theme, or the hall has events, the letters of several; the hall has span: [first year, last year].
export function eventList(areas,[from,to]){
  const list=make('ol','cmEvents'),el=make('details','cmHappened',make('summary','',t('Everything that happened then, on the map','Alles, was damals geschah, auf der Karte'),createElement(ChevronDown)),list)
  el.addEventListener('toggle',async()=>{
    if(!el.open||list.childElementCount)return
    const said=make('li','',t('Loading…','Laden …'));list.append(said)
    try{
      const rows=(await (await import('../records.js')).records()).filter(r=>[...areas].some(area=>r[2].includes(area))&&r[0]>=from&&r[0]<=to).sort((a,b)=>a[0]-b[0])
      list.replaceChildren(...rows.map(r=>make('li','',make('b','',yearOf(r[0]<0?-r[0]+' BCE':String(r[0]))),link('','#history?event='+encodeURIComponent(r[0]+' '+r[9]),of([r[9],r[10]])))))
    }catch(error){console.error(error);said.textContent=t('The events could not be loaded.','Die Ereignisse konnten nicht geladen werden.');el.addEventListener('toggle',()=>said.remove(),{once:true})}
  })
  return el
}
