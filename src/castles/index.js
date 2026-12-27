// The castles in 3D: id, id in public/castles/map.json, name, country, years that the building stages cover and one sentence.
// The models stand in files of their own. public/start/castle-<id>.webp is a view of the castle, 960 x 600 pixels,
// public/castles/<id>.webp the small castle on the map. scripts/castle-pictures.mjs makes both.
const syria=['Syria','Syrien'],england=['England','England'],wales=['Wales','Wales']
export const castles3d=[
  ['krak','krak',['Krak des Chevaliers','Krak des Chevaliers'],syria,[1170,1290],['The castle of the Hospitallers with two rings of walls, from its first court to the siege of 1271.','Die Burg der Johanniter mit zwei Mauerringen, vom ersten Hof bis zur Belagerung von 1271.'],()=>import('./krak.js')],
  ['bodiam','bodiam',['Bodiam Castle','Bodiam Castle'],england,[1385,1920],['The house of a rich knight in the middle of a wide moat, from the building site to the ruin under ivy.','Das Haus eines reichen Ritters mitten in einem breiten Wassergraben, von der Baustelle bis zur Ruine unter Efeu.'],()=>import('./bodiam.js')],
  ['conwy','conwy',['Conwy Castle','Conwy Castle'],wales,[1283,1830],['Eight towers on a rock above the river: the fortress of Edward I with its walled town.','Acht Türme auf einem Felsen über dem Fluss: die Festung Eduards I. mit ihrer ummauerten Stadt.'],()=>import('./conwy.js')]
].map(([id,plan,name,place,years,about,load])=>({id,plan,name,place,years,about,load:()=>load().then(m=>m.castle),picture:`./start/castle-${id}.webp`,link:'#castles?castle='+id}))
export const castleOf=plan=>castles3d.find(c=>c.plan===plan)
