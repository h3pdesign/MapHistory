import {storeControls} from './appSettings.js'
// The menu "More" of the header: the sections of the site in four groups. What stands in the header at every width (History, Expeditions, Battles, Models) is left out. src/sections.js loads it at the first tap.
import {Footprints,Piano,Award,Unlink,Soup,Search,Anchor,BookOpen,Atom,Building2,Castle,Church,Cog,Columns3,Container,Crown,Feather,Flag,FlaskConical,Flower2,Globe,GraduationCap,Landmark,Lightbulb,LocateFixed,Map as MapIcon,MessageSquarePlus,Microscope,Moon,MoonStar,Mountain,Music,Network,Newspaper,Palette,PawPrint,Pickaxe,Plane,Pyramid,CircleQuestionMark,Rocket,Route,Ruler,Sailboat,Scale,Scroll,Shield,Ship,Coins,Signpost,Stethoscope,Sun,Sunrise,Swords,Wheat,Amphora,createElement} from 'lucide'
import {PenTool} from 'lucide'
createElement,Zap} from 'lucide'
import {MessageSquareWarning} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {lookDots} from './looks.js'
import {links,openLink} from './links.js'
import {museums} from './museums.js'
import {app,touchApp} from './app.js'

const t=(en,de)=>language==='de'?de:en
// Each entry: icon, link and its names. A new section of the site gets a line here and one in pages of src/searchIndex.js.
export const groups=[
  [['Museums','Museen'],[
    [Landmark,links.start+'?museums',['All museums','Alle Museen']],...museums.map(({id,to,short})=>[{art:Palette,science:Microscope,cultures:Scroll,inventions:Lightbulb,ships:Ship,rulers:Crown,biology:PawPrint,napoleon:Award,slavetrade:Unlink,everyday:Soup,instruments:Piano,spaceflight:Rocket,chemistry:Atom,battlefields:Swords,writers:BookOpen,enlightenment:Sunrise,castles:Castle,cities:Building2,sites:Pyramid,antiquity:Columns3,egypt:Sun,writing:PenTool,money:Coins,myths:Zap,medicine:Stethoscope,americas:Wheat,islam:MoonStar,chinajapan:Amphora,denmark:Sailboat,worldwars:Flower2,germany:Flag,maps:MapIcon}[id]||Landmark,to,short]),[FlaskConical,links.science+'?bench=light',['Open lab','Offenes Labor']],...app?[]:[[MessageSquarePlus,links.request,['Request an exhibit','Exponat wünschen']]]]],
  [['Maps and journeys','Karten und Reisen'],[
    [LocateFixed,links.near,['History near you','In Ihrer Nähe']],[Route,links.routes,['Travel routes','Reiserouten']],[Ship,links.fleets,['Fleets in motion','Flotten in Bewegung']],[Container,links.trade,['World trade','Welthandel']],[Mountain,links.maps,['Regional maps in 3D','Regionale Karten in 3D']],[Pickaxe,links.research,['Research','Forschung']],
    [Moon,links.moon,['Fly to the Moon','Zum Mond fliegen']],[Globe,links.zeppelins,['Zeppelin flyovers','Zeppelinflüge']],[Anchor,links.aboard,['Aboard the Bismarck','An Bord der Bismarck']],
    [Signpost,links.start+'?stories',['Guided stories','Geführte Geschichten']],[GraduationCap,links.lessons,['Lessons for schools','Unterricht für Schulen']],[Newspaper,links.newspaper,['Museum newspaper','Museumszeitung']],[CircleQuestionMark,links.quiz,['Quiz of the day','Quiz des Tages']]]],
  [['Models in 3D','Modelle in 3D'],[
    [Footprints,links.walks,['Walking tours','Rundgänge']],
    [Building2,'#rome-3d',['Ancient Rome','Das antike Rom']],[Columns3,'#athens-3d',['Ancient Athens','Das antike Athen']],[Church,'#paris-3d',['Paris, 1610 to today','Paris, 1610 bis heute']],[Landmark,'#dresden-city-3d',['Dresden before 1945','Dresden vor 1945']],[Crown,'#berlin-3d',['Berlin, 1690 to 1940','Berlin, 1690 bis 1940']],[Anchor,'#lisbon-3d',['Lisbon, 1520 to 1910','Lissabon, 1520 bis 1910']],[Castle,'#kassel-3d',['Kassel before 1943','Kassel vor 1943']],[Church,'#munich-3d',['Munich, 1700 to 1942','München, 1700 bis 1942']],[Ship,'#flensburg-3d',['Flensburg, 1600 to 1939','Flensburg, 1600 bis 1939']],[Landmark,'#frankfurt-3d',['Frankfurt before 1944','Frankfurt vor 1944']],[Music,'#vienna-3d',['Vienna, 1700 to 1938','Wien, 1700 bis 1938']],[Church,'#prague-3d',['Prague, 1760 to today','Prag, 1760 bis heute']],[Feather,'#weimar-3d',['Weimar, 1775 to today','Weimar, 1775 bis heute']],[Microscope,'#jena-city-3d',['Jena, 1775 to today','Jena, 1775 bis heute']],
    [Cog,links.history+'?specials=running',['Machines at work','Maschinen in Bewegung']],[Ruler,links.compare,['Compare sizes','Größen vergleichen']]]],
  [['Peoples and powers','Völker und Mächte'],[
    [Anchor,links.navies,['Navies compared','Flotten im Vergleich']],[Shield,links.armies,['Armies compared','Armeen im Vergleich']],
    [Network,links.genealogy,['Rulers and family trees','Herrscher und Stammbäume']],[Plane,links.aviation,['Early aviation','Frühe Luftfahrt']],
    [Scale,links.civilisations,['Civilisations compared','Kulturen im Vergleich']],[Music,links.music,['Music','Musik']]]]
]

