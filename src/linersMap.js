import {islandMap} from './islandMap.js'
import {language} from './i18n.js'
import {openLink} from './links.js'

// The famous ocean liners: their ports and shipyards, the places where ships were lost, and those that are kept.
// scripts/liners.py builds the data. A drawing lies within 5 units around the middle.
export const groups={
  P:['#1f5f6b','Ports','Häfen','M-.8-1.9A1.9 1.9 0 1 1 .8-1.9V2.9Q2.8 2.5 3.4 .9L2.3 1.2 4.2-.9 5 1.7 4.3 1.3Q3.2 4.6 0 4.9Q-3.2 4.6-4.3 1.3L-5 1.7-4.2-.9-2.3 1.2-3.4 .9Q-2.8 2.5-.8 2.9ZM0-4.2A.7 .7 0 1 0 .1-2.8A.7 .7 0 0 0 0-4.2Z'],
  Y:['#7a5c12','Shipyards','Werften','M-5 4.4V-.6L-2.4-2.6V-.6L.2-2.6V-.6H1.4L2-4.6H3.6L4.2-.6H5V4.4Z'],
  L:['#a8322a','Ships lost','Verlorene Schiffe','M-4.8 .6L3.6-3 4.6-.4Q3.6 3 .4 3.4ZM-2.2-1.6L-3-4 -1.4-4.6-.4-2.4ZM-5 4H5V5H-5Z'],
  M:['#4d5a35','Ships kept','Erhaltene Schiffe','M-5 1H5L3.8 4.2H-4ZM-3.4 .4V-1.4H3.6V.4ZM-2-2V-4.6H-.6V-2ZM.8-2V-4.6H2.2V-2Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
export const periods=[
  [1838,1870,'The first steamers','Die ersten Dampfer',-36,46,2.8],
  [1871,1896,'Steel, screws and emigrants','Stahl, Schrauben und Auswanderer',-34,46,2.8],
  [1897,1914,'Race of the giants','Wettlauf der Riesen',-34,46,2.8],
  [1915,1918,'First World War','Erster Weltkrieg',-14,48,4.5],
  [1919,1939,'The great years','Die große Zeit',-32,44,2.4],
  [1940,1945,'Second World War','Zweiter Weltkrieg',0,30,1.2],
  [1946,1974,'The last great crossings','Die letzten großen Überfahrten',-32,44,2.4],
  [1975,2026,'Museums, wrecks, one liner','Museen, Wracks und ein Liner',-30,40,1.6]
]
const places=[
  [['Atlantic','Atlantik'],-34,45,2.4],[['Around Britain','Rund um Großbritannien'],-4,53.5,11],[['New York','New York'],-73.2,40.6,45],[['Channel ports','Häfen am Kanal'],.5,50.3,28],
  [['North Sea ports','Nordseehäfen'],8,53.2,24],[['Mediterranean','Mittelmeer'],14,40.5,8],[['South Atlantic','Südatlantik'],-22,-10,1.6],[['Way to Australia','Weg nach Australien'],90,0,1.1],[['Pacific','Pazifik'],187,30,1.5]
]
// Holders of the Blue Riband for the fastest crossing westward: year, ship, knots, ship of the register, side of data/campaigns/liners.txt.
// After thegreatoceanliners.com, whose list begins with the Sirius. Each ship stands with its best record.
export const riband=[
  [1838,'Sirius',8.03,'sirius-1838','B'],[1843,'Great Western',10.03,'great-western','B'],[1856,'Persia',13.11,'persia','B'],[1863,'Scotia',14.46,'scotia-1862','B'],[1877,'Germanic',15.76,'germanic','B'],
  [1888,'Etruria',19.56,'etruria','B'],[1891,'Teutonic',20.35,'teutonic','B'],[1892,'City of Paris',20.7,'city-of-paris','B'],[1893,'Campania',21.44,'campania','B'],[1894,'Lucania',21.81,'lucania','B'],
  [1898,'Kaiser Wilhelm der Große',22.29,'kaiser-wilhelm-der-grosse','G'],[1902,'Kronprinz Wilhelm',23.09,'kronprinz-wilhelm','G'],[1903,'Deutschland',23.15,'deutschland-1900','G'],[1909,'Lusitania',25.65,'lusitania','B'],[1909,'Mauretania',26.06,'mauretania','B'],
  [1929,'Bremen',27.91,'bremen-1929','G'],[1930,'Europa',27.92,'europa','G'],[1933,'Rex',28.92,'rex','I'],[1937,'Normandie',30.58,'normandie','F'],[1938,'Queen Mary',30.99,'queen-mary-1936','B'],[1952,'United States',34.51,'united-states-1952','A']
]
const flags={B:['British','britisch'],G:['German','deutsch'],F:['French','französisch'],I:['Italian','italienisch'],A:['American','amerikanisch']}
const map=islandMap({file:'liners/map',groups,periods,places,wide:60,mended:false,alone:true,routes:'liners',note:count=>[
  `${count} places. The card of a place leads to its ships in the register of models. Courses at sea are approximate, and so are some of the places where ships sank, as their cards say.`,
  `${count} Orte. Die Karte eines Ortes führt zu seinen Schiffen im Modellregister. Die Kurse auf See sind ungefähr, ebenso manche Untergangsorte, wie ihre Karten sagen.`]})
export const linersMap=draw=>{
  const own=map(draw)
  return {...own,
    controls(host,api){
      const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
      const button=(parent,text,to)=>parent.append(Object.assign(make('button','',text),{type:'button',onclick:()=>openLink(to)}))
      const more=make('div','campaigns'),list=make('ol','ribandList')
      button(more,['All liners as models','Alle Liner als Modelle'][german],'#ships?type=liner')
      host.append(more)
      own.controls(host,api)
      for(const [year,name,knots,id,side] of riband){
        const row=make('li',''),b=Object.assign(make('button',''),{type:'button',onclick:()=>openLink('#ships?ship='+id)})
        b.dataset.side=side
        b.style.setProperty('--part',(knots/34.51*100).toFixed(1)+'%')
        b.append(make('span','',year),make('strong','',name),make('small','',knots.toLocaleString(german?'de':'en')+' kn'),make('i',''))
        b.setAttribute('aria-label',`${year}: ${name}, ${knots.toLocaleString(german?'de':'en')} ${german?'Knoten':'knots'}, ${flags[side][german]}`)
        row.append(b);list.append(row)
      }
      host.append(make('div','atlasHeading',['The Blue Riband','Das Blaue Band'][german]),list,
        make('small','stoneNote',['Fastest crossings westward, each ship with its best average speed. 30 knots are 56 km/h.','Die schnellsten Überfahrten nach Westen, jedes Schiff mit seiner besten Durchschnittsgeschwindigkeit. 30 Knoten sind 56 km/h.'][german]))
    }
  }
}
