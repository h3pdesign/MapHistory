import {read} from './vectorMap.js'
import {language} from './i18n.js'
import {castleOf,castles3d} from './castles/index.js'
import {cities,planOf} from './plans.js'

// Close to a castle its ground plan takes the place of the small model on the map. A picture at the edge then leads to the castle in 3D.
let spots
// Monasteries and most churches have no line in castles/map, they stand where their plan lies.
const planned=()=>castles3d.filter(c=>c.list==='monasteries'||c.list==='churches').flatMap(three=>{const [lon,lat]=cities.find(c=>c.id===three.plan)?.view||[];return lon===undefined?[]:[{lon,lat,names:three.name,plan:three.plan,three}]})
const load=()=>spots??=read('castles/map').then(rows=>rows.flatMap(([,dates,lon,lat,en,de,,,,plan,id=plan])=>{const three=castleOf(id);return three?[{lon,lat,names:[en,de],plan,three,from:dates[0][1]}]:[]}).concat(planned())).catch(error=>{spots=null;throw error})

/** Where a castle in 3D stands on the map, the year from which the map shows it, and its ground plan, if it has one. */
export async function castleOnMap(id){
  const found=(await load()).find(c=>c.three.id===id)
  if(!found)return
  const {lon,lat,names,plan,from}=found,points=[lon,lat]
  return {points,from,plan:planOf({points,plan},names)}
}
/** Shows in the link the castle nearest to the middle of the view, if one is in sight. */
export async function castleNear(link,view){
  const {projection,lon,lat,w,h}=view,all=await load()
  // The map may have moved on while the castles arrived.
  if(link.view!==view)return
  let found=null,least=Infinity
  for(const c of all){
    if(Math.abs(c.lat-lat)>.2||Math.abs(c.lon-lon)>.4)continue
    const [x,y]=projection([c.lon,c.lat])||[-1],far=Math.hypot(x-w/2,y-h/2)
    if(x>0&&y>0&&x<w&&y<h&&far<least){least=far;found=c}
  }
  link.hidden=!found
  if(!found)return
  const name=found.names[Number(language==='de')],text=language==='de'?'In 3D ansehen':'See it in 3D'
  if(link.dataset.shown===name+text)return
  link.dataset.shown=name+text
  link.href=found.three.link
  link.replaceChildren(Object.assign(new Image(),{src:found.three.picture,alt:''}),Object.assign(document.createElement('span'),{textContent:name}),Object.assign(document.createElement('strong'),{textContent:text}))
}