/** Builds the menu into the bar of a view. open(button,current) shows it below, or on phones above, the button. */
export function siteMenu(bar){
  const box=document.createElement('div')
  box.className='siteMenu'
  box.popover='auto'
  const dots=lookDots(),controls=(!app||touchApp)&&storeControls(box)
  onLanguage(()=>{
    box.setAttribute('role','group')
    box.setAttribute('aria-label',t('All sections','Alle Bereiche'))
    box.innerHTML=`<a class="seek" href="${links.start}?search">${createElement(Search).outerHTML}${t('Search everything','Alles durchsuchen')}</a>`+(app?'':`<a class="flaw" href="${links.report}">${createElement(MessageSquareWarning).outerHTML}${t('Report an error on this page','Fehler auf dieser Seite melden')}</a>`)+groups.map(([name,rows])=>`<div><h2>${t(...name)}</h2><ul>${rows.map(([icon,to,names])=>`<li><a href="${to}">${createElement(icon).outerHTML}${t(...names)}</a></li>`).join('')}</ul></div>`).join('')
    const library=document.createElement('button')
    library.textContent=t('My collections','Meine Sammlungen')
    library.onclick=()=>{box.hidePopover();import('./library.js').then(m=>m.openLibrary())}
    const pass=document.createElement('button')
    pass.textContent=t('My passport','Mein Pass')
    pass.onclick=()=>{box.hidePopover();openLink(links.passport)}
    const first=document.createElement('button')
    first.textContent=t('Guide for your first visit','Wegweiser für den ersten Besuch')
    first.onclick=()=>{box.hidePopover();openLink(links.guide)}
    const sheet=document.createElement('button')
    sheet.textContent=t('Worksheet from this page','Arbeitsblatt aus dieser Seite')
    sheet.onclick=()=>{box.hidePopover();import('./lessons/read.js').then(m=>m.takePage())}
    // The apps cannot print.
    box.querySelector('.seek').after(first,library,pass,...app?[]:[sheet],dots)
    if(controls)box.prepend(controls)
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
    if(controls)box.scrollTop=0
    const {left,right}=button.getBoundingClientRect(),room=innerWidth-box.offsetWidth-12
    box.style.left=Math.max(12,Math.min(room,(left+right-box.offsetWidth)/2))+'px'
  }}
}
