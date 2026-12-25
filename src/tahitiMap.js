import {shape} from './vectorMap.js'
import {islandMap,islets} from './islandMap.js'

// Tahiti and the Society Islands from their settlement to today: marae, landing places of the European ships, the kingdom
// of the Pōmare, the war against France, painters, and beneath them the reefs. scripts/pacific.py builds the data.
// Colour, names and drawing of each group. Each drawing lies within 5 units around the middle.
export const groups={
  M:['#a8431f','Marae','Marae','M-5 4.4V2.6H5V4.4ZM-4 1.8V-3H-2V1.8ZM-1 1.8V-4.8H1V1.8ZM2 1.8V-3H4V1.8Z'],
  V:['#66762a','Early finds and settlements','Frühe Funde und Siedlungen','M-5 .4L0-4.8 5 .4H3.4V4.4H1V1.6H-1V4.4H-3.4V.4Z'],
  L:['#1f8080','European ships','Europäische Schiffe','M-.6-4.8H.6V.8H4.8L3.2 4.4H-3.2L-4.8.8H-.6ZM1.2-4L4.2 0H1.2Z'],
  K:['#8f6a00','Kingdom, missions and churches','Königreich, Missionen und Kirchen','M-1-4.8H1V-2.4H3.4V-.4H1V4.8H-1V-.4H-3.4V-2.4H-1Z'],
  W:['#b3202c','Wars against France','Kriege gegen Frankreich','M-4.6-3.4L-3.4-4.6 0-1.2 3.4-4.6 4.6-3.4 1.2 0 4.6 3.4 3.4 4.6 0 1.2-3.4 4.6-4.6 3.4-1.2 0Z'],
  C:['#2e7a49','Plantations and colony','Plantagen und Kolonie','M-.7 4.8V-.2Q-4.2-.4-4.8-3.8-1.4-4 0-1.4 1.4-4 4.8-3.8 4.2-.4.7-.2V4.8Z'],
  A:['#a0457c','Painters and writers','Maler und Dichter','M0-4.6C3.4-4.6 5-2.2 5 .2 5 2.6 3 2.4 1.8 2.2.6 2 .4 4.6-1 4.6-3.4 4.6-5 2.4-5-.2-5-2.6-3-4.6 0-4.6ZM-2.6-1.8A1 1 0 1 0-2.6.2 1 1 0 1 0-2.6-1.8ZM1.4-3A1 1 0 1 0 1.4-1 1 1 0 1 0 1.4-3Z'],
  X:['#333b44','World wars and bomb tests','Weltkriege und Bombentests','M-.8-4.8H.8V-1.6L4.8.8V2.4L.8 1.2V3.2L2 4.2V5H-2V4.2L-.8 3.2V1.2L-4.8 2.4V.8L-.8-1.6Z'],
  N:['#6a4a8c','Museums and today','Museen und heute','M-4.6 4.6V-1.4H-1.6V-4.6H2V.6H4.6V4.6ZM-.6-3.2V-2.2H1V-3.2ZM-.6-1.2V-.2H1V-1.2Z'],
  c:['#2f9c8c','Coral reefs','Korallenriffe','M-.8 4.8V1.6L-3.8-1V-4H-2.4V-1.6L-.8-.2V-4.8H.8V.6L2.6-.8V-3.4H4V-.2L.8 2.4V4.8Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const all=[-150.6,-17.05,58],tahiti=[-149.5,-17.67,230]
export const periods=[
  [1050,1766,'Settlers and marae','Siedler und Marae',...all],
  [1767,1796,'Wallis, Bougainville, Cook, Bligh','Wallis, Bougainville, Cook, Bligh',...tahiti],
  [1797,1841,'Missionaries and the Pōmare','Missionare und die Pōmare',...tahiti],
  [1842,1897,'War and French rule','Krieg und französische Herrschaft',...all],
  [1898,1945,'Colony and world wars','Kolonie und Weltkriege',...all],
  [1946,2026,'Bomb tests and autonomy','Bombentests und Autonomie',...all]
]
const places=[
  [['All islands','Alle Inseln'],...all],[['Tahiti','Tahiti'],...tahiti],[['Papeete','Papeete'],-149.567,-17.54,4200],[['Matavai Bay','Bucht von Matavai'],-149.505,-17.51,3400],
  [['Tautira and Taiarapu','Tautira und Taiarapu'],-149.2,-17.78,640],[['Moorea','Moorea'],-149.835,-17.53,900],[['Huahine','Huahine'],-150.995,-16.75,1000],
  [['Raiatea and Tahaʻa','Raiatea und Tahaʻa'],-151.46,-16.73,480],[['Taputapuātea','Taputapuātea'],-151.373,-16.835,9000],[['Bora Bora','Bora Bora'],-151.745,-16.5,1300],[['Maupiti','Maupiti'],-152.26,-16.445,1900]
]

const prepare=data=>({islets:islets(data),reefs:data.reefs.map(ring=>shape(ring,1e5))})
function ground(ctx,view,{reefs,islets},{seen,ring,hidden}){
  const full=ctx.globalAlpha
  ctx.beginPath();for(const item of islets)if(seen(item))ring(item)
  ctx.fillStyle='#dcd3ab';ctx.fill()
  if(hidden.has('c'))return
  ctx.beginPath();for(const item of reefs)if(seen(item))ring(item)
  ctx.globalAlpha=full*.34;ctx.fillStyle=groups.c[0];ctx.fill('evenodd')
  ctx.globalAlpha=full*.45;ctx.strokeStyle=groups.c[0];ctx.lineWidth=1;ctx.stroke()
  ctx.globalAlpha=full
}
export const tahitiMap=islandMap({file:'tahiti/map',groups,periods,places,prepare,ground,closing:.3,wide:3,mended:false,routes:'tahiti',note:count=>[
  `${count} sites. More appear as you zoom in. Pale sites were no longer in use in the years shown. Churches without a known year show from 1850 on. The position of several marae that were taken down is approximate.`,
  `${count} Stätten. Näher heran erscheinen mehr. Blass sind Stätten, die in den gezeigten Jahren nicht mehr genutzt wurden. Kirchen ohne bekanntes Jahr zeigen sich ab 1850. Die Lage mehrerer abgetragener Marae ist ungefähr.`]})
