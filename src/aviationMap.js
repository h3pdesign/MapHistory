import {islandMap} from './islandMap.js'
import {language} from './i18n.js'
import {read} from './vectorMap.js'
import {openLink} from './links.js'
import {craftOf,firmOf} from './aviationData.js'

// Early aviation until 1939: flying fields, airports, harbours of flying boats and works, with the lines of the airlines.
// scripts/aviation.py builds the places. A drawing lies within 5 units around the middle.
export const groups={
  F:['#8a5a14','Flying fields','Flugfelder','M-5-3.4H5V-2H-5ZM-5 1.4H5V2.8H-5ZM-3.6-2H-2.8V1.4H-3.6ZM2.8-2H3.6V1.4H2.8ZM-.8-2H.8V4.6H-.8Z'],
  P:['#1d4f8c','Airports','Flughäfen','M-.7-4.6Q0-5.4 .7-4.6V-1.6L5 1.2V2.4L.7 1.2V3.2L2 4.2V5L0 4.5-2 5V4.2L-.7 3.2V1.2L-5 2.4V1.2L-.7-1.6Z'],
  S:['#12706a','Harbours of flying boats','Häfen für Flugboote','M-5-2.6H5V-1.2H1V.2H4.2Q3 2.6 1 2.6H-2.6Q-4 2.2-4.6 .2H-1V-1.2H-5ZM-5 3.4H5V4.6H-5Z'],
  W:['#7a2f4a','Aircraft works','Flugzeugwerke','M-5 4.4V-1.4Q-2.5-4.8 0-1.4 2.5-4.8 5-1.4V4.4H2.2V.6H-2.2V4.4Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
export const periods=[
  [1783,1902,'Balloons, kites and gliders','Ballone, Drachen und Gleiter',8,49,6],
  [1903,1908,'Twelve seconds and what followed','Zwölf Sekunden und was folgte',-30,44,2.2],
  [1909,1914,'Races, crowds and the first ticket','Rennen, Massen und der erste Flugschein',5,48,6.5],
  [1915,1925,'Bombers become airliners','Aus Bombern werden Verkehrsflugzeuge',9,50,6],
  [1926,1932,'Lines over deserts and mountains','Linien über Wüsten und Gebirge',20,20,1.2],
  [1933,1939,'Smooth metal and flying boats','Glattes Metall und Flugboote',10,25,1]
]
const places=[
  [['Europe','Europa'],8,49.5,6],[['Around Paris','Rund um Paris'],2.7,49,40],[['United States','USA'],-97,38.5,3],[['South Atlantic','Südatlantik'],-28,-4,1.8],[['South America','Südamerika'],-62,-14,1.7],
  [['Africa','Afrika'],20,2,1.7],[['Way to India','Weg nach Indien'],52,28,2.6],[['South-east Asia and Australia','Südostasien und Australien'],122,-9,2],[['Pacific','Pazifik'],190,18,1.3]
]
// The groups of the overview, in its order.
export const views=[['aircraft','Aircraft as models','Flugzeuge als Modelle'],['pioneers','Pioneers and records','Pioniere und Rekorde'],['airlines','Airlines','Fluglinien'],['makers','Makers','Hersteller']]
export const pageLink=id=>'#history?area=ă&aviation='+id
export const nameOf=(thing,german=language==='de')=>german&&thing.german||thing.name

let desk,arrive
const arrived=new Promise(done=>{arrive=done})
/** Opens the overview once the map stands: 'aircraft', 'pioneers', 'airlines', 'makers' or the id of an aircraft, person, maker or airline. */
export async function openAviation(start){
  await Promise.race([arrived,new Promise(done=>setTimeout(done,20000))])
  return desk?.overview(start)
}
const map=islandMap({file:'aviation/map',groups,periods,places,wide:60,mended:false,alone:true,routes:'aviation',
  pages:id=>[nameOf(craftOf(id)||firmOf(id)),pageLink(id)],note:count=>[
  `${count} places. The card of a place leads to its aircraft, makers and airlines. Lines join their stops. The course in between is approximate, and stops changed from year to year.`,
  `${count} Orte. Die Karte eines Ortes führt zu seinen Flugzeugen, Herstellern und Fluglinien. Die Linien verbinden ihre Halte. Der Weg dazwischen ist ungefähr, und die Halte wechselten von Jahr zu Jahr.`]})
export const aviationMap=draw=>{
  const own=map(draw)
  return {...own,
    controls(host,api){
      const german=Number(language==='de'),more=Object.assign(document.createElement('div'),{className:'campaigns'})
      for(const [id,...names] of views)more.append(Object.assign(document.createElement('button'),{type:'button',textContent:names[german],onclick:()=>openLink(pageLink(id))}))
      host.append(more)
      own.controls(host,api)
      // Where a maker or airline had its home: the first place whose card names it, works before airports.
      const home=async firm=>{
        const {kinds,sites}=await read('aviation/map'),all=sites.filter(s=>s[10].includes(firm.id)),wanted=firm.kind==='M'?'W':'PS'
        return all.find(s=>wanted.includes(kinds[s[0]][0]))||all[0]
      }
      desk={
        async overview(start){
          const {openAviationOverview}=await import('./aviationOverview.js')
          return openAviationOverview(document.getElementById('atlas'),{visit:async firm=>{
            const place=await home(firm)
            if(!place)return
            api.setYears(...firm.span)
            api.camera(place[5],place[6],14)
            draw()
          }},start)
        }
      }
      arrive()
    }
  }
}
