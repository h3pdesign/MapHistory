// The menu "More" of the header: every section of the site in four groups. src/sections.js loads it at the first tap.
import {Search,Anchor,Boxes,BookOpen,Building2,CalendarDays,Car,Castle,Cog,Columns3,Compass,Container,Crown,FlaskConical,Globe,History,Landmark,Lightbulb,Microscope,Moon,Mountain,Music,Network,Palette,Plane,Ruler,Scale,Shield,Ship,Signpost,Swords,TrainFront,Church,createElement} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {links} from './links.js'

const t=(en,de)=>language==='de'?de:en
// Each entry: icon, link and its names. A new section of the site gets a line here and one in pages of src/searchIndex.js.
export const groups=[
  [['Maps and journeys','Karten und Reisen'],[
    [History,links.history,['History of the World','Weltgeschichte']],[Compass,links.expeditions,['Expeditions','Expeditionen']],[Swords,links.battles,['Battles','Schlachten']],[Container,links.trade,['World trade','Welthandel']],
    [Mountain,links.maps,['Regional maps in 3D','Regionale Karten in 3D']],[Microscope,links.research,['Research','Forschung']],
    [Moon,links.moon,['Fly to the Moon','Zum Mond fliegen']],[Globe,links.zeppelins,['Zeppelin flyovers','Zeppelinflüge']],
    [Signpost,links.start+'?stories',['Guided stories','Geführte Geschichten']],[CalendarDays,links.start+'?today',['On this day','An diesem Tag']]]],
  [['Models in 3D','Modelle in 3D'],[
    [Boxes,links.models,['All models','Alle Modelle']],[Ship,links.ships,['Ships, vehicles and armies','Schiffe, Fahrzeuge und Armeen']],[Ruler,links.compare,['Compare sizes','Größen vergleichen']],[TrainFront,links.ships+'?part=trains',['Trains','Züge']],[Car,links.ships+'?part=cars',['Cars','Autos']],[Castle,links.castles,['Castles','Burgen']],
    [Building2,'#rome-3d',['Ancient Rome','Das antike Rom']],[Columns3,'#athens-3d',['Ancient Athens','Das antike Athen']],[Church,'#paris-3d',['Paris before 1789','Paris vor 1789']],
    [Cog,links.history+'?specials=running',['Machines at work','Maschinen in Bewegung']]]],
  [['Wars and powers','Kriege und Mächte'],[
    [Swords,links.worldwars,['The World Wars','Die Weltkriege']],[Anchor,links.navies,['Navies compared','Flotten im Vergleich']],[Shield,links.armies,['Armies compared','Armeen im Vergleich']],
    [Network,links.genealogy,['Rulers and family trees','Herrscher und Stammbäume']],[Crown,links.history+'?area=R&lineage=cards',['Emperors of Rome','Kaiser Roms']],[Plane,links.aviation,['Early aviation','Frühe Luftfahrt']]]],
  [['Museums and knowledge','Museen und Wissen'],[
    [Landmark,links.start+'?museums',['All museums','Alle Museen']],[Palette,links.art,['Art','Kunst']],[FlaskConical,links.science,['Science and discoveries','Wissenschaft und Entdeckungen']],[Lightbulb,links.inventions,['Inventions and inventors','Erfindungen und Erfinder']],
    [Scale,links.civilisations,['Civilisations compared','Kulturen im Vergleich']],[Music,links.music,['Music','Musik']],[BookOpen,links.historians+'&historians=cards',['Ancient historians','Antike Historiker']]]]
]

/** Builds the menu into the bar of a view. open(button,current) shows it below, or on phones above, the button. */
export function siteMenu(bar){
  const box=document.createElement('div')
  box.className='siteMenu'
  box.popover='auto'
  onLanguage(()=>{
    box.setAttribute('role','group')
    box.setAttribute('aria-label',t('All sections','Alle Bereiche'))
    box.innerHTML=`<a class="seek" href="${links.start}?search">${createElement(Search).outerHTML}${t('Search everything','Alles durchsuchen')}</a>`+groups.map(([name,rows])=>`<div><h2>${t(...name)}</h2><ul>${rows.map(([icon,to,names])=>`<li><a href="${to}">${createElement(icon).outerHTML}${t(...names)}</a></li>`).join('')}</ul></div>`).join('')
  })
  box.addEventListener('click',e=>{if(e.target.closest('a'))box.hidePopover()})
  // The arrow keys walk through the links.
  box.addEventListener('keydown',e=>{
    const step={ArrowDown:1,ArrowUp:-1}[e.key],all=[...box.querySelectorAll('a')]
    if(!step)return
    e.preventDefault()
    all.at((all.indexOf(document.activeElement)+step)%all.length).focus()
  })
  bar.append(box)
  return {box,open(button,current){
    const here=links[current]
    for(const a of box.querySelectorAll('a')){
      if(a.getAttribute('href')===here)a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
    box.showPopover()
    const {left,right}=button.getBoundingClientRect(),room=innerWidth-box.offsetWidth-12
    box.style.left=Math.max(12,Math.min(room,(left+right-box.offsetWidth)/2))+'px'
  }}
}
