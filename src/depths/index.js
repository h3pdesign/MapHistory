// The paintings of the section Art that one can step into, by their id in public/art/art.json. The lessons load on demand.
export const depths={
  'leonardo-the-last-supper':()=>import('./supper.js').then(m=>m.supper),
  'holbein-the-ambassadors':()=>import('./ambassadors.js').then(m=>m.ambassadors),
  'bruegel-the-hunters-in-the-snow':()=>import('./hunters.js').then(m=>m.hunters),
  'latour-joseph-the-carpenter':()=>import('./joseph.js').then(m=>m.joseph),
  'vermeer-the-milkmaid':()=>import('./milkmaid.js').then(m=>m.milkmaid),
  'friedrich-wanderer-above-the-sea-of-fog':()=>import('./wanderer.js').then(m=>m.wanderer)
}
