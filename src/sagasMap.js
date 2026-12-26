import {islandMap} from './islandMap.js'

// The Norse sagas: places that they name, pictures of their heroes and the homes of the manuscripts, with the journeys
// as the sagas tell them. scripts/sagas.py builds the data. A drawing lies within 5 units around the middle.
export const groups={
  V:['#8e2a7e','Heroes and dragons','Helden und Drachen','M4.8-4.8L4.4-2.2L-1 3.2L-.2 4L-1.2 5L-2.6 3.6L-4 5L-5 4L-3.6 2.6L-5 1.2L-4 .2L-3.2 1L2.2-4.4Z'],
  R:['#b03a2e','Ragnar and his sons','Ragnar und seine Söhne','M-4.6 1.2Q0 3 4.6 1.2L5-1.4Q4 4.6 0 4.6Q-4 4.6-5-1.4ZM-.5-4.8H.5V-4H4L3.4 .4H.5V1.4H-.5V.4H-3.4L-4-4H-.5Z'],
  K:['#2c4c96','Kings and Jomsvikings','Könige und Jomswikinger','M-4.6 3.8V-3.4L-2-.6L0-4.4L2-.6L4.6-3.4V3.8Z'],
  I:['#14707a','Sagas of Icelanders','Isländersagas','M-5 3.8V.6Q0-6.4 5 .6V3.8H1V.8H-1V3.8Z'],
  W:['#2e7a49','Greenland and Vinland','Grönland und Vinland','M0-5Q3.4-2.6 2.6 .8Q1.8 2.6 .5 3V5H-.5V3Q-1.8 2.6-2.6 .8Q-3.4-2.6 0-5Z'],
  O:['#7a5c12','Orkney and the Faroes','Orkneys und Färöer','M-4.8 4.2L-1.6-4L.4-.4L1.8-2.4L4.8 4.2Z'],
  P:['#5a5148','Sigurd in pictures','Sigurd im Bild','M-3 4.6V-2Q-3-4.8 0-4.8Q3-4.8 3-2V4.6ZM-1.6-2V3.2H-.6V-2.6ZM.6-2.6V3.2H1.6V-2Z'],
  M:['#1d4f9e','Writers and manuscripts','Schreiber und Handschriften','M-4.8-3.4Q-2-4.4-.5-3V4Q-2 2.8-4.8 3.6ZM4.8-3.4Q2-4.4.5-3V4Q2 2.8 4.8 3.6Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const all=[-6,58,5],iceland=[-18.8,64.9,48]
export const periods=[
  [320,460,'Völsungs, Goths and Huns','Völsungen, Goten und Hunnen',18,53,8],
  [500,789,'Kings of Uppsala and Lejre','Könige von Uppsala und Lejre',14,58,24],
  [790,870,'Ragnar and his sons','Ragnar und seine Söhne',7,54,9],
  [890,969,'Egil and the first Icelanders','Egil und die ersten Isländer',-7,61,10],
  [970,1000,'Jomsvikings and Olaf Tryggvason','Jomswikinger und Olaf Tryggvason',8,60,11],
  [1001,1060,'Njál, Grettir and Vinland','Njál, Grettir und Vinland',-18,60,7],
  [1100,1171,'Earls of Orkney','Jarle von Orkney',4,49,6],
  [1200,2026,'How the sagas came to us','Wie die Sagas zu uns kamen',-4,60,9]
]
const places=[
  [['All sagas','Alle Sagas'],...all],[['Iceland','Island'],...iceland],[['Njál’s country','Njáls Land'],-20,63.75,300],[['Snæfellsnes and Laxdæla','Snæfellsnes und Laxdæla'],-22.6,65.05,170],
  [['Grettir’s north','Grettirs Norden'],-19,65.6,150],[['Rhine and Burgundians','Rhein und Burgunden'],8.4,50.6,90],[['Denmark and Uppsala','Dänemark und Uppsala'],14,57.7,28],
  [['Orkney','Orkneys'],-3.2,58.9,250],[['Faroes','Färöer'],-6.8,61.95,300],[['Greenland and Vinland','Grönland und Vinland'],-49,57,16]
]
const map=islandMap({file:'sagas/map',groups,periods,places,wide:60,mended:false,alone:true,routes:'sagas',note:count=>[
  `${count} places. The sagas were written in the 13th and 14th centuries, long after the events. Farms and lands are mostly real, dates and dragons are not. Places of the heroic sagas are guesses, as each card says. Routes run freely between the places that a saga names.`,
  `${count} Orte. Aufgeschrieben wurden die Sagas im 13. und 14. Jahrhundert, lange nach den Ereignissen. Höfe und Länder gab es meist wirklich, Jahreszahlen und Drachen nicht. Orte der Heldensagen sind Vermutungen, wie jede Karte sagt. Die Routen verlaufen frei zwischen den Orten, die eine Saga nennt.`]})
// The switch for the sagas hides them on the map of all regions.
export const sagasMap=draw=>{
  const {base,places,...rest}=map(draw)
  return {...rest,base:(ctx,view)=>view.noSagas?undefined:base(ctx,view),places:(ctx,view,taken)=>view.noSagas?undefined:places(ctx,view,taken)}
}
