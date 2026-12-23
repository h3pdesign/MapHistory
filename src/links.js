import {battles} from './battles/index.js'

export const links={start:'#start',history:'#history',expeditions:'#forster',battles:'#battles',maps:'#maps',research:'#research',questions:'#questions'}
/** Section that a link such as #jena-3d or #research?region=aarhus belongs to. */
export function sectionOf(hash){
  const id=hash.slice(1).split('?')[0]
  if(!id)return 'start'
  if(['forster','forster-globe','forster-map'].includes(id))return 'expeditions'
  if(battles.some(b=>id===b.id||id===b.id+'-3d'))return 'battles'
  return Object.hasOwn(links,id)?id:null
}
