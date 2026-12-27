// The castles in 3D. Each has a line in the list of its region, in lists/, with: id, id in public/castles/map.json, name, country,
// years in which it was built, or that its building stages cover, one sentence, and its file. The first three stand on the start page.
// The models stand in files of their own. public/start/castle-<id>.webp is a view of the castle, 960 x 600 pixels,
// public/castles/<id>.webp the small castle on the map. scripts/castle-pictures.mjs makes both. docs/castles-3d.md tells how to add one.
import crusaders from './lists/crusaders.js'
import bavaria from './lists/bavaria.js'
import britain from './lists/britain.js'
import germany from './lists/germany.js'
import rhine from './lists/rhine.js'
import france from './lists/france.js'
import south from './lists/south.js'
import east from './lists/east.js'
import north from './lists/north.js'

const first=['krak','neuschwanstein','bodiam','conwy'],place=id=>first.includes(id)?first.indexOf(id):first.length
export const castles3d=[crusaders,bavaria,britain,germany,rhine,france,south,east,north].flat().sort((a,b)=>place(a[0])-place(b[0]))
  .map(([id,plan,name,place,years,about,load])=>({id,plan,name,place,years,about,load:()=>load().then(m=>m.castle),picture:`./start/castle-${id}.webp`,link:'#castles?castle='+id}))
export const castleOf=plan=>castles3d.find(c=>c.plan===plan)
