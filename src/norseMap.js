import {islandMap} from './islandMap.js'

// The Norse in Iceland and Greenland: farms, churches, assemblies and trading places, with their voyages and rides.
// scripts/norse.py builds the data. Colour, names and drawing of each group. A drawing lies within 5 units of the middle.
export const groups={
  T:['#6d4a93','Assemblies','Thingplätze','M-4.8 4.2L-3-1.2H-1.6L-.4 4.2ZM.4 4.2L1.6-1.2H3L4.8 4.2ZM-1.6-2.2L0-4.8L1.6-2.2Z'],
  S:['#a33d1f','First settlers','Erste Siedler','M-5 1.4H-.6V-4.8L3.6.2H.6V1.4H5L3.4 4H-3.4Z'],
  H:['#8a5a1e','Excavated halls','Ausgegrabene Hallen','M-5 3.8V.6Q0-6.4 5 .6V3.8H1V.8H-1V3.8Z'],
  C:['#1d4f9e','Churches and bishops','Kirchen und Bischöfe','M-1-4.8H1V-2.4H3.4V-.4H1V4.8H-1V-.4H-3.4V-2.4H-1Z'],
  M:['#3c6e8f','Monasteries','Klöster','M-4.6 4.4V-1L-2.8-3.4L-1-1V.4H4.6V4.4H2.8V2.4H1V4.4Z'],
  G:['#5a5148','Viking Age graves','Gräber der Wikingerzeit','M-5 3.6Q-4-3.4 0-3.4Q4-3.4 5 3.6ZM-.6-2.2V-.8H-1.8V.2H-.6V2.6H.6V.2H1.8V-.8H.6V-2.2Z'],
  W:['#0f7a78','Trade and landmarks','Handel und Landmarken','M-1-4.8H1V-3H3V-1.6H1V2.4Q3.2 2 3.6-.2L5 .6Q4 4.6 0 4.8Q-4 4.6-5 .6L-3.6-.2Q-3.2 2-1 2.4V-1.6H-3V-3H-1Z'],
  B:['#222','Battles','Schlachten','M-4.6-3.4L-3.4-4.6 0-1.2 3.4-4.6 4.6-3.4 1.2 0 4.6 3.4 3.4 4.6 0 1.2-3.4 4.6-4.6 3.4-1.2 0Z'],
  L:['#9c2f5b','Farms in the sagas','Höfe aus den Sagas','M-4.8-3.4Q-2-4.4-.5-3V4Q-2 2.8-4.8 3.6ZM4.8-3.4Q2-4.4.5-3V4Q2 2.8 4.8 3.6Z'],
  E:['#2e7a49','Norse farms in Greenland','Nordische Höfe in Grönland','M-4.8 4.2V-.6L0-4.4L4.8-.6V4.2H1.2V1H-1.2V4.2Z'],
  N:['#14507a','Hunting and voyages','Jagd und Fahrten','M-3.6-4.4H3.6V-.6Q3.6 1 2.9 4.6L1.7.4H-1.7L-2.9 4.6Q-3.6 1-3.6-.6ZM-1.9-2.9V-1.7H-.7V-2.9ZM.7-2.9V-1.7H1.9V-2.9Z'],
  F:['#b07a2e','Old farm sites','Alte Hofstellen','M-4 3.6V-.6L0-3.8L4-.6V3.6Z'],
  X:['#7f8f3a','Summer farms (shielings)','Sommerhöfe (Sel)','M-4.4 3.4L0-3.8L4.4 3.4Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const all=[-33,64,14],iceland=[-18.8,64.9,48],greenland=[-48,62.6,34]
export const periods=[
  [870,929,'Settlement of Iceland','Besiedlung Islands',...iceland],
  [930,984,'Free state and Althing','Freistaat und Althing',...iceland],
  [985,1055,'Greenland and Vinland','Grönland und Vinland',-46,57.5,9.5],
  [1056,1219,'Bishops, monks and sagas','Bischöfe, Mönche und Sagas',...all],
  [1220,1261,'Feuds of the great families','Fehden der großen Familien',...iceland],
  [1262,1349,'Under the king of Norway','Unter Norwegens König',...all],
  [1350,1450,'The end in Greenland','Das Ende in Grönland',...greenland]
]
const places=[
  [['Iceland and Greenland','Island und Grönland'],...all],[['Iceland','Island'],...iceland],[['Þingvellir and the south-west','Þingvellir und der Südwesten'],-21.1,64.2,190],
  [['Borgarfjörður','Borgarfjörður'],-21.5,64.65,320],[['Breiðafjörður','Breiðafjörður'],-22.5,65.1,200],[['Skagafjörður and Hólar','Skagafjörður und Hólar'],-19.3,65.6,300],
  [['Eyjafjörður','Eyjafjörður'],-18.2,65.75,300],[['Mývatn','Mývatn'],-17.15,65.6,600],[['South and Hekla','Süden und Hekla'],-20,63.85,260],
  [['Eastern Settlement','Ostsiedlung'],-45.6,60.85,150],[['Western Settlement','Westsiedlung'],-50.6,64.25,200],[['Norðursetur, the hunting grounds','Norðursetur, die Jagdgründe'],-54,69.5,45]
]
// The land is far larger than a single island, so its sites show earlier. The voyages lie under them.
export const norseMap=islandMap({file:'norse/map',groups,periods,places,wide:8,mended:false,routes:'norse',note:count=>[
  `${count} sites. More appear as you zoom in, the surveyed farms last. Those farms have no dates of their own and come only from districts with a published survey, so empty land does not mean that nobody lived there. In Greenland only the main farms are shown. Courses of voyages and rides are schematic.`,
  `${count} Stätten. Näher heran erscheinen mehr, zuletzt die vermessenen Höfe. Diese Höfe sind nicht einzeln datiert und stammen nur aus Gebieten mit veröffentlichter Vermessung. Leeres Land heißt also nicht, dass dort niemand lebte. In Grönland sind nur die wichtigsten Höfe gezeigt. Fahrten und Ritte sind schematisch.`]})
