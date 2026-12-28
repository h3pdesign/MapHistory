import {park} from './potsdamPark.js'

// All palaces and the park of Potsdam in one landscape. The palaces come from their own files, see region.js; here stand the garden buildings.
// The years are those when the palaces in the picture were finished. since: from when each is there.
/** A sight that shows a palace of the region: its place in the park, the view, the year it needs, and its id. */
const palace=(name,view,id,year)=>[name,...view,year,undefined,id]
export const castle={
  id:'potsdam',region:'potsdam',dem:'potsdam',name:['Potsdam: all palaces and the park','Potsdam: alle Schlösser und der Park'],place:['Germany','Deutschland'],spot:[13.0321,52.4013],zero:31,
  usual:2025,seed:5,reach:160,farthest:4200,haze:.00007,air:['#7fa8d2','#dbe4e8'],sun:[215,42],
  soil:{uGrass:'#586f3b',uDry:'#78854c',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230'},land:(x,z,natural)=>natural,themes:[['A',['Germany','Deutschland']]],cuts:[],
  about:['Every palace stands at its true place and height, 7 kilometres of land from the New Palace to Glienicke in one picture. Ground, waters, ways, trees and houses come from the official survey and OpenStreetMap; the houses around the old town are plain boxes with painted windows. The garden buildings are drawn by hand on measured outlines, after photographs. Some details of them are estimated, such as the backs and which side of the Chinese House is open. The years show when each palace was finished; trees, ways, gardens and town always stand as today.','Jedes Schloss steht an seinem wahren Ort und in seiner wahren Höhe, 7 Kilometer Land vom Neuen Palais bis Glienicke in einem Bild. Gelände, Gewässer, Wege, Bäume und Häuser stammen aus der amtlichen Vermessung und OpenStreetMap, die Häuser rund um die Altstadt sind einfache Körper mit gemalten Fenstern. Die Gartengebäude sind nach Fotografien von Hand auf vermessenen Umrissen gezeichnet. Manches daran ist geschätzt, etwa die Rückseiten und welche Seiten des Chinesischen Hauses offen sind. Die Jahre zeigen, wann jedes Schloss fertig war, Bäume, Wege, Gärten und Stadt stehen immer wie heute da.'],
  // Circles [x, z, radius] without trees, where the survey took a mill, a tower or a statue for one.
  lawns:[[-266,437,9],[-250,393,13],[-278,413,10],[-272,386,7],[244,-317,12],[210,-311,8],[219,-311,8],[-869,-644,10],[-718,-538,8],[-892,82,8],[-906,-110,10],[699,-227,9],[852,-205,10],[455,-950,34],[768,18,14],[762,44,12],...[-44,-22,0,22,44].flatMap(u=>[[611+u,-291-u*.07,8],[249+u,-268,8]])],
  since:{sanssouci:1747,neuespalais:1769,marmorpalais:1793,glienicke:1827,charlottenhof:1829,babelsberg:1849,orangerieschloss:1864,cecilienhof:1917,potsdamtown:1742},
  stages:[
    [1747,['Sanssouci','Sanssouci'],['Frederick the Great has his summer house built above a vineyard on terraces. Below it begins a park with a main avenue that runs dead straight to the west.','Friedrich der Große lässt sein Sommerhaus über einem Weinberg auf Terrassen bauen. Darunter beginnt ein Park mit einer Hauptallee, die schnurgerade nach Westen führt.']],
    [1769,['New Palace','Neues Palais'],['After the Seven Years\' War the king closes the avenue with a palace of more than 200 rooms. The Chinese House, the Neptune Grotto and the first temples stand along the way.','Nach dem Siebenjährigen Krieg schließt der König die Allee mit einem Schloss von über 200 Räumen ab. Am Weg stehen das Chinesische Haus, die Neptungrotte und die ersten Tempel.']],
    [1793,['New Garden','Neuer Garten'],['Frederick William II prefers the lake: the Marble Palace is built on the Heiliger See, with the first large English garden in Prussia.','Friedrich Wilhelm II. zieht es ans Wasser: Am Heiligen See entsteht das Marmorpalais mit dem ersten großen englischen Garten Preußens.']],
    [1849,['Schinkel and Lenné','Schinkel und Lenné'],['Charlottenhof and the Roman Baths, Glienicke, Babelsberg and the Church of Peace: architects and the gardener Peter Joseph Lenné join the parks into one landscape, with views from hill to hill across the Havel.','Charlottenhof und die Römischen Bäder, Glienicke, Babelsberg und die Friedenskirche: Architekten und der Gärtner Peter Joseph Lenné verbinden die Parks zu einer Landschaft mit Blicken von Hügel zu Hügel über die Havel.']],
    [1864,['Orangery Palace','Orangerieschloss'],['Frederick William IV has the largest of the palaces in the park built on the ridge north of the avenue.','Friedrich Wilhelm IV. lässt auf dem Höhenzug nördlich der Allee das längste Schloss des Parks errichten.']],
    [2025,['Today','Heute'],['With Cecilienhof, the last palace of the Hohenzollerns, from 1917. Since 1990 the palaces and parks of Potsdam and Berlin have been a World Heritage Site.','Mit Cecilienhof, dem letzten Schloss der Hohenzollern, von 1917. Seit 1990 gehören die Schlösser und Parks von Potsdam und Berlin zum Welterbe.']]],
  home:[[230,8,-190],152,19,760],mini:{view:[[.3,8,118],10,14,46],foot:1.1},cover:[[360,4,-190],158,21,560],table:[442,-212,135,168],
  sights:[
    palace(['Sanssouci','Schloss Sanssouci'],[[436,11,-263],168,17,230],'sanssouci'),
    palace(['Orangery Palace','Orangerieschloss'],[[-163,24,-428],172,17,230],'orangerieschloss',2025),
    palace(['New Palace','Neues Palais'],[[-1106,11,6],110,15,250],'neuespalais',2025),
    palace(['Charlottenhof','Schloss Charlottenhof'],[[-426,3,630],14,30,95],'charlottenhof',2025),
    [['Main avenue','Hauptallee'],[-690,7,-27.7],86.4,.6,160],
    [['Vineyard and Great Fountain','Weinberg und Große Fontäne'],[442,4,-170],180,11,150],
    [['Chinese House','Chinesisches Haus'],[.3,8,118],10,9,46],
    [['Roman Baths','Römische Bäder'],[-262,3,412],156,13,78],
    [['Church of Peace','Friedenskirche'],[768,10,18],28,14,120],
    [['New Chambers','Neue Kammern'],[246,13,-268],168,12,95],
    [['Historic Mill','Historische Mühle'],[243.9,31,-316.6],195,8,75],
    [['Picture Gallery','Bildergalerie'],[611,15,-287],178,14,95],
    [['Neptune Grotto','Neptungrotte'],[698.8,7,-227],176,8,42],
    [['Belvedere on the Klausberg','Belvedere auf dem Klausberg'],[-868.9,38,-643.9],188,8,62],
    [['Dragon House','Drachenhaus'],[-717.8,24,-537.6],177,15,48],
    [['Temple of Friendship','Freundschaftstempel'],[-892.4,6,82.3],176,8,40],
    [['Temple of Antiquity','Antikentempel'],[-906.6,7,-107],200,28,58],
    [['Ruins on the Ruinenberg','Ruinenberg'],[455,50,-945],217,31,120],
    palace(['Marble Palace','Marmorpalais'],[[2559,8,-1270],72,14,150],'marmorpalais',2025),
    palace(['Cecilienhof','Schloss Cecilienhof'],[[2635,5,-2003],144,24,130],'cecilienhof',2025),
    palace(['Babelsberg','Schloss Babelsberg'],[[4153,29,-702],345,17,170],'babelsberg',2025),
    palace(['Glienicke','Schloss Glienicke'],[[4308,7,-1390],172,14,120],'glienicke',2025),
    palace(['Dutch Quarter','Holländisches Viertel'],[[1925,6,-181],196,26,330],'potsdamtown'),
    palace(['Old Market and St Nicholas','Alter Markt und Nikolaikirche'],[[1965,18,590],160,16,230],'potsdamtown',2025),
    palace(['Brandenburg Gate','Brandenburger Tor'],[[1088,8,194],282,9,75],'potsdamtown',2025),
    [['Across the Havel','Über die Havel'],[3300,6,-1250],78,9,1500]],
  story:[
    ['In 1744 Frederick the Great had a hill outside Potsdam cut into six terraces for vines, and a year later began his summer house above them. Each ruler after him added a palace and a garden, until parks lined both banks of the Havel.','1744 ließ Friedrich der Große einen Hügel vor Potsdam in sechs Terrassen für Wein zerlegen, ein Jahr später begann er darüber sein Sommerhaus. Jeder Herrscher nach ihm fügte ein Schloss und einen Garten hinzu, bis sich an beiden Ufern der Havel Parks reihten.'],
    ['From 1816 Peter Joseph Lenné worked here for half a century. He opened the straight rows of the old garden into meadows and groups of trees and laid sight lines from palace to palace, many of which still work.','Ab 1816 arbeitete Peter Joseph Lenné hier ein halbes Jahrhundert lang. Er löste die geraden Reihen des alten Gartens in Wiesen und Baumgruppen auf und legte Sichtachsen von Schloss zu Schloss, von denen viele bis heute bestehen.']],
  sources:[['Prussian Palaces and Gardens Foundation, Park Sanssouci','https://www.spsg.de/schloesser-gaerten/objekt/park-sanssouci/'],['UNESCO World Heritage List, Palaces and Parks of Potsdam and Berlin','https://whc.unesco.org/en/list/532/'],['GeoBasis-DE/LGB, dl-de/by-2-0, changed','https://geobasis-bb.de/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
  build:(k,ground)=>park(k,ground)
}
