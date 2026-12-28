import {park} from './bergparkPark.js'

// The Hercules, Wilhelmshöhe Palace and the park between them in one landscape. The two castles come from their own files, see region.js; here
// stand the other buildings of the park. since: from when each castle is there.
/** A sight that shows a castle of the region: its place in the park, the view, the year it needs, and its id. */
const palace=(name,view,id,year)=>[name,...view,year,undefined,id]
export const castle={
  id:'bergpark',city:['#kassel-3d?year=1930&at=9.4160,51.3150',['In old Kassel, in 3D','Im alten Kassel, in 3D']],region:'bergpark',dem:'bergpark',name:['Bergpark Wilhelmshöhe: Hercules, palace and park','Bergpark Wilhelmshöhe: Herkules, Schloss und Park'],place:['Kassel, Germany','Kassel, Deutschland'],spot:[9.405,51.315],zero:286,
  usual:2025,seed:5,reach:160,farthest:4200,haze:.00007,air:['#7fa8d2','#dbe4e8'],sun:[160,44],
  soil:{uGrass:'#586f3b',uDry:'#78854c',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230'},land:(x,z,natural)=>natural,themes:[['A',['Germany','Deutschland']]],cuts:[],
  about:['Hercules, palace and all buildings of the park stand at their true place and height. Ground, waters, ways, trees and houses come from the official survey of Hesse and OpenStreetMap; the houses of the town are plain boxes with painted windows. The buildings of the park are drawn by hand on measured outlines, after photographs. Estimated are the front of Pluto\'s Grotto and of the pagoda, the courts of the Löwenburg, and how the rocks of the waterfalls lie. The water always runs here, in the park only during the water games. The years show when each part was finished; trees, ways and town always stand as today.','Herkules, Schloss und alle Bauten des Parks stehen an ihrem wahren Ort und in ihrer wahren Höhe. Gelände, Gewässer, Wege, Bäume und Häuser stammen aus der amtlichen Vermessung Hessens und OpenStreetMap, die Häuser der Stadt sind einfache Körper mit gemalten Fenstern. Die Bauten im Park sind nach Fotografien von Hand auf vermessenen Umrissen gezeichnet. Geschätzt sind die Fronten der Plutogrotte und der Pagode, die Höfe der Löwenburg und die Lage der Felsen an den Wasserfällen. Das Wasser läuft hier immer, im Park nur bei den Wasserspielen. Die Jahre zeigen, wann jeder Teil fertig war, Bäume, Wege und Stadt stehen immer wie heute da.'],
  // Circles [x, z, radius] without trees, where the survey took a wall or a tower for one, and where the water falls.
  lawns:[[258,-188,15],[274,-192,16],[290,-186,16],[304,-186,14],[42,-3,12],[50,-15,14],[20,-55,24],[474,-20,14],[471,-63,8],[186,-299,8],[125,127,8],[131,144,14],[291,26,8],[307,19,14],[296,-81,8],[314,-88,18],[824,371,9],[841,367,14],[62,-28,14],[-198,341,26],[240,395,24],[262,415,26],[262,376,17],[284,398,20],[284,414,16]],
  since:{herkules:1714,wilhelmshoehe:1790},
  stages:[
    [1717,['Hercules and cascade','Herkules und Kaskaden'],['Landgrave Karl crowns the ridge west of Kassel with a castle for a giant. Below it a cascade runs down the slope, only a third of what was planned.','Landgraf Karl krönt den Kamm westlich von Kassel mit einem Riesenschloss. Darunter läuft eine Kaskade den Hang hinab, nur ein Drittel dessen, was geplant war.']],
    [1785,['Gods and philosophers','Götter und Philosophen'],['Under Landgrave Frederick II the slope fills with temples, tombs, hermits\' huts and a Chinese village, and the first Great Fountain leaps.','Unter Landgraf Friedrich II. füllt sich der Hang mit Tempeln, Gräbern, Einsiedlerhütten und einem chinesischen Dorf, und die erste Große Fontäne springt.']],
    [1801,['Ruins and a new palace','Ruinen und ein neues Schloss'],['William IX and his architect Heinrich Christoph Jussow turn the park into a wild landscape: Aqueduct, Devil\'s Bridge and Steinhöfer Waterfall lead the water down, the Löwenburg plays a ruined knight\'s castle, and the new palace closes the axis.','Wilhelm IX. und sein Architekt Heinrich Christoph Jussow machen den Park zur wilden Landschaft: Aquädukt, Teufelsbrücke und Steinhöfer Wasserfall führen das Wasser hinab, die Löwenburg spielt eine verfallene Ritterburg, und das neue Schloss schließt die Achse ab.']],
    [2025,['Today','Heute'],['Since 2013 the park has been a World Heritage Site. On summer Wednesdays and Sundays thousands walk down the hill beside the water.','Seit 2013 gehört der Park zum Welterbe. An Mittwochen und Sonntagen im Sommer wandern Tausende neben dem Wasser den Berg hinab.']]],
  home:[[60,66,-60],84,10,800],mini:{view:[[262,80,398],236,20,120],foot:68},cover:[[420,30,-20],78,9,640],table:[290,-190,90,60],
  sights:[
    palace(['Hercules','Herkules'],[[-826,262,-124],84,6,190],'herkules'),
    palace(['Cascades','Kaskaden'],[[-660,168,-108],82,18,280],'herkules'),
    palace(['Wilhelmshöhe Palace','Schloss Wilhelmshöhe'],[[765,8,2],262,14,210],'wilhelmshoehe',2025),
    [['From the palace to the Hercules','Vom Schloss zum Herkules'],[540,18,-14],94,6,215],
    [['From the Hercules over the city','Vom Herkules über die Stadt'],[-500,232,-105],275,8,292],
    [['Great Fountain','Große Fontäne'],[478,22,-20],98,5,125],
    [['Aqueduct','Aquädukt'],[284,34,-187],108,7,72],
    [['Aqueduct from above','Aquädukt von oben'],[272,42,-190],100,28,88],
    [['Devil\'s Bridge','Teufelsbrücke'],[43,67,-6],40,12,40],
    [['Pluto\'s Grotto','Plutogrotte'],[24,66,-55],88,14,58],
    [['Löwenburg','Löwenburg'],[262,80,398],236,22,120],
    [['Löwenburg from the valley','Löwenburg vom Tal'],[276,78,392],62,19,115],
    [['Jussow Temple','Jussow-Tempel'],[471,12,-60],152,6,46],
    [['Steinhöfer Waterfall','Steinhöfer Wasserfall'],[-196,104,338],30,24,62],
    [['Temple of Mercury','Merkurtempel'],[185.7,65,-299.5],110,10,26],
    [['Hermitage of Socrates','Eremitage des Sokrates'],[125,61.4,127],160,14,24],
    [['Pyramid of Cestius','Cestius-Pyramide'],[290.6,39,26],66,12,26],
    [['Virgil\'s Tomb','Grabmal des Vergil'],[296.5,31.5,-81],70,12,26],
    [['Pagoda of Mulang','Pagode von Mulang'],[823.7,7.5,371.4],78,10,28]],
  story:[
    ['No pump and no motor moves the water in this park. It gathers in ponds behind the ridge and is let down by hand, station by station, from the Hercules to the pond before the palace. Visitors walk beside it and arrive just before the water does.','Keine Pumpe und kein Motor bewegt das Wasser in diesem Park. Es sammelt sich in Teichen hinter dem Kamm und wird von Hand hinabgelassen, Station für Station, vom Herkules bis zum Teich vor dem Schloss. Die Besucher gehen nebenher und sind immer kurz vor dem Wasser da.'],
    ['Three rulers built here within 120 years, each against the taste of the one before: a straight line of water for the glory of the house, then a garden of ideas, then a wilderness made by hand. All three lie one above the other on the same slope.','Drei Herrscher bauten hier in 120 Jahren, jeder gegen den Geschmack des Vorgängers: eine gerade Achse aus Wasser zum Ruhm des Hauses, dann ein Garten der Ideen, dann eine von Hand gemachte Wildnis. Alle drei liegen übereinander am selben Hang.']],
  sources:[['UNESCO World Heritage List, nomination of Bergpark Wilhelmshöhe','https://whc.unesco.org/document/152607'],['City of Kassel, Bergpark water features','https://visit.kassel.de/en/top-10/unesco-world-heritage-bergpark-wilhelmshoehe/water-features/sequence-of-the-water-features'],['Heritage Kassel, Löwenburg','https://www.heritage-kassel.de/en/locations/loewenburg'],['Hessische Verwaltung für Bodenmanagement und Geoinformation','https://gds.hessen.de/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
  build:(k,ground)=>park(k,ground)
}
