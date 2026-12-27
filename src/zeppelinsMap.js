import {islandMap} from './islandMap.js'
import {language} from './i18n.js'
import {openLink} from './links.js'

// Zeppelins and airships: their bases and sheds, the places where ships were lost, and museums. The routes are
// data/campaigns/zeppelins.txt. scripts/zeppelins.py builds the data. A drawing lies within 5 units around the middle.
export const groups={
  S:['#2f6176','Bases and sheds','Häfen und Hallen','M-5 4V-.4Q-5-4.4 0-4.4T5-.4V4H3V0Q3-2.4 0-2.4T-3 0V4ZM-1.8 4V.6Q-1.8-1.2 0-1.2T1.8 .6V4Z'],
  W:['#a8322a','Airships lost','Verlorene Luftschiffe','M0-5Q1-2.8 3-1.2 4.6 .4 3.6 2.8 2.6 4.8 0 4.8T-3.6 2.8Q-4.4 .8-2.6-1.2-2.4 .4-1.4 .6-1.8-2.6 0-5Z'],
  M:['#4d5a35','Museums and traces','Museen und Spuren','M-5-1.6 0-4.8 5-1.6V-.6H-5ZM-4 0H-2.6V3H-4ZM-.7 0H.7V3H-.7ZM2.6 0H4V3H2.6ZM-5 3.6H5V4.8H-5Z'],
  T:['#6b4a86','Mooring masts','Ankermasten','M-1.3-4.8H1.3V-3.2H-1.3ZM-.8-3.2H.8L3.6 4.8H1.9L1.3 2.6H-1.3L-1.9 4.8H-3.6ZM-.9 1.2H.9L.3-1.6H-.3Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
export const periods=[
  [1900,1914,'Pioneers and the first airline','Pioniere und die erste Fluglinie',10,50.5,14],
  [1915,1918,'Airships at war','Luftschiffe im Krieg',4.5,52.6,15],
  [1919,1927,'Ban and new start','Verbot und Neubeginn',-32,46,2.6],
  [1928,1937,'The great journeys','Die großen Fahrten',-28,32,1.7],
  [1938,1940,'The end','Das Ende',7,51,14]
]
const places=[
  [['Lake Constance','Bodensee'],9.4,47.65,90],[['Germany','Deutschland'],10,51,12],[['Britain and the North Sea','Großbritannien und Nordsee'],3,53,14],[['London and Essex','London und Essex'],.2,51.65,80],
  [['North Atlantic','Nordatlantik'],-35,45,2.6],[['Way to Africa','Weg nach Afrika'],27,30,5],[['South Atlantic','Südatlantik'],-20,10,2],[['Arctic','Arktis'],60,70,4]
]
const map=islandMap({file:'zeppelins/map',groups,periods,places,wide:60,mended:false,alone:true,routes:'zeppelins',note:count=>[
  `${count} places and the routes of the best known flights. The ways of the raids of 1915 to 1918 are approximate, because the crews themselves often did not know where they were.`,
  `${count} Orte und die Routen der bekanntesten Fahrten. Die Wege der Angriffe von 1915 bis 1918 sind ungefähr, denn oft wussten die Besatzungen selbst nicht, wo sie waren.`]})
export const zeppelinsMap=draw=>{
  const own=map(draw)
  return {...own,
    controls(host,api){
      const german=Number(language==='de'),more=Object.assign(document.createElement('div'),{className:'campaigns'})
      for(const [name,to] of [[['Follow the flights in 3D','Fahrten in 3D folgen'],'#zeppelins'],[['All airships as models','Alle Luftschiffe als Modelle'],'#zeppelins?list=ships'],[['The people','Die Menschen'],'#zeppelins?list=people']])
        more.append(Object.assign(document.createElement('button'),{type:'button',textContent:name[german],onclick:()=>openLink(to)}))
      host.append(more)
      own.controls(host,api)
    }
  }
}
