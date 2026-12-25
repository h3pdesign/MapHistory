import {shape} from './vectorMap.js'
import {fetch} from './files.js'
import {islandMap} from './islandMap.js'

// Easter Island: its statues one by one, the platforms, quarries, houses, caves and springs, and beneath them the rock
// gardens, the roads of the statues and the island of today. scripts/rapanui.py builds the data.
// Colour, names and drawing of each group. Each drawing lies within 5 units around the middle.
export const groups={
  S:['#8a3324','Moai that stand again','Wieder aufgerichtete Moai','M-2.6-5H2.6V-3H1.9L2.5.2H1.5L1.9 2H3V5H-3V2H-1.9L-1.5.2H-2.5L-1.9-3H-2.6ZM-1.3-1.6V-.9H-.4V-1.6ZM.4-1.6V-.9H1.3V-1.6Z'],
  A:['#6d5f4b','Stone platforms (ahu)','Steinplattformen (Ahu)','M-5 3.6V1.2H-3.4V-.6H3.4V1.2H5V3.6ZM-2.6-1.4V-3.4H-.9V-1.4ZM.9-1.4V-3.4H2.6V-1.4Z'],
  M:['#a0713c','Single moai','Einzelne Moai','M-5 1.8V-1.6H-2L-1.2-2.3V2.5L-2 1.8ZM-.4 2.5V-2.3H4.2V2.5Z'],
  Q:['#b4531f','Quarries','Steinbrüche','M-4.9 3.9L-2.6-.6H-.6V-3.6H2.4V-.6L4.9 3.9ZM-3.2 2.9H.5V1.2H-2.3Z'],
  B:['#1f5c78','Cult of the birdman','Kult des Vogelmanns','M-5-1.2Q-2.4-3.2 0-.6Q2.4-3.2 5-1.2Q2.4-1.4 1 .8Q.9 2.4 0 4Q-.9 2.4-1 .8Q-2.4-1.4-5-1.2Z'],
  V:['#7a4b2a','Villages and houses','Dörfer und Häuser','M-5 2.6Q0-5.4 5 2.6ZM-.8 2.6H.8V.4H-.8Z'],
  C:['#5b4a7d','Caves and rock carvings','Höhlen und Felsbilder','M-4.6 3.8V.4Q-4.6-4.2 0-4.2Q4.6-4.2 4.6.4V3.8H2.4V1Q2.4-1.6 0-1.6Q-2.4-1.6-2.4 1V3.8Z'],
  W:['#2b7a9b','Fresh water','Süßwasser','M0-4.8Q3.6-.2 3.6 1.5A3.6 3.4 0 0 1-3.6 1.5Q-3.6-.2 0-4.8Z'],
  H:['#56693a','Volcanoes and islets','Vulkane und Inseln','M-5 3.6L-1.7-3H1.7L5 3.6ZM-1-2.2L0-.8L1-2.2Z'],
  N:['#4a4f55','Since 1862','Seit 1862','M-.5-4.8H.5V-3.9H1.4V-2.9H.5V-1.7L3.8.8V4.4H.9V2H-.9V4.4H-3.8V.8L-.5-1.7V-2.9H-1.4V-3.9H-.5Z'],
  g:['#6f8f3a','Possible rock gardens','Mögliche Steingärten','M-4.4 3.2A1.7 1.7 0 0 1-1 3.2ZM1 3.2A1.7 1.7 0 0 1 4.4 3.2ZM-.4 1.6V-1Q-3.4-1-3.4-3.8Q-.6-3.8 0-1.8Q.6-3.8 3.4-3.8Q3.4-1 .4-1V1.6Z'],
  r:['#b8862b','Roads of the statues','Wege der Statuen','M-4 4.4L-1.3-4.4H-.4L-.5-2.4H.5L.4-4.4H1.3L4 4.4H.8L.7 2H-.7L-.8 4.4ZM-.6-1.2L-.7.9H.7L.6-1.2Z'],
  h:['#77706a','Roads and houses of today','Straßen und Häuser von heute','M-4.6-.2L-1.6-2.8L1.4-.2V3.6H-4.6ZM-2.4 1.2V2.4H-.8V1.2ZM2.2 3.6V-3.6H4.6V3.6Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const all=[-109.347,-27.13,800]
export const periods=[
  [1200,1300,'First settlers','Die ersten Siedler',-109.323,-27.0755,7000],
  [1300,1700,'Age of the moai','Zeit der Moai',...all],
  [1400,1867,'Time of the birdman','Zeit des Vogelmanns',-109.438,-27.19,3000],
  [1722,1861,'European ships','Europäische Schiffe',...all],
  [1862,1887,'Raids and missionaries','Menschenraub und Missionare',-109.425,-27.15,3600],
  [1888,1965,'Chile and the sheep ranch','Chile und die Schafranch',...all],
  [1966,2026,'Today','Heute',...all]
]
const places=[
  [['Whole island','Ganze Insel'],...all],[['Rano Raraku','Rano Raraku'],-109.2885,-27.1245,11000],[['Tongariki','Tongariki'],-109.2769,-27.1256,22000],
  [['Hanga Roa and Tahai','Hanga Roa und Tahai'],-109.429,-27.146,5000],[['Orongo and Rano Kau','Orongo und Rano Kau'],-109.439,-27.19,3400],
  [['Anakena','Anakena'],-109.3225,-27.0742,16000],[['North coast','Nordküste'],-109.292,-27.088,3400],[['South coast','Südküste'],-109.33,-27.147,3000]
]

const prepare=data=>Object.fromEntries(['gardens','lakes','rims','streams','cliffs','roads','tracks','avenues'].map(name=>[name,data[name].map(line=>shape(line,1e5))]))
const path=(ctx,items,add)=>{ctx.beginPath();for(const item of items)add(item)}
let houses
function ground(ctx,{years,together},shapes,{seen,size,near,line,ring,hidden,draw}){
  if(near<1400)return
  const full=ctx.globalAlpha,[first,last]=years||[1200,2026],lines=(items,colour,wide,part=1,dash=[])=>{
    path(ctx,items.filter(seen),item=>line(item,!dash.length))
    ctx.strokeStyle=colour;ctx.lineWidth=wide;ctx.globalAlpha=full*part;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
  }
  ctx.lineCap='round'
  if(!hidden.has('g')&&last>=1250&&first<=1900){
    path(ctx,shapes.gardens.filter(seen),ring)
    ctx.globalAlpha=full*.34;ctx.fillStyle=groups.g[0];ctx.fill('evenodd')
  }
  if(size>3000)lines(shapes.cliffs,'#6b5a3c',1.6,.55)
  if(size>2200)lines(shapes.rims,'#7d5a35',1.3,.6,[5,3])
  path(ctx,shapes.lakes.filter(seen),ring)
  ctx.globalAlpha=full;ctx.fillStyle='#3f8297';ctx.fill()
  if(size>5000)lines(shapes.streams,'#4a8aa3',1,.6,[7,4])
  if(!hidden.has('h')&&last>=1966){
    if(size>9000)lines(shapes.tracks,'#8d8577',1,.6)
    const wide=Math.min(5,Math.max(1,size/9000))
    lines(shapes.roads,'#77706a',wide+1.4,.75);lines(shapes.roads,'#fbf6ea',wide,.95)
    if(size>14000){
      houses??=fetch(import.meta.env.BASE_URL+'rapanui/buildings.json').then(r=>r.ok?r.json():Promise.reject(r.status)).then(list=>{houses=list.map(house=>shape(house,1e5));draw()}).catch(()=>{houses=null})
      if(Array.isArray(houses)){
        path(ctx,houses.filter(seen),ring)
        ctx.globalAlpha=full*Math.min(.75,(size-14000)/12000);ctx.fillStyle='#8f7f6c';ctx.fill()
      }
    }
  }
  // Statues moved along these roads until about 1700; later people still walked them.
  if(!hidden.has('r')&&last>=1250&&first<=1900){
    lines(shapes.avenues,'#fff6dc',5,.7);lines(shapes.avenues,groups.r[0],2.4,1,[8,5])
  }
  ctx.globalAlpha=full
}
export const rapanuiMap=islandMap({file:'rapanui/map',groups,periods,places,prepare,ground,closing:.45,note:count=>[
  `${count} sites, among them more than 650 single moai. More appear as you zoom in. The course of the statue roads between the fallen moai is approximate. The gardens come from satellite pictures and probably cover too much: a newer count by the same researchers finds only 0.76 square kilometres.`,
  `${count} Stätten, darunter über 650 einzelne Moai. Näher heran erscheinen mehr. Der Verlauf der Statuenwege zwischen den gestürzten Moai ist ungefähr. Die Gärten stammen aus Satellitenbildern und sind wohl zu groß: Eine neuere Zählung derselben Forscher findet nur 0,76 Quadratkilometer.`]})
