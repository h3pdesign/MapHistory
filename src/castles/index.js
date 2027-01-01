// The castles in 3D. Each has a line in the list of its region, in lists/, with: id, id in public/castles/map.json or, for a list in planned, in src/plans.js or src/cathedralPlans.js, name, country,
// years in which it was built, or that its building stages cover, one sentence, and its file. The first three stand on the start page.
// The models stand in files of their own. public/start/castle-<id>.webp is a view of the castle, 960 x 600 pixels,
// public/castles/<id>.webp the small castle on the map, public/castles/tables/<id>.webp the castle on its table in the museum.
// scripts/castle-pictures.mjs makes all three. docs/castles-3d.md tells how to add one.
import crusaders from './lists/crusaders.js'
import bavaria from './lists/bavaria.js'
import britain from './lists/britain.js'
import germany from './lists/germany.js'
import rhine from './lists/rhine.js'
import france from './lists/france.js'
import south from './lists/south.js'
import east from './lists/east.js'
import north from './lists/north.js'
import caribbean from './lists/caribbean.js'
import monasteries from './lists/monasteries.js'
import egypt from './lists/egypt.js'
import maya from './lists/maya.js'
import vikings from './lists/vikings.js'
import inca from './lists/inca.js'
import churches from './lists/churches.js'
import towers from './lists/towers.js'
import wonders from './lists/wonders.js'
import forts from './lists/forts.js'

/** Lists whose plans may stand in src/plans.js, for they are no castles: the map that shows them, and words for their buttons. */
export const planned={monasteries:{map:'ú',show:['Show the monastery in 3D','Kloster in 3D zeigen'],whole:['Whole monastery','Ganzes Kloster']},churches:{map:'ï',show:['Show the church in 3D','Kirche in 3D zeigen'],whole:['Whole church','Ganze Kirche']},maya:{map:'Y',show:['Show it in 3D','In 3D zeigen'],whole:['Whole place','Ganzer Ort']},vikings:{map:'V',show:['Show it in 3D','In 3D zeigen'],whole:['Whole place','Ganzer Ort']},egypt:{map:'E',show:['Show it in 3D','In 3D zeigen'],whole:['Whole place','Ganzer Ort']},forts:{map:'6',show:['Show the redoubts in 3D','Schanzen in 3D zeigen'],whole:['Whole position','Ganze Stellung']},inca:{map:'I',show:['Show the place in 3D','Ort in 3D zeigen'],whole:['Whole place','Ganzer Ort']}}
const first=['krak','neuschwanstein','bodiam','conwy'],place=id=>first.includes(id)?first.indexOf(id):first.length
export const castles3d=Object.entries({crusaders,bavaria,britain,germany,rhine,france,south,east,north,caribbean,monasteries,churches,towers,wonders,maya,vikings,egypt,forts,inca}).flatMap(([list,all])=>all.map(c=>[...c,list])).sort((a,b)=>place(a[0])-place(b[0]))
  .map(([id,plan,name,place,years,about,load,list])=>({id,plan,name,place,list,years:[years[0],years.at(-1)],about,load:()=>load().then(m=>m.castle),picture:`./start/castle-${id}.webp`,table:`./castles/tables/${id}.webp`,link:'#castles?castle='+id}))
/** What a building is called in the search and on the start page. */
const kinds={monasteries:['Monastery in 3D','Kloster in 3D'],churches:['Church in 3D','Kirche in 3D'],towers:['Landmark in 3D','Bauwerk in 3D'],wonders:['Wonder of the World in 3D','Weltwunder in 3D'],maya:['Maya site in 3D','Maya-Stätte in 3D'],vikings:['Viking site in 3D','Wikingerort in 3D'],egypt:['Egyptian site in 3D','Ägyptische Stätte in 3D'],forts:['Fortress in 3D','Festung in 3D'],inca:['Inca site in 3D','Inkastätte in 3D']}
export const kindOfCastle=c=>kinds[c.list]||['Castle in 3D','Burg in 3D']
export const castleOf=plan=>castles3d.find(c=>c.plan===plan)
