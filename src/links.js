import {battles} from './battles/index.js'

<<<<<<< HEAD
export const links={start:'#start',story:'#story',history:'#history',expeditions:'#forster',leaders:'#leaders',battles:'#battles',maps:'#maps',research:'#research',questions:'#questions',genealogy:'#genealogy',art:'#art',napoleon:'#napoleon',slavetrade:'#slavetrade',sites:'#sites',music:'#music',weimar:'#history?area=ŵ',aviation:'#history?area=ă',historians:'#history?area=ģ',enlightenment:'#history?area=ą',inventions:'#history?inventions',ships:'#ships',models:'#models',orders:'#history?area=ú',moon:'#moon',zeppelins:'#zeppelins',liners:'#history?area=ł',trade:'#history?area=ť',raids:'#history?area=ĉ',worldwars:'#worldwars',navies:'#navies',armies:'#armies',civilisations:'#civilisations',science:'#science',castles:'#castles',cities:'#cities',compare:'#compare',rulers:'#rulers',biology:'#biology',chemistry:'#chemistry',battlefields:'#battlefields',writers:'#writers',aufklaerung:'#aufklaerung',fleets:'#fleets',germany:'#germany',denmark:'#denmark',antiquity:'#antiquity',request:'#request',report:'#report'}
=======
export const links={start:'#start',story:'#story',history:'#history',expeditions:'#forster',leaders:'#leaders',battles:'#battles',maps:'#maps',research:'#research',questions:'#questions',heritage:'#heritage',genealogy:'#genealogy',art:'#art',napoleon:'#napoleon',slavetrade:'#slavetrade',sites:'#sites',music:'#music',weimar:'#history?area=ŵ',aviation:'#history?area=ă',historians:'#history?area=ģ',enlightenment:'#history?area=ą',inventions:'#history?inventions',ships:'#ships',models:'#models',orders:'#history?area=ú',moon:'#moon',zeppelins:'#zeppelins',liners:'#history?area=ł',trade:'#history?area=ť',raids:'#history?area=ĉ',worldwars:'#worldwars',navies:'#navies',armies:'#armies',civilisations:'#civilisations',science:'#science',castles:'#castles',cities:'#cities',compare:'#compare',rulers:'#rulers',biology:'#biology',chemistry:'#chemistry',battlefields:'#battlefields',writers:'#writers',aufklaerung:'#aufklaerung',fleets:'#fleets',germany:'#germany',denmark:'#denmark',antiquity:'#antiquity',egypt:'#egypt',request:'#request'}
>>>>>>> origin/main
/** Opens a link of the app, also one that is in the address already. src/main.js follows it. */
export function openLink(hash){
  dispatchEvent(new CustomEvent('openlink',{detail:hash}))
}
// Cities of src/plans.js that a link such as #rome-3d opens in 3D, with ?year=-44 in that year and &at=12.47,41.89 near that place.
const reliefs=['rome','athens','paris','dresden','berlin','lisbon','kassel','munich','flensburg','frankfurt','vienna','prague','weimar','jena']
/** Dresden's own link belongs to its battle of 1813. */
export const cityLink=id=>'#'+id+(battles.some(b=>b.id===id)?'-city-3d':'-3d')
export const cityOf=hash=>reliefs.find(id=>hash.split('?')[0]===cityLink(id))
/** Section that a link such as #jena-3d or #research?region=aarhus belongs to. */
export function sectionOf(hash){
  const id=hash.slice(1).split('?')[0]
  if(!id)return 'start'
  if(['forster','forster-globe','forster-map'].includes(id))return 'expeditions'
  if(battles.some(b=>id===b.id||id===b.id+'-3d'))return 'battles'
  if(cityOf(hash)||id==='fleets')return 'history'
  // Some links only open a theme of History.
  return Object.hasOwn(links,id)?links[id].startsWith('#history')?'history':id:null
}
