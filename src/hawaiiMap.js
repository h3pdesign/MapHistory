import {shape} from './vectorMap.js'
import {islandMap,islets} from './islandMap.js'

// The Hawaiian Islands from their settlement to today: temples, villages, battlefields, palaces, missions and ports, and
// beneath them reefs, fishponds and the lava flows of the last centuries. scripts/pacific.py builds the data.
// Colour, names and drawing of each group. Each drawing lies within 5 units around the middle.
export const groups={
  H:['#a8431f','Heiau and sacred places','Heiau und heilige Orte','M-5 4.4V1.6H-3.4V-.4H3.4V1.6H5V4.4ZM-2.6-1.2V-4.8H-1.4V-1.2ZM-.6-1.2V-3.6H.6V-1.2ZM1.4-1.2V-4.8H2.6V-1.2Z'],
  V:['#66762a','Villages, fields and fishponds','Dörfer, Felder und Fischteiche','M-5 .4L0-4.8 5 .4H3.4V4.4H1V1.6H-1V4.4H-3.4V.4Z'],
  P:['#7b5a4c','Petroglyphs and quarries','Felsbilder und Steinbrüche','M-1.3-3.6A1.3 1.3 0 1 1 1.3-3.6A1.3 1.3 0 1 1-1.3-3.6ZM-4.4-1.6H4.4V-.2H1.4L3.6 4.8H2L0 1.4-2 4.8H-3.6L-1.4-.2H-4.4Z'],
  B:['#b3202c','Battles and risings','Schlachten und Aufstände','M-4.6-3.4L-3.4-4.6 0-1.2 3.4-4.6 4.6-3.4 1.2 0 4.6 3.4 3.4 4.6 0 1.2-3.4 4.6-4.6 3.4-1.2 0Z'],
  K:['#8f6a00','Kings and queens','Könige und Königinnen','M-4.8-3.2L-2.4-.4 0-4.4 2.4-.4 4.8-3.2 4 2.2H-4ZM-4 3H4V4.6H-4Z'],
  E:['#1b6d9c','Churches, missions and shrines','Kirchen, Missionen und Schreine','M-1-4.8H1V-2.4H3.4V-.4H1V4.8H-1V-.4H-3.4V-2.4H-1Z'],
  L:['#1f8080','Landing places and forts','Landeplätze und Forts','M-.6-4.8H.6V.8H4.8L3.2 4.4H-3.2L-4.8.8H-.6ZM1.2-4L4.2 0H1.2Z'],
  S:['#2e7a49','Sugar, ports and lighthouses','Zucker, Häfen und Leuchttürme','M-1.4-4.8H1.4V-3H-1.4ZM-1.2-2.4H1.2L2.2 3H-2.2ZM-3.4 3.6H3.4V4.8H-3.4Z'],
  F:['#d2491a','Volcanoes and tsunamis','Vulkane und Tsunamis','M-5 4.4L-1.6-1.4H1.6L5 4.4ZM-.7-2.2L-2.2-4.8 0-3.8 2.2-4.8.7-2.2Z'],
  X:['#333b44','Armed forces and world war','Streitkräfte und Weltkrieg','M-.8-4.8H.8V-1.6L4.8.8V2.4L.8 1.2V3.2L2 4.2V5H-2V4.2L-.8 3.2V1.2L-4.8 2.4V.8L-.8-1.6Z'],
  N:['#6a4a8c','Towns, museums and today','Städte, Museen und heute','M-4.6 4.6V-1.4H-1.6V-4.6H2V.6H4.6V4.6ZM-.6-3.2V-2.2H1V-3.2ZM-.6-1.2V-.2H1V-1.2Z'],
  l:['#4a4440','Lava flows of recent centuries','Lavaströme der letzten Jahrhunderte','M-3.4-4.6H.6Q-.6-1.6 2-.4 4.8 1 4.4 4.6H-4.4Q-1.6 2.4-3 .2-4.4-2-3.4-4.6Z'],
  o:['#2f86a8','Walls and water of the fishponds','Mauern und Wasser der Fischteiche','M-5 0Q-1.6-4.4 2.4 0L4.8-2.4V2.4L2.4 0Q-1.6 4.4-5 0Z'],
  c:['#2f9c8c','Coral reefs','Korallenriffe','M-.8 4.8V1.6L-3.8-1V-4H-2.4V-1.6L-.8-.2V-4.8H.8V.6L2.6-.8V-3.4H4V-.2L.8 2.4V4.8Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const all=[-157.4,20.6,34]
export const periods=[
  [1200,1777,'First people and chiefs','Die ersten Menschen und die Häuptlinge',...all],
  [1778,1819,'Cook and Kamehameha','Cook und Kamehameha',...all],
  [1820,1892,'Kingdom of Hawaii','Königreich Hawaii',...all],
  [1893,1940,'Overthrow, sugar and the USA','Umsturz, Zucker und USA',...all],
  [1941,1945,'Second World War','Zweiter Weltkrieg',-157.95,21.42,320],
  [1946,2026,'State and new voices','Bundesstaat und neue Stimmen',...all]
]
const places=[
  [['All islands','Alle Inseln'],...all],[['Hawaiʻi, the Big Island','Hawaiʻi, die größte Insel'],-155.5,19.6,100],[['Kona coast','Kona-Küste'],-155.95,19.6,420],[['Kohala','Kohala'],-155.84,20.13,620],
  [['Hilo and Puna','Hilo und Puna'],-155.02,19.55,360],[['Kīlauea','Kīlauea'],-155.27,19.38,900],[['Maui','Maui'],-156.35,20.8,230],[['Lāhainā and ʻĪao','Lāhainā und ʻĪao'],-156.6,20.88,900],
  [['Molokaʻi','Molokaʻi'],-156.98,21.13,340],[['Lānaʻi and Kahoʻolawe','Lānaʻi und Kahoʻolawe'],-156.75,20.68,340],[['Oʻahu','Oʻahu'],-157.97,21.47,300],[['Honolulu','Honolulu'],-157.855,21.31,2600],
  [['Pearl Harbor','Pearl Harbor'],-157.96,21.355,2000],[['Kauaʻi and Niʻihau','Kauaʻi und Niʻihau'],-159.75,22,240]
]

const prepare=data=>({islets:islets(data),
  reefs:data.reefs.map(ring=>shape(ring,1e5)),ponds:data.ponds.map(ring=>shape(ring,1e5)),
  lava:data.lava.map(([first,rings])=>({first,rings:rings.map(ring=>shape(ring,1e5))}))
})
function ground(ctx,{years},shapes,{seen,size,ring,hidden}){
  const full=ctx.globalAlpha,area=(items,colour,part,edge)=>{
    if(!items.length)return
    ctx.beginPath();for(const item of items)if(seen(item))ring(item)
    ctx.globalAlpha=full*part;ctx.fillStyle=colour;ctx.fill('evenodd')
    if(edge){ctx.globalAlpha=full*edge;ctx.strokeStyle=colour;ctx.lineWidth=1;ctx.stroke()}
  }
  area(shapes.islets,'#dcd3ab',1)
  if(!hidden.has('c'))area(shapes.reefs,groups.c[0],.34,.4)
  // A flow shows from its year on, one without a year always.
  if(!hidden.has('l'))for(const {first,rings} of shapes.lava)if(!years||first<=years[1])area(rings,first?'#3a2a26':'#5a514b',first?.62:.34,.5)
  // Few ponds are dated. The great time of their building began about 1400.
  if(size>900&&!hidden.has('o')&&(!years||years[1]>=1400))area(shapes.ponds,groups.o[0],.6,1)
  ctx.globalAlpha=full
}
export const hawaiiMap=islandMap({file:'hawaii/map',groups,periods,places,prepare,ground,closing:.3,wide:3,mended:false,routes:'hawaii',note:count=>[
  `${count} sites. More appear as you zoom in. Pale sites were no longer in use in the years shown. Temples and fishponds without a known year show from 1500 and 1400 on, churches from 1830 and other places from the time in which most of their kind were built. Lava flows of known year show from that year on, others always.`,
  `${count} Stätten. Näher heran erscheinen mehr. Blass sind Stätten, die in den gezeigten Jahren nicht mehr genutzt wurden. Tempel und Fischteiche ohne bekanntes Jahr zeigen sich ab 1500 und 1400, Kirchen ab 1830 und andere Orte ab der Zeit, in der die meisten ihrer Art entstanden. Lavaströme mit bekanntem Jahr zeigen sich ab diesem Jahr, andere immer.`]})
