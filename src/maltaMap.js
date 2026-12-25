import {islandMap} from './islandMap.js'

// Every site of Malta, Gozo and Comino, each with the sign of its group. scripts/malta.py builds the data.
// Colour, names and drawing of each group. A drawing lies within 5 units around the middle.
export const groups={
  T:['#a8431f','Temples','Tempel','M-4.8 4.2A5 5 0 0 1-3.4-3.4L-1.2-4.4V1.4H1.2V-4.4L3.4-3.4A5 5 0 0 1 4.8 4.2H1.4V2.8H-1.4V4.2Z'],
  G:['#7b5a4c','Tombs and catacombs','Gräber und Katakomben','M-4.4 4.4V-.6A4.4 4.4 0 0 1 4.4-.6V4.4H2.2V-.4A2.2 2.2 0 0 0-2.2-.4V4.4Z'],
  D:['#34567f','Dolmens and standing stones','Dolmen und Menhire','M-5-3.6H5V-1.4H-5ZM-4-1.4H-2V4H-4ZM2-1.4H4V4H2Z'],
  S:['#66762a','Caves and prehistoric villages','Höhlen und Dörfer der Vorzeit','M-5 4C-4.6-2.6-2-4.6 0-4.6S4.6-2.6 5 4H2.4C2.2.8 1.2-.8 0-.8S-2.2.8-2.4 4Z'],
  C:['#8f7a00','Cart ruts','Schleifspuren','M-3.8-4.6H-1.8L-2.8 4.6H-4.8ZM1.8-4.6H3.8L4.8 4.6H2.8Z'],
  R:['#6a3fa3','Phoenician, Punic and Roman','Phönizisch, punisch und römisch','M-4.6-4.4H4.6V-2.8H-4.6ZM-3.6-2H-1.8V3H-3.6ZM-.9-2H.9V3H-.9ZM1.8-2H3.6V3H1.8ZM-4.6 3.4H4.6V4.8H-4.6Z'],
  M:['#1f8080','Towns and the Middle Ages','Städte und Mittelalter','M-4.6 4.4V-3H-2.8V-1.4H-.9V-4.4H.9V-1.4H2.8V-3H4.6V4.4H1.2V1.6H-1.2V4.4Z'],
  K:['#b3202c','Forts and towers of the Knights','Festungen und Türme der Ritter','M-1.6-4.8H1.6L.8-.8 4.8-1.6V1.6L.8.8 1.6 4.8H-1.6L-.8.8-4.8 1.6V-1.6L-.8-.8Z'],
  A:['#a0457c','Palaces and public buildings','Paläste und öffentliche Bauten','M-4.8-1.4L0-4.8 4.8-1.4ZM-4.2-.6H4.2V4.4H1.2V1.4H-1.2V4.4H-4.2Z'],
  E:['#1b6d9c','Churches and chapels','Kirchen und Kapellen','M-1-4.8H1V-2.4H3.4V-.4H1V4.8H-1V-.4H-3.4V-2.4H-1Z'],
  W:['#2e7a49','Windmills, water and stores','Windmühlen, Wasser und Speicher','M-4.6-3.4L-3.4-4.6 0-1.2 3.4-4.6 4.6-3.4 1.2 0 4.6 3.4 3.4 4.6 0 1.2-3.4 4.6-4.6 3.4-1.2 0Z'],
  B:['#4f5b66','Blockade of 1798 and British period','Blockade von 1798 und britische Zeit','M-4.8 3.6V.4L-2.4-2H2.4L4.8.4V3.6ZM-.8-4.8H.8V-2.4H-.8Z'],
  X:['#222','Second World War','Zweiter Weltkrieg','M-.8-4.8H.8V-1.6L4.8.8V2.4L.8 1.2V3.2L2 4.2V5H-2V4.2L-.8 3.2V1.2L-4.8 2.4V.8L-.8-1.6Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const islands=[14.39,35.94,400]
const periods=[
  [-6500,-3601,'First people and farmers','Erste Menschen und Bauern',...islands],[-3600,-2400,'Age of the temples','Zeit der Tempel',...islands],
  [-2399,-701,'Bronze Age','Bronzezeit',...islands],[-700,869,'Phoenicians, Carthage, Rome','Phönizier, Karthago, Rom',...islands],
  [870,1529,'Middle Ages','Mittelalter',...islands],[1530,1797,'The Knights','Die Ritter',...islands],
  [1798,1938,'French and British','Franzosen und Briten',...islands],[1939,1945,'Second World War','Zweiter Weltkrieg',...islands]
]
const places=[
  [['All islands','Alle Inseln'],...islands],[['Valletta and Grand Harbour','Valletta und Großer Hafen'],14.516,35.894,5200],[['Mdina and Rabat','Mdina und Rabat'],14.401,35.884,7000],
  [['Ħaġar Qim and Mnajdra','Ħaġar Qim und Mnajdra'],14.439,35.827,7000],[['Tarxien and Ħal Saflieni','Tarxien und Ħal Saflieni'],14.509,35.87,9000],[['Marsaxlokk Bay','Bucht von Marsaxlokk'],14.54,35.833,2600],
  [['Mellieħa and St Paul’s Bay','Mellieħa und St. Paul’s Bay'],14.375,35.96,1900],[['Gozo','Gozo'],14.25,36.047,1300],[['Citadel of Gozo','Zitadelle von Gozo'],14.2396,36.0462,16000],[['Comino','Comino'],14.336,36.011,3800]
]
export const maltaMap=islandMap({file:'malta/map',groups,periods,places,note:count=>[
  `${count} sites. More appear as you zoom in. Pale sites were no longer in use in the years shown. Churches without a known year show from 1500 on.`,
  `${count} Stätten. Näher heran erscheinen mehr. Blass sind Stätten, die in den gezeigten Jahren nicht mehr genutzt wurden. Kirchen ohne bekanntes Baujahr zeigen sich ab 1500.`]})
