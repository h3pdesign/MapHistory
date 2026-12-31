import {begin,free,measured,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'
import {ink as aqueduct} from './aqueducts.js'
import {trail,writeAlong} from './routeLabels.js'
import {soften} from './planEdges.js'
import {cathedrals} from './cathedralPlans.js'
import {softFrame} from './softEdge.js'
import {gates} from './joinRoads.js'
import {around,drawAround,fading,openEdges,openEnds,softGround} from './landscape.js'
import {castlePlans} from './castlePlans.js'
import {normalize} from './historyPanel.js'
import {drawSheet} from './planSheets.js'
import {moments,siege,year as siegeYear} from './dybbol.js'

// Ground plans of ancient cities and sites, drawn over whichever historical map is in use. scripts/plans.py
// builds them from data/plans. A city shows the state of the last visible year. The remains of the other sites
// have no dates. Everything loads once it comes into view.
//   span   first and last year of the plan
//   usual  the year shown while a long period is visible
//   days   the year that is shown day by day, with its moments, see dybbol.js
//   inside the city on whose plan this one lies, drawn there from close up
//   from   the zoom from which it is drawn there, if not that of the churches
//   hides  names of parts of that city which this plan shows in more detail
//   old    earlier names, each until a year
//   led    true if the last earlier name leads in the lists, with that of today behind it, as for the German towns of Prussia
//   region its place in the list of plans, one of `regions`
//   note   what else the caption says
//   straight  walls that run straight from corner to corner, not in a curve
//   relief first and last year in 3D, if it opens there, see src/cityView.js. Such a city also stands in `reliefs` of src/links.js
//   land   colour of the land that covers the coarser sea of the map, if not that of sand
//   steps  the last year of each stage of its development, if the years of its parts do not tell them well
//   wide   true if the plan is so large that it shows from further away, as do its boundaries and the names of its districts
//   also   more buttons within the plan, each a name and a view
// A map that draws some parts of a city itself lists their English names in view.without.
export const regions={italy:['Italy','Italien'],malta:['Malta','Malta'],greece:['Greece and the Adriatic','Griechenland und Adria'],east:['The East','Der Osten'],gulf:['The Gulf','Persischer Golf'],egypt:['Egypt','Ägypten'],mesopotamia:['Mesopotamia','Mesopotamien'],persia:['Persia','Persien'],africa:['North Africa','Nordafrika'],west:['Western Europe','Westeuropa'],north:['Central Europe','Mitteleuropa'],nordic:['Scandinavia','Skandinavien'],eastern:['Eastern Europe','Osteuropa'],maya:['The Maya','Die Maya'],mexico:['Aztecs and central Mexico','Azteken und Zentralmexiko'],inca:['The Inca','Die Inka'],northamerica:['North America','Nordamerika'],siam:['Khmer Empire and Thailand','Khmer-Reich und Thailand'],hansecoast:['Hanseatic towns: the coast','Hansestädte: Küste'],hansesaxony:['Hanseatic towns: Saxony to Silesia','Hansestädte: Sachsen bis Schlesien'],hansewest:['Hanseatic towns: Westphalia and Rhine','Hansestädte: Westfalen und Rhein'],hansenl:['Hanseatic towns: Netherlands and Meuse','Hansestädte: Niederlande und Maas'],monasteries:['Monasteries','Klöster'],loire:['Castles of the Loire','Schlösser der Loire'],castlesDenmark:['Castles of Denmark','Burgen und Schlösser in Dänemark'],castlesRhine:['Castles along the Rhine','Burgen am Rhein'],castlesGermany:['Castles of Germany','Burgen und Schlösser in Deutschland'],castlesFrance:['Castles of France','Burgen und Schlösser in Frankreich'],castlesBritain:['Castles of Britain and Ireland','Burgen und Schlösser der Britischen Inseln'],castlesLow:['Castles of the Low Countries','Burgen und Schlösser der Niederlande und Belgiens'],castlesIberia:['Castles of Spain and Portugal','Burgen und Schlösser in Spanien und Portugal'],castlesItaly:['Castles of Italy','Burgen und Schlösser in Italien'],castlesAlps:['Castles of the Alps','Burgen und Schlösser der Alpenländer'],castlesCentral:['Castles of Central Europe','Burgen und Schlösser in Ostmitteleuropa'],castlesBalkans:['Castles of the Balkans','Burgen auf dem Balkan'],castlesNorth:['Castles of Scandinavia and Finland','Burgen und Schlösser in Schweden, Norwegen und Finnland'],castlesEast:['Castles of the Baltic and Eastern Europe','Burgen und Schlösser im Baltikum und in Osteuropa'],castlesCrusaders:['Castles of the crusades','Burgen der Kreuzzugszeit'],cathedrals:['Gothic churches','Gotische Kirchen'],sites:['Archaeological sites','Archäologische Stätten'],fareast:['East Asia','Ostasien'],india:['India','Indien'],australia:['Australia','Australien']}
// Regions that share one folded part of the list where there are several of them.
const families=[[/^hanse/,['Hanseatic towns','Hansestädte']],[/^(loire|castles)/,['Castles and palaces','Burgen und Schlösser']]]
// These are no cities, or belong together for another reason than their place.
const kinds=/^(hanse|loire|castles|monasteries|cathedrals|sites)/
export const cities=[
  {id:'rome',relief:[-753,640],region:'italy',name:['Rome','Rom'],view:[12.488,41.892,2300],box:[12.44,41.86,12.55,41.93],span:[-753,2026],usual:320},
  {id:'alexandria',region:'egypt',name:['Alexandria','Alexandria'],view:[29.899,31.197,1900],box:[29.84,31.14,29.97,31.23],span:[-331,1477],usual:200},
  {id:'constantinople',region:'east',name:['Istanbul','Istanbul'],old:[[330,'Byzantium','Byzantion'],[1930,'Constantinople','Konstantinopel']],view:[28.953,41.013,1900],box:[28.9,40.98,29.01,41.05],span:[-657,2026],usual:565},
  {id:'hattusa',region:'east',name:['Hattusa','Hattuša'],note:['course of the city wall partly approximate','Verlauf der Stadtmauer teils ungefähr'],view:[34.6165,40.0137,5200],box:[34.595,39.995,34.645,40.035],span:[-2000,-550],usual:-1230,also:[['Hattusa: Great Temple','Hattuša: Großer Tempel',34.6155,40.0197,20000],['Hattusa: royal citadel','Hattuša: Königsburg',34.6193,40.0160,18000],['Hattusa: temple quarter','Hattuša: Tempelviertel',34.6178,40.0083,14000],['Yazılıkaya','Yazılıkaya',34.6325,40.0253,30000]]},
  {id:'babylon',region:'mesopotamia',name:['Babylon','Babylon'],view:[44.426,32.541,1700],box:[44.4,32.51,44.46,32.58],span:[-1894,100],usual:-540,also:[['Palace and Ishtar Gate of Babylon','Palast und Ischtar-Tor von Babylon',44.4215,32.5432,20000],['Tower and temple of Marduk','Turm und Tempel des Marduk',44.4220,32.5352,14000]]},
  {id:'persepolis',region:'persia',name:['Persepolis','Persepolis'],view:[52.8904,29.9350,11000],box:[52.86,29.92,52.92,29.995],span:[-518,640],usual:-331,also:[['Naqsh-e Rostam','Naqsch-e Rostam',52.8746,29.9889,26000]]},
  {id:'ur',region:'mesopotamia',name:['Ur','Ur'],view:[46.1052,30.9612,7500],box:[46.08,30.94,46.125,30.98],span:[-3800,-400],usual:-1850,also:[['Precinct of Ur','Heiliger Bezirk von Ur',46.1042,30.9622,18000]]},
  {id:'uruk',region:'mesopotamia',name:['Uruk','Uruk'],view:[45.6395,31.324,3300],box:[45.61,31.3,45.67,31.35],span:[-4000,630],usual:-3320,also:[['Eanna and the White Temple','Eanna und Weißer Tempel',45.6378,31.3238,14000]]},
  {id:'eridu',region:'mesopotamia',name:['Eridu','Eridu'],note:['early temples and palace placed roughly','frühe Tempel und Palast nur ungefähr platziert'],view:[45.9962,30.8175,9000],box:[45.98,30.805,46.015,30.835],span:[-5400,-1740],usual:-2050},
  {id:'nippur',region:'mesopotamia',name:['Nippur','Nippur'],view:[45.23,32.1255,4300],box:[45.21,32.11,45.25,32.14],span:[-5000,800],usual:-1250},
  {id:'girsu',region:'mesopotamia',name:['Girsu','Girsu'],note:['positions to within some tens of metres','Lage auf einige zehn Meter genau'],view:[46.178,31.562,6000],box:[46.155,31.54,46.2,31.585],span:[-4500,-120],usual:-2090,also:[['Palace of Adad-nadin-ahhe (around 200 BCE)','Palast des Adad-nadin-ahhe (um 200 v. Chr.)',46.175,31.56375,60000]]},
  {id:'lagash',region:'mesopotamia',name:['Lagash','Lagasch'],note:['positions to within about 20 metres','Lage auf etwa 20 Meter genau'],view:[46.4095,31.4165,3000],box:[46.38,31.39,46.435,31.445],span:[-3000,-1700],usual:-2400,also:[['City wall and gate','Stadtmauer und Tor',46.4081,31.4043,30000],['Offices of about 2800 BCE','Amtsräume um 2800 v. Chr.',46.4046,31.4132,60000]]},
  {id:'mari',region:'mesopotamia',name:['Mari','Mari'],view:[40.8915,34.551,4500],box:[40.87,34.53,40.915,34.57],span:[-2900,-100],usual:-1775,also:[['Palace of Mari','Palast von Mari',40.8888,34.5508,14000]]},
  {id:'assur',region:'mesopotamia',name:['Assur','Assur'],view:[43.2595,35.4565,5000],box:[43.235,35.44,43.28,35.475],span:[-2600,250],usual:-650},
  {id:'nineveh',region:'mesopotamia',name:['Nineveh','Ninive'],view:[43.159,36.357,1900],box:[43.12,36.32,43.2,36.395],span:[-6000,640],usual:-640,also:[['Kuyunjik','Kujundschik',43.1521,36.3592,10000]]},
  {id:'nimrud',region:'mesopotamia',name:['Nimrud (Kalhu)','Nimrud (Kalchu)'],view:[43.3365,36.102,3300],box:[43.31,36.08,43.365,36.12],span:[-1800,-150],usual:-670,also:[['Citadel of Nimrud','Zitadelle von Nimrud',43.3288,36.0985,11000]]},
  {id:'khorsabad',region:'mesopotamia',name:['Khorsabad (Dur-Sharrukin)','Khorsabad (Dur-Scharrukin)'],view:[43.2345,36.5035,3500],box:[43.21,36.48,43.26,36.525],span:[-717,-612],usual:-706,also:[['Citadel of Khorsabad','Zitadelle von Khorsabad',43.2289,36.5088,13000]]},
  {id:'hatra',region:'mesopotamia',name:['Hatra','Hatra'],view:[42.7175,35.5876,6000],box:[42.700,35.570,42.735,35.605],span:[-50,241],usual:200,also:[['Sanctuary and Great Iwans','Heiligtum und Große Iwane',42.7168,35.5882,22000]]},
  {id:'arkaim',region:'sites',name:['Arkaim','Arkaim'],note:['rebuilt from its measurements, houses alike','nach den Maßen rekonstruiert, Häuser gleichförmig'],view:[59.5715,52.6493,40000],box:[59.56,52.643,59.583,52.656],span:[-2000,2026],usual:-1850},
  {id:'biskupin',region:'sites',name:['Biskupin','Biskupin'],note:['rebuilt from its measurements after the excavated rows','nach den Maßen der Grabung rekonstruiert'],view:[17.7446,52.7887,26000],box:[17.722,52.781,17.755,52.797],span:[-730,2026],usual:-700},
  {id:'poemmelte',region:'sites',name:['Pömmelte','Pömmelte'],note:['number of posts and pits estimated','Zahl der Pfosten und Gruben geschätzt'],view:[11.7997,51.9971,52000],box:[11.785,51.99,11.812,52.003],span:[-2320,2026],usual:-2200},
  {id:'gla',region:'sites',name:['Gla','Gla'],note:['buildings inside placed roughly','Bauten im Inneren nur ungefähr platziert'],view:[23.1828,38.4836,11000],box:[23.16,38.472,23.205,38.495],span:[-1300,2026],usual:-1250},
  {id:'caral',region:'sites',name:['Caral','Caral'],view:[-77.5212,-10.8925,14000],box:[-77.532,-10.902,-77.51,-10.883],span:[-3000,2026],usual:-2500},
  {id:'tiwanaku',region:'sites',name:['Tiwanaku','Tiwanaku'],note:['Akapana and Pumapunku simplified','Akapana und Pumapunku vereinfacht'],view:[-68.6732,-16.5556,14000],box:[-68.692,-16.567,-68.66,-16.543],span:[500,2026],usual:800},
  {id:'greatzimbabwe',region:'sites',name:['Great Zimbabwe','Groß-Simbabwe'],note:['hill walls only in part, houses as examples','Mauern auf dem Berg nur zum Teil, Häuser als Beispiele'],view:[30.934,-20.2712,14000],box:[30.922,-20.283,30.947,-20.26],span:[1100,2026],usual:1400},
  {id:'sigiriya',region:'sites',name:['Sigiriya','Sigiriya'],view:[80.7575,7.9565,9500],box:[80.743,7.945,80.772,7.968],span:[-200,2026],usual:490},
  {id:'prambanan',region:'sites',name:['Prambanan and Sewu','Prambanan und Sewu'],view:[110.4918,-7.7486,8500],box:[110.482,-7.762,110.501,-7.737],span:[782,2026],usual:900},
  {id:'borobudur',region:'sites',name:['Borobudur','Borobudur'],view:[110.2038,-7.6079,42000],box:[110.194,-7.617,110.213,-7.599],span:[800,2026],usual:850},
  {id:'hierapolis',region:'sites',name:['Hierapolis','Hierapolis'],note:['streets only in part','Straßen nur zum Teil'],view:[29.1262,37.9268,9000],box:[29.115,37.917,29.137,37.938],span:[-190,2026],usual:450},
  {id:'dougga',region:'sites',name:['Dougga','Dougga'],note:['most houses missing','die meisten Häuser fehlen'],view:[9.2187,36.4231,15000],box:[9.211,36.417,9.226,36.429],span:[-200,2026],usual:270},
  {id:'laquemada',region:'sites',name:['La Quemada','La Quemada'],note:['most terraces missing','die meisten Terrassen fehlen'],view:[-102.8218,22.4585,14000],box:[-102.83,22.45,-102.815,22.468],span:[500,2026],usual:750},
  {id:'pikillacta',region:'sites',straight:true,name:['Pikillacta','Pikillacta'],view:[-71.7175,-13.6122,16000],box:[-71.728,-13.621,-71.708,-13.605],span:[600,2026],usual:700},
  {id:'silchester',region:'sites',straight:true,name:['Silchester','Silchester'],note:['streets and houses not surveyed','Straßen und Häuser nicht vermessen'],view:[-1.082,51.3573,13000],box:[-1.094,51.35,-1.07,51.363],span:[-50,2026],usual:300},
  {id:'jiaohe',region:'sites',name:['Jiaohe','Jiaohe'],note:['streets simplified, houses missing','Straßen vereinfacht, Häuser fehlen'],view:[89.0625,42.9525,9000],box:[89.05,42.942,89.078,42.962],span:[-108,2026],usual:800},
  {id:'eketorp',region:'sites',name:['Eketorp','Eketorp'],note:['houses as rebuilt','Häuser nach dem Wiederaufbau'],view:[16.4861,56.2956,110000],box:[16.482,56.2935,16.49,56.298],span:[300,2026],usual:500},
  {id:'dunaonghasa',region:'sites',name:['Dún Aonghasa','Dún Aonghasa'],view:[-9.7666,53.1259,45000],box:[-9.773,53.1225,-9.761,53.13],span:[-1300,2026],usual:-500},
  {id:'borsippa',region:'mesopotamia',name:['Borsippa','Borsippa'],view:[44.3425,32.3920,5000],box:[44.325,32.375,44.365,32.405],span:[-1800,100],usual:-560,also:[['Temple of Nabu and ziggurat','Tempel des Nabu und Zikkurat',44.3418,32.3921,26000]]},
  {id:'ctesiphon',region:'mesopotamia',name:['Ctesiphon and Seleucia','Ktesiphon und Seleukia'],view:[44.552,33.0965,1500],box:[44.49,33.05,44.61,33.13],span:[-305,800],usual:560,also:[['Arch of Khosrow','Bogen des Chosrau',44.5809,33.0937,40000]]},
  {id:'kish',region:'mesopotamia',name:['Kish','Kisch'],note:['mounds and temples to within about 40 metres','Hügel und Tempel auf etwa 40 Meter genau'],view:[44.594,32.547,3200],box:[44.565,32.525,44.625,32.565],span:[-3000,650],usual:-2500,also:[['Palace A','Palast A',44.6042,32.5377,30000]]},
  {id:'sippar',region:'mesopotamia',name:['Sippar','Sippar'],note:['walls and temple to within about 60 metres','Mauern und Tempel auf etwa 60 Meter genau'],view:[44.2555,33.06,6500],box:[44.24,33.045,44.27,33.075],span:[-3000,-150],usual:-1750},
  {id:'ebla',region:'mesopotamia',name:['Ebla','Ebla'],note:['walls to within about 20 metres, palaces without outline','Wälle auf etwa 20 Meter genau, Paläste ohne Umriss'],view:[36.7984,35.7992,8000],box:[36.785,35.785,36.812,35.812],span:[-2700,-1600],usual:-2350,also:[['Red Temple','Roter Tempel',36.798,35.7985,60000]]},
  {id:'eshnunna',region:'mesopotamia',name:['Eshnunna (Tell Asmar)','Eschnunna (Tell Asmar)'],view:[44.7287,33.4838,9000],box:[44.71,33.47,44.75,33.50],span:[-3000,-1700],usual:-1800,also:[['Palace of Eshnunna','Palast von Eschnunna',44.7285,33.4848,26000],['Temple of Abu','Tempel des Abu',44.7268,33.48705,40000]]},
  {id:'tutub',region:'mesopotamia',name:['Tutub (Khafajah)','Tutub (Chafadschi)'],view:[44.5542,33.3526,5500],box:[44.535,33.335,44.57,33.37],span:[-3000,-1600],usual:-2600,also:[['Temple Oval of Khafajah','Ovaler Tempel von Chafadschi',44.5554,33.3547,26000],['Temple of Sin and houses','Tempel des Sin und Häuser',44.5562,33.3552,36000]]},
  {id:'nerebtum',region:'mesopotamia',name:['Nerebtum (Ishchali)','Nerebtum (Ischtschali)'],view:[44.5829,33.3038,13000],box:[44.57,33.29,44.60,33.315],span:[-1950,-1700],usual:-1800},
  {id:'syracuse',region:'italy',name:['Syracuse','Syrakus'],view:[15.279,37.072,2300],box:[15.2,37.03,15.32,37.12],span:[-733,878],usual:-215},
  {id:'akragas',region:'italy',name:['Akragas (Agrigento)','Akragas (Agrigent)'],view:[13.5895,37.2965,2900],box:[13.56,37.275,13.62,37.33],span:[-580,700],usual:-420},
  {id:'selinous',region:'italy',name:['Selinous (Selinunte)','Selinus (Selinunt)'],view:[12.8265,37.5868,7000],box:[12.8,37.57,12.85,37.605],span:[-650,600],usual:-420},
  {id:'poseidonia',straight:true,region:'italy',name:['Paestum (Poseidonia)','Paestum (Poseidonia)'],old:[[-273,'Poseidonia','Poseidonia']],view:[15.0045,40.422,6000],box:[14.98,40.41,15.02,40.435],span:[-600,600],usual:-450},
  {id:'metapontion',region:'italy',name:['Metapontion','Metapont'],view:[16.8222,40.3815,4200],box:[16.79,40.36,16.85,40.42],span:[-630,300],usual:-450},
  {id:'taras',region:'italy',name:['Tarentum (Taras)','Tarent (Taras)'],old:[[-209,'Taras','Taras']],view:[17.243,40.474,3200],box:[17.2,40.45,17.33,40.51],span:[-706,600],usual:-350},
  {id:'kroton',region:'italy',name:['Kroton','Kroton'],view:[17.121,39.081,2600],box:[17.09,39.02,17.21,39.1],span:[-710,600],usual:-480},
  {id:'sybaris',region:'italy',name:['Sybaris (Thourioi, Copia)','Sybaris (Thurioi, Copia)'],old:[[-510,'Sybaris','Sybaris'],[-193,'Thourioi','Thurioi']],view:[16.4925,39.717,3600],box:[16.46,39.7,16.52,39.74],span:[-720,600],usual:-420},
  {id:'lokroi',region:'italy',name:['Lokroi Epizephyrioi','Lokroi Epizephyrioi'],view:[16.232,38.2125,3000],box:[16.2,38.19,16.27,38.235],span:[-680,700],usual:-400},
  {id:'rhegion',region:'italy',name:['Rhegion','Rhegion'],view:[15.647,38.109,3200],box:[15.62,38.09,15.67,38.13],span:[-730,600],usual:-400},
  {id:'kyme',region:'italy',name:['Cumae (Kyme)','Cumae (Kyme)'],old:[[-338,'Kyme','Kyme']],view:[14.056,40.8477,3800],box:[14.035,40.83,14.075,40.86],span:[-740,600],usual:-450},
  {id:'elea',region:'italy',name:['Velia (Elea)','Velia (Elea)'],old:[[-290,'Elea','Elea']],view:[15.159,40.1605,4400],box:[15.14,40.145,15.175,40.17],span:[-540,600],usual:-300},
  {id:'gela',region:'italy',name:['Gela','Gela'],view:[14.243,37.0665,2800],box:[14.2,37.04,14.28,37.09],span:[-689,-250],usual:-320},
  {id:'olympia',region:'greece',name:['Olympia','Olympia'],view:[21.6312,37.6384,13000],box:[21.61,37.63,21.645,37.65],span:[-800,600],usual:-150},
  {id:'delphi',region:'greece',name:['Delphi','Delphi'],view:[22.5025,38.4815,9000],box:[22.49,38.475,22.515,38.49],span:[-650,600],usual:-150},
  {id:'carthage',region:'africa',name:['Carthage','Karthago'],view:[10.3255,36.8495,3000],box:[10.29,36.83,10.36,36.88],span:[-760,698],usual:-150},
  {id:'neapolis',region:'italy',name:['Naples','Neapel'],old:[[-470,'Parthenope','Parthenope'],[800,'Neapolis','Neapolis']],view:[14.2555,40.846,3600],box:[14.199,40.817,14.305,40.879],span:[-650,2026],usual:200},
  {id:'timgad',region:'africa',name:['Timgad','Timgad'],view:[6.4676,35.4845,8500],box:[6.445,35.468,6.495,35.502],span:[100,700],usual:200},
  {id:'pompeii',region:'italy',name:['Pompeii','Pompeji'],view:[14.4875,40.7508,7000],box:[14.46,40.735,14.515,40.768],span:[-600,79],usual:79},
  {id:'herculaneum',region:'italy',name:['Herculaneum','Herculaneum'],view:[14.347,40.8066,15000],box:[14.335,40.795,14.362,40.816],span:[-400,79],usual:79},
  {id:'marseille',region:'west',name:['Marseille','Marseille'],old:[[-49,'Massalia','Massalia'],[600,'Massilia','Massilia']],view:[5.3700,43.2975,4600],box:[5.335,43.275,5.415,43.32],span:[-600,2026],usual:-150},
  {id:'cartagena',region:'west',name:['Cartagena','Cartagena'],old:[[-209,'Qart Hadasht (New Carthage)','Qart Hadascht (Neukarthago)'],[625,'Carthago Nova','Carthago Nova']],view:[-0.9835,37.6035,4300],box:[-1.015,37.58,-0.955,37.63],span:[-228,2026],usual:100},
  {id:'troy',region:'greece',name:['Troy','Troja'],old:[[-2350,'Troy I','Troja I'],[-2250,'Troy II','Troja II'],[-1700,'Troy III–V','Troja III–V'],[-1300,'Troy VI','Troja VI'],[-1180,'Troy VIIa','Troja VIIa'],[-950,'Troy VIIb','Troja VIIb'],[-700,'Troy, deserted','Troja, verlassen'],[-330,'Ilion (early Troy VIII)','Ilion (frühes Troja VIII)'],[-85,'Ilion (Troy VIII)','Ilion (Troja VIII)'],[501,'Ilium (Troy IX)','Ilium (Troja IX)']],note:['Trojan War: link to Homer debated','Trojanischer Krieg: Bezug zu Homer umstritten'],view:[26.2402,39.9550,9500],box:[26.15,39.935,26.29,40.02],span:[-2950,500],usual:-1250,also:[['Troy: citadel','Troja: Burg',26.2385,39.9574,16000],['Troy: old bay','Troja: alte Bucht',26.2150,39.9730,2100]]},
  {id:'knossos',region:'greece',name:['Knossos','Knossos'],note:['town and outer houses placed roughly','Stadt und äußere Häuser nur ungefähr platziert'],view:[25.1628,35.2979,56000],box:[25.145,35.285,25.18,35.312],span:[-3000,-1200],usual:-1500},
  {id:'phaistos',region:'greece',name:['Phaistos','Phaistos'],view:[24.8143,35.0513,78000],box:[24.78,35.04,24.83,35.07],span:[-3000,-1100],usual:-1500,also:[['Hagia Triada','Hagia Triada',24.7934,35.0593,78000]]},
  {id:'malia',region:'greece',name:['Malia','Malia'],view:[25.4925,35.2934,52000],box:[25.47,35.28,25.51,35.305],span:[-2600,-1200],usual:-1500},
  {id:'zakros',region:'greece',name:['Zakros','Zakros'],note:['palace only partly surveyed','Palast nur teilweise vermessen'],view:[26.2611,35.0981,90000],box:[26.245,35.088,26.275,35.108],span:[-1900,-1200],usual:-1500},
  {id:'akrotiri',region:'greece',name:['Akrotiri','Akrotiri'],note:['houses placed roughly from a description','Häuser nach einer Beschreibung ungefähr platziert'],view:[25.4035,36.3518,68000],box:[25.39,36.342,25.418,36.362],span:[-3000,-1601],usual:-1620},
  {id:'tarragona',region:'west',name:['Tarragona (Tarraco)','Tarragona (Tarraco)'],view:[1.2530,41.1160,4300],box:[1.225,41.095,1.285,41.135],span:[-500,713],usual:150},
  {id:'merida',region:'west',name:['Mérida (Emerita Augusta)','Mérida (Emerita Augusta)'],view:[-6.3420,38.9160,4300],box:[-6.38,38.89,-6.305,38.945],span:[-25,713],usual:120},
  {id:'arles',region:'west',name:['Arles (Arelate)','Arles (Arelate)'],view:[4.6270,43.6765,4600],box:[4.605,43.66,4.655,43.7],span:[-550,600],usual:320},
  {id:'nimes',region:'west',name:['Nîmes (Nemausus)','Nîmes (Nemausus)'],view:[4.3550,43.8380,4600],box:[4.33,43.815,4.385,43.86],span:[-120,600],usual:120},
  {id:'lyon',region:'west',name:['Lyon (Lugdunum)','Lyon (Lugdunum)'],view:[4.8250,45.7610,4000],box:[4.78,45.73,4.86,45.79],span:[-43,700],usual:180},
  {id:'aquincum',region:'north',name:['Aquincum (Budapest)','Aquincum (Budapest)'],view:[19.0450,47.5500,2300],box:[19.02,47.5,19.08,47.59],span:[89,430],usual:200},
  {id:'carnuntum',region:'north',name:['Carnuntum','Carnuntum'],view:[16.8700,48.1160,2500],box:[16.82,48.09,16.93,48.135],span:[50,430],usual:200},
  {id:'cologne',region:'north',name:['Cologne','Köln'],old:[[450,'Colonia Agrippina','Colonia Agrippina']],view:[6.955,50.937,3000],box:[6.897,50.907,7.017,50.969],span:[-19,2026],usual:320},
  {id:'trier',region:'north',name:['Trier (Augusta Treverorum)','Trier (Augusta Treverorum)'],view:[6.6400,49.7520,4200],box:[6.61,49.73,6.675,49.78],span:[-30,880],usual:330},
  {id:'split',region:'greece',name:['Split and Salona','Split und Salona'],view:[16.4620,43.5250,2300],box:[16.42,43.495,16.51,43.55],span:[-150,800],usual:310},
  {id:'ravenna',region:'italy',name:['Ravenna','Ravenna'],view:[12.2020,44.4180,4200],box:[12.16,44.365,12.26,44.445],span:[-200,750],usual:549},
  {id:'aquileia',region:'italy',name:['Aquileia','Aquileia'],view:[13.3670,45.7720,4800],box:[13.34,45.745,13.4,45.795],span:[-181,600],usual:320},
  {id:'milan',region:'italy',name:['Milan','Mailand'],old:[[600,'Mediolanum','Mediolanum']],view:[9.188,45.464,3000],box:[9.134,45.431,9.242,45.499],span:[-400,2026],usual:390},
  {id:'caesarea',region:'east',name:['Caesarea Maritima','Caesarea Maritima'],view:[34.8925,32.5005,4500],box:[34.875,32.47,34.925,32.53],span:[-30,1291],usual:200},
  {id:'gerasa',region:'east',name:['Gerasa (Jerash)','Gerasa (Dscherasch)'],view:[35.8925,32.2800,5500],box:[35.87,32.26,35.915,32.3],span:[-170,750],usual:200},
  {id:'palmyra',region:'east',name:['Palmyra','Palmyra'],view:[38.2670,34.5515,5000],box:[38.23,34.53,38.3,34.575],span:[-200,650],usual:260},
  {id:'jerusalem',region:'east',name:['Jerusalem','Jerusalem'],old:[[70,'Jerusalem (Hierosolyma)','Jerusalem (Hierosolyma)'],[637,'Aelia Capitolina','Aelia Capitolina']],view:[35.2322,31.7770,6500],box:[35.21,31.76,35.25,31.79],span:[-20,1541],usual:1180},
  {id:'acre',region:'east',name:['Acre','Akkon'],view:[35.0720,32.9230,5200],box:[35.055,32.91,35.095,32.935],span:[1000,1291],usual:1250},
  {id:'tyre',region:'east',name:['Tyre','Tyros'],view:[35.1990,33.2710,5000],box:[35.18,33.26,35.22,33.285],span:[1000,1291],usual:1187},
  {id:'tripoli',region:'east',name:['Tripoli','Tripolis'],view:[35.8280,34.4430,2600],box:[35.8,34.42,35.86,34.465],span:[1000,1516],usual:1200,also:[['Tripoli: castle and new town','Tripolis: Burg und neue Stadt',35.8435,34.4348,8500]]},
  {id:'jaffa',region:'east',name:['Jaffa','Jaffa'],view:[34.7520,32.0540,11000],box:[34.74,32.04,34.765,32.065],span:[1000,1291],usual:1253},
  {id:'ascalon',region:'east',name:['Ascalon','Askalon'],view:[34.5470,31.6640,6000],box:[34.535,31.65,34.57,31.68],span:[1000,1291],usual:1160},
  {id:'krak',region:'east',name:['Krak des Chevaliers','Krak des Chevaliers'],view:[36.2947,34.7570,45000],box:[36.28,34.745,36.305,34.768],span:[1031,1500],usual:1260},
  {id:'cluny',region:'monasteries',name:['Cluny Abbey','Abtei Cluny'],view:[4.6594,46.4346,44000],box:[4.648,46.427,4.67,46.442],span:[910,2026],usual:1140},
  {id:'clairvaux',region:'monasteries',name:['Clairvaux Abbey','Abtei Clairvaux'],note:['place of the medieval church inferred','Lage der mittelalterlichen Kirche erschlossen'],view:[4.7884,48.147,33000],box:[4.777,48.139,4.8,48.155],span:[1115,2026],usual:1780},
  {id:'fontenay',region:'monasteries',name:['Fontenay Abbey','Abtei Fontenay'],view:[4.3891,47.6397,77000],box:[4.38,47.633,4.398,47.645],span:[1118,2026],usual:1250},
  {id:'montsaintmichel',region:'monasteries',name:['Mont-Saint-Michel','Mont-Saint-Michel'],view:[-1.5112,48.6358,50000],box:[-1.522,48.629,-1.501,48.643],span:[708,2026],usual:1450},
  {id:'saintgall',region:'monasteries',name:['Saint Gall','Sankt Gallen'],view:[9.377,47.4235,50000],box:[9.366,47.416,9.389,47.431],span:[612,2026],usual:1780},
  {id:'maulbronn',region:'monasteries',name:['Maulbronn Monastery','Kloster Maulbronn'],view:[8.8126,49.0011,56000],box:[8.803,48.994,8.824,49.008],span:[1147,2026],usual:1530},
  {id:'wienhausen',region:'monasteries',name:['Wienhausen Abbey','Kloster Wienhausen'],view:[10.1855,52.5809,65000],box:[10.174,52.574,10.197,52.588],span:[1229,2026],usual:1750},
  {id:'lorsch',region:'monasteries',name:['Lorsch','Lorsch'],note:['church and cloister drawn after their size','Kirche und Klausur nach ihrer Größe gezeichnet'],view:[8.5695,49.6536,56000],box:[8.555,49.645,8.582,49.662],span:[767,2026],usual:1150},
  {id:'corvey',region:'monasteries',name:['Corvey','Corvey'],view:[9.4097,51.7783,37000],box:[9.396,51.77,9.424,51.787],span:[822,2026],usual:1750},
  {id:'melk',region:'monasteries',name:['Melk Abbey','Stift Melk'],view:[15.3326,48.2285,44000],box:[15.322,48.22,15.346,48.236],span:[985,2026],usual:1750},
  {id:'montecassino',region:'monasteries',name:['Monte Cassino','Monte Cassino'],view:[13.8138,41.4908,65000],box:[13.804,41.482,13.824,41.498],span:[529,2026],usual:1100},
  {id:'escorial',region:'monasteries',name:['El Escorial','El Escorial'],view:[-4.1478,40.5889,37000],box:[-4.159,40.581,-4.136,40.598],span:[1563,2026],usual:1650},
  {id:'fountains',region:'monasteries',name:['Fountains Abbey','Fountains Abbey'],view:[-1.5814,54.1096,60000],box:[-1.596,54.101,-1.566,54.119],span:[1132,2026],usual:1530},
  {id:'sinai',region:'monasteries',name:['Saint Catherine’s · Sinai','Katharinenkloster · Sinai'],view:[33.9758,28.5561,94000],box:[33.967,28.548,33.985,28.564],span:[330,2026],usual:900},
  {id:'lavra',region:'monasteries',name:['Great Lavra','Große Lavra'],view:[24.3828,40.1708,77000],box:[24.374,40.164,24.392,40.178],span:[963,2026],usual:1600},
  {id:'meteora',region:'monasteries',name:['Meteora','Meteora'],also:[['Great Meteoron and Varlaam','Großes Meteoron und Varlaam',21.6278,39.7257,32000],['Roussanou','Roussanou',21.6318,39.7216,60000],['Holy Trinity','Dreifaltigkeit',21.6355,39.7133,60000],['Saint Stephen','St. Stephan',21.6386,39.7092,50000]],view:[21.63,39.718,9000],box:[21.61,39.706,21.65,39.737],span:[1050,2026],usual:1600},
  {id:'rila',region:'monasteries',name:['Rila Monastery','Kloster Rila'],view:[23.3401,42.1335,106000],box:[23.331,42.126,23.35,42.14],span:[1335,2026],usual:1850},
  {id:'citeaux',region:'monasteries',name:['Cîteaux Abbey','Abtei Cîteaux'],note:['place of the medieval church inferred','Lage der mittelalterlichen Kirche erschlossen'],view:[5.0932,47.1277,44000],box:[5.077,47.12,5.1,47.135],span:[1098,2026],usual:1250},
  {id:'chartreuse',region:'monasteries',name:['Grande Chartreuse','Grande Chartreuse'],view:[5.7934,45.3635,47000],box:[5.783,45.356,5.805,45.371],span:[1133,2026],usual:1750},
  {id:'fontevraud',region:'monasteries',name:['Fontevraud Abbey','Abtei Fontevraud'],view:[0.0519,47.1812,53000],box:[0.043,47.175,0.061,47.187],span:[1101,2026],usual:1600},
  {id:'subiaco',region:'monasteries',name:['Subiaco','Subiaco'],also:[['Saint Scholastica','Heilige Scholastika',13.1104,41.9186,80000],['Holy Cave','Heilige Höhle',13.1184,41.9169,100000]],view:[13.114,41.9178,27000],box:[13.104,41.908,13.128,41.926],span:[60,2026],usual:1500},
  {id:'assisi',region:'monasteries',name:['Assisi','Assisi'],view:[12.6052,43.0748,56000],box:[12.595,43.067,12.616,43.083],span:[1228,2026],usual:1500},
  {id:'reichenau',region:'monasteries',name:['Reichenau','Reichenau'],view:[9.0624,47.699,65000],box:[9.029,47.676,9.096,47.721],span:[724,2026],usual:1050},
  {id:'fulda',region:'monasteries',name:['Fulda','Fulda'],view:[9.6722,50.5541,42000],box:[9.658,50.545,9.685,50.563],span:[744,2026],usual:1750},
  {id:'marialaach',region:'monasteries',name:['Maria Laach','Maria Laach'],view:[7.2522,50.4022,50000],box:[7.24,50.394,7.264,50.41],span:[1093,2026],usual:1250},
  {id:'eberbach',region:'monasteries',name:['Eberbach Abbey','Kloster Eberbach'],view:[8.0465,50.0436,56000],box:[8.036,50.036,8.058,50.05],span:[1136,2026],usual:1500},
  {id:'einsiedeln',region:'monasteries',name:['Einsiedeln','Einsiedeln'],view:[8.7521,47.1268,53000],box:[8.74,47.119,8.763,47.134],span:[835,2026],usual:1770},
  {id:'heiligenkreuz',region:'monasteries',name:['Heiligenkreuz Abbey','Stift Heiligenkreuz'],view:[16.1311,48.0553,56000],box:[16.12,48.048,16.141,48.062],span:[1133,2026],usual:1750},
  {id:'poblet',region:'monasteries',name:['Poblet','Poblet'],view:[1.0824,41.3807,50000],box:[1.073,41.374,1.092,41.388],span:[1151,2026],usual:1500},
  {id:'guadalupe',region:'monasteries',name:['Guadalupe','Guadalupe'],view:[-5.3275,39.4531,77000],box:[-5.335,39.447,-5.32,39.459],span:[1340,2026],usual:1700},
  {id:'alcobaca',region:'monasteries',name:['Alcobaça','Alcobaça'],view:[-8.9796,39.5486,60000],box:[-8.989,39.541,-8.971,39.555],span:[1178,2026],usual:1760},
  {id:'batalha',region:'monasteries',name:['Batalha','Batalha'],view:[-8.826,39.6594,70000],box:[-8.834,39.653,-8.818,39.665],span:[1386,2026],usual:1520},
  {id:'tomar',region:'monasteries',name:['Tomar','Tomar'],view:[-8.4188,39.6035,56000],box:[-8.429,39.596,-8.409,39.611],span:[1160,2026],usual:1600},
  {id:'certosapavia',region:'monasteries',name:['Certosa di Pavia','Certosa di Pavia'],view:[9.1474,45.2566,44000],box:[9.135,45.248,9.159,45.266],span:[1396,2026],usual:1500},
  {id:'montserrat',region:'monasteries',name:['Montserrat','Montserrat'],view:[1.8375,41.5935,65000],box:[1.826,41.585,1.849,41.602],span:[1025,2026],usual:1800},
  {id:'ottobeuren',region:'monasteries',name:['Ottobeuren','Ottobeuren'],view:[10.2985,47.9408,47000],box:[10.289,47.934,10.309,47.948],span:[764,2026],usual:1770},
  {id:'weingarten',region:'monasteries',name:['Weingarten','Weingarten'],view:[9.6442,47.8091,60000],box:[9.634,47.802,9.654,47.816],span:[1056,2026],usual:1750},
  {id:'hirsau',region:'monasteries',name:['Hirsau','Hirsau'],view:[8.7317,48.7379,70000],box:[8.721,48.73,8.741,48.744],span:[1082,2026],usual:1600},
  {id:'rievaulx',region:'monasteries',name:['Rievaulx Abbey','Rievaulx'],view:[-1.1167,54.2576,73000],box:[-1.128,54.251,-1.104,54.265],span:[1132,2026],usual:1300},
  {id:'tintern',region:'monasteries',name:['Tintern Abbey','Tintern Abbey'],view:[-2.6769,51.6971,80000],box:[-2.687,51.691,-2.667,51.703],span:[1131,2026],usual:1400},
  {id:'glastonbury',region:'monasteries',name:['Glastonbury','Glastonbury'],view:[-2.7154,51.1464,73000],box:[-2.727,51.138,-2.703,51.154],span:[700,2026],usual:1500},
  {id:'iona',region:'monasteries',name:['Iona','Iona'],view:[-6.392,56.3349,70000],box:[-6.407,56.326,-6.376,56.344],span:[563,2026],usual:1500},
  {id:'lindisfarne',region:'monasteries',name:['Lindisfarne','Lindisfarne'],view:[-1.8009,55.6691,70000],box:[-1.815,55.661,-1.787,55.677],span:[635,2026],usual:1350},
  {id:'clonmacnoise',region:'monasteries',name:['Clonmacnoise','Clonmacnoise'],view:[-7.9861,53.3266,80000],box:[-7.998,53.319,-7.974,53.333],span:[544,2026],usual:1200},
  {id:'vatopedi',region:'monasteries',name:['Vatopedi','Vatopedi'],view:[24.2115,40.3143,77000],box:[24.202,40.307,24.22,40.321],span:[985,2026],usual:1800},
  {id:'studenica',region:'monasteries',name:['Studenica','Studenica'],view:[20.5317,43.4866,89000],box:[20.522,43.479,20.541,43.493],span:[1186,2026],usual:1350},
  {id:'hosiosloukas',region:'monasteries',name:['Hosios Loukas','Hosios Loukas'],view:[22.7467,38.3952,120000],box:[22.739,38.389,22.754,38.401],span:[946,2026],usual:1100},
  {id:'patmos',region:'monasteries',name:['Patmos','Patmos'],view:[26.5478,37.309,113000],box:[26.538,37.301,26.558,37.317],span:[1088,2026],usual:1700},
  {id:'sergius',region:'monasteries',name:['Trinity Lavra of Saint Sergius','Dreifaltigkeitskloster von Sergijew Possad'],view:[38.1306,56.311,29000],box:[38.115,56.301,38.147,56.319],span:[1337,2026],usual:1800},
  {id:'solovki',region:'monasteries',name:['Solovetsky Islands','Solowezki-Inseln'],view:[35.7102,65.0249,33000],box:[35.679,65.011,35.741,65.037],span:[1436,2026],usual:1700},
  {id:'fossanova',region:'monasteries',name:['Fossanova','Fossanova'],view:[13.1959,41.4383,80000],box:[13.187,41.431,13.205,41.445],span:[1135,2026],usual:1274},
  {id:'camaldoli',region:'monasteries',name:['Camaldoli','Camaldoli'],view:[11.8167,43.8108,68000],box:[11.796,43.785,11.844,43.819],span:[1027,2026],usual:1750},
  {id:'farfa',region:'monasteries',name:['Farfa','Farfa'],view:[12.7184,42.2217,80000],box:[12.707,42.214,12.725,42.228],span:[700,2026],usual:1500},
  {id:'pannonhalma',region:'monasteries',name:['Pannonhalma','Pannonhalma'],view:[17.7609,47.5529,60000],box:[17.749,47.545,17.773,47.561],span:[996,2026],usual:1850},
  {id:'premontre',region:'monasteries',name:['Prémontré','Prémontré'],view:[3.4103,49.5467,55000],box:[3.394,49.536,3.418,49.552],span:[1121,2026],usual:1740},
  {id:'bobbio',region:'monasteries',name:['Bobbio','Bobbio'],view:[9.3855,44.7679,77000],box:[9.375,44.759,9.395,44.773],span:[614,2026],usual:1530},
  {id:'jasnagora',region:'monasteries',name:['Jasna Góra','Jasna Góra'],view:[19.097,50.8126,60000],box:[19.085,50.805,19.109,50.82],span:[1382,2026],usual:1655},
  {id:'vadstena',region:'monasteries',name:['Vadstena','Vadstena'],view:[14.8909,58.4509,51000],box:[14.876,58.443,14.906,58.459],span:[1250,2026],usual:1500},
  {id:'esrum',region:'monasteries',name:['Esrum','Esrum'],view:[12.3774,56.0476,77000],box:[12.364,56.04,12.392,56.056],span:[1151,2026],usual:1400},
  {id:'glendalough',region:'monasteries',name:['Glendalough','Glendalough'],view:[-6.3275,53.0106,50000],box:[-6.349,52.998,-6.305,53.023],span:[560,2026],usual:1150},
  {id:'iviron',region:'monasteries',name:['Iviron','Iviron'],view:[24.2849,40.2455,70000],box:[24.273,40.236,24.295,40.254],span:[980,2026],usual:1850},
  {id:'hilandar',region:'monasteries',name:['Hilandar','Hilandar'],view:[24.1207,40.34,77000],box:[24.108,40.33,24.13,40.348],span:[1198,2026],usual:1700},
  {id:'simonopetra',region:'monasteries',name:['Simonopetra','Simonos Petras'],view:[24.2468,40.1902,89000],box:[24.237,40.182,24.257,40.198],span:[1257,2026],usual:1900},
  {id:'decani',region:'monasteries',name:['Visoki Dečani','Visoki Dečani'],view:[20.266,42.547,89000],box:[20.257,42.54,20.275,42.554],span:[1327,2026],usual:1850},
  {id:'kirillov',region:'monasteries',name:['Kirillo-Belozersky Monastery','Kirillo-Beloserski-Kloster'],view:[38.3685,59.8574,30000],box:[38.348,59.847,38.39,59.867],span:[1397,2026],usual:1700},
  {id:'macarius',region:'monasteries',name:['Saint Macarius Monastery','Makarioskloster'],view:[30.4761,30.2918,50000],box:[30.463,30.28,30.487,30.3],span:[360,2026],usual:1980},
  {id:'anthony',region:'monasteries',name:['Saint Anthony’s Monastery','Antoniuskloster'],view:[32.3496,28.924,34000],box:[32.337,28.914,32.361,28.934],span:[360,2026],usual:1500},
  {id:'marsaba',region:'monasteries',name:['Mar Saba','Mar Saba'],view:[35.3313,31.7049,89000],box:[35.322,31.697,35.34,31.713],span:[483,2026],usual:1850},
  {id:'simeon',region:'monasteries',name:['Saint Simeon Stylites','Simeonskloster'],view:[36.8437,36.3334,34000],box:[36.833,36.325,36.855,36.343],span:[475,2026],usual:520},
  {id:'gelati',region:'monasteries',name:['Gelati','Gelati'],view:[42.768,42.2946,89000],box:[42.759,42.288,42.778,42.302],span:[1106,2026],usual:1300},
  {id:'edessa',region:'east',name:['Edessa','Edessa'],view:[38.7885,37.1505,4600],box:[38.765,37.135,38.815,37.17],span:[500,1300],usual:1120},
  {id:'antioch',region:'east',name:['Antioch','Antiochia'],view:[36.1680,36.2060,2400],box:[36.12,36.16,36.2,36.25],span:[-300,1291],usual:350},
  {id:'ephesus',region:'east',name:['Ephesus','Ephesos'],view:[27.3425,37.9410,5000],box:[27.31,37.92,27.375,37.965],span:[-650,650],usual:150},
  {id:'volubilis',region:'africa',name:['Volubilis','Volubilis'],view:[-5.5550,34.0737,8500],box:[-5.575,34.06,-5.535,34.09],span:[-250,800],usual:230},
  {id:'leptis',region:'africa',name:['Leptis Magna','Leptis Magna'],view:[14.2935,32.6375,5500],box:[14.255,32.615,14.325,32.66],span:[-600,650],usual:216},
  {id:'ostia',region:'italy',name:['Ostia and Portus','Ostia und Portus'],view:[12.2880,41.7535,5000],box:[12.225,41.735,12.32,41.8],span:[-620,850],usual:200},
  {id:'london',region:'west',name:['London','London'],old:[[886,'Londinium and Lundenwic','Londinium und Lundenwic']],wide:true,note:['villages before 1800 and suburbs after 1893 approximate','Dörfer vor 1800 und Vororte nach 1893 ungefähr'],view:[-.095,51.5125,2300],box:[-.53,51.27,.35,51.71],span:[50,2026],steps:[120,410,700,1000,1200,1400,1600,1666,1746,1800,1862,1893,1918,1930,1939,1945,1964,1990,2026],usual:1750,also:[['Greater London','Groß-London',-.09,51.49,320],['Greenwich and Woolwich','Greenwich und Woolwich',.03,51.488,3000],['Docks of London','Londoner Docks',-.005,51.503,2600],['Richmond, Kew and Twickenham','Richmond, Kew und Twickenham',-.31,51.46,2200]]},
  {id:'stonehenge',region:'west',name:['Stonehenge','Stonehenge'],view:[-1.8262,51.1789,75000],also:[['The whole landscape','Die ganze Landschaft',-1.818,51.183,4000],['Woodhenge','Woodhenge',-1.7858,51.1897,30000]],box:[-1.875,51.155,-1.755,51.215],span:[-8500,2026],usual:-2200},
  {id:'paris',relief:[1610,2026],region:'west',name:['Paris','Paris'],old:[[360,'Lutetia','Lutetia']],view:[2.342,48.857,2300],box:[2.245,48.81,2.42,48.905],span:[-40,2026],usual:1789},
  {id:'versailles',region:'west',name:['Versailles','Versailles'],view:[2.1155,48.8065,8500],also:[['Palace','Schloss',2.1212,48.8045,40000],['Gardens and groves','Gärten und Boskette',2.1155,48.8062,19000],['The Trianons','Die Trianons',2.1075,48.8160,26000],['Queen’s Hamlet','Weiler der Königin',2.1128,48.8188,60000],['Town','Stadt',2.1290,48.8045,13000]],box:[2.072,48.789,2.15,48.824],span:[1624,2026],usual:1715},
  {id:'berlin',region:'north',name:['Berlin','Berlin'],old:[[1709,'Berlin and Cölln','Berlin und Cölln']],view:[13.398,52.516,2300],box:[13.27,52.465,13.48,52.565],span:[1237,2026],usual:1800,relief:[1690,1940]},
  {id:'potsdam',region:'north',name:['Potsdam','Potsdam'],view:[13.0535,52.4005,5000],also:[['Old town and canal','Altstadt und Stadtkanal',13.0585,52.3980,13000],['Sanssouci Park','Park Sanssouci',13.0285,52.4015,9500],['New Garden','Neuer Garten',13.0700,52.4155,10000],['Babelsberg','Babelsberg',13.0905,52.4035,10000]],box:[12.99,52.375,13.11,52.43],span:[900,2026],usual:1790},
  {id:'hamburg',region:'north',name:['Hamburg','Hamburg'],view:[9.991,53.55,2600],box:[9.91,53.515,10.07,53.6],span:[820,2026],usual:1750},
  {id:'vienna',region:'north',name:['Vienna','Wien'],old:[[881,'Vindobona','Vindobona']],view:[16.3725,48.2085,2300],box:[16.292,48.164,16.453,48.253],span:[97,2026],usual:1750,relief:[1700,1938]},
  {id:'prague',region:'north',name:['Prague','Prag'],view:[14.415,50.085,2300],box:[14.338,50.045,14.492,50.125],span:[885,2026],usual:1650,relief:[1760,2026]},
  {id:'copenhagen',region:'nordic',name:['Copenhagen','Kopenhagen'],old:[[1254,'Havn','Havn']],view:[12.578,55.68,2300],box:[12.498,55.64,12.658,55.72],span:[1050,2026],usual:1750},
  {id:'amsterdam',region:'west',name:['Amsterdam','Amsterdam'],view:[4.895,52.371,2300],box:[4.821,52.335,4.969,52.407],span:[1270,2026],usual:1680},
  {id:'madrid',region:'west',name:['Madrid','Madrid'],old:[[1085,'Mayrit','Mayrit']],view:[-3.7,40.417,2300],box:[-3.759,40.372,-3.641,40.462],span:[865,2026],usual:1700},
  {id:'lisbon',region:'west',name:['Lisbon','Lissabon'],old:[[714,'Olisipo','Olisipo'],[1147,'Al-Ushbuna','Al-Uschbuna']],view:[-9.137,38.716,2300],box:[-9.215,38.677,-9.065,38.749],span:[-200,2026],usual:1700,relief:[1520,1910]},
  {id:'moscow',region:'eastern',name:['Moscow','Moskau'],view:[37.618,55.752,2300],box:[37.506,55.698,37.73,55.806],span:[1147,2026],usual:1700},
  {id:'petersburg',region:'eastern',name:['Saint Petersburg','Sankt Petersburg'],old:[[1914,'Saint Petersburg','Sankt Petersburg'],[1924,'Petrograd','Petrograd'],[1991,'Leningrad','Leningrad']],view:[30.315,59.94,2300],box:[30.189,59.891,30.441,59.989],span:[1703,2026],usual:1800},
  {id:'stockholm',region:'nordic',name:['Stockholm','Stockholm'],view:[18.07,59.326,2300],box:[17.982,59.29,18.158,59.362],span:[1252,2026],usual:1750},
  {id:'warsaw',region:'eastern',name:['Warsaw','Warschau'],view:[21.012,52.238,2300],box:[20.931,52.189,21.093,52.287],span:[1300,2026],usual:1770},
  {id:'budapest',region:'north',name:['Budapest','Budapest'],old:[[1873,'Buda and Pest','Buda und Pest']],view:[19.048,47.499,2300],box:[18.968,47.446,19.128,47.554],span:[1230,2026],usual:1900},
  {id:'venice',region:'italy',name:['Venice','Venedig'],view:[12.337,45.436,3600],box:[12.288,45.394,12.436,45.508],span:[810,2026],usual:1500},
  {id:'edinburgh',region:'west',name:['Edinburgh','Edinburgh'],view:[-3.193,55.95,2300],box:[-3.273,55.919,-3.113,55.981],span:[1130,2026],usual:1830},
  {id:'dublin',region:'west',name:['Dublin','Dublin'],view:[-6.265,53.346,2300],box:[-6.34,53.315,-6.19,53.377],span:[841,2026],usual:1800},
  {id:'brussels',region:'west',name:['Brussels','Brüssel'],view:[4.353,50.847,2300],box:[4.289,50.811,4.417,50.883],span:[1000,2026],usual:1700},
  {id:'florence',region:'italy',name:['Florence','Florenz'],view:[11.256,43.771,2300],box:[11.212,43.744,11.3,43.798],span:[-30,2026],usual:1500},
  {id:'antwerp',region:'west',name:['Antwerp','Antwerpen'],view:[4.402,51.219,2300],box:[4.345,51.183,4.459,51.255],span:[980,2026],usual:1560},
  {id:'bruges',region:'west',name:['Bruges','Brügge'],view:[3.225,51.209,3600],box:[3.189,51.189,3.261,51.229],span:[850,2026],usual:1400},
  {id:'munich',region:'north',name:['Munich','München'],view:[11.575,48.138,2300],box:[11.508,48.102,11.642,48.174],span:[1158,2026],usual:1850,relief:[1700,1942]},
  {id:'nuremberg',region:'north',name:['Nuremberg','Nürnberg'],view:[11.078,49.454,3300],box:[11.03,49.425,11.126,49.483],span:[1050,2026],usual:1500},
  {id:'frankfurt',region:'north',name:['Frankfurt','Frankfurt am Main'],view:[8.682,50.111,2300],box:[8.619,50.082,8.745,50.14],span:[794,2026],usual:1750,relief:[1750,1943]},
  {id:'luebeck',region:'north',name:['Lübeck','Lübeck'],view:[10.686,53.867,3300],box:[10.646,53.844,10.726,53.89],span:[1143,2026],usual:1400},
  {id:'dresden',region:'north',name:['Dresden','Dresden'],view:[13.74,51.053,2300],box:[13.676,51.024,13.804,51.082],span:[1206,2026],usual:1750,relief:[1750,1944]},
  {id:'zittau',region:'north',name:['Zittau','Zittau'],view:[14.807,50.897,9500],box:[14.77,50.875,14.85,50.918],span:[1238,2026],usual:1750},
  {id:'heidelbergcity',region:'north',name:['Heidelberg','Heidelberg'],view:[8.706,49.4115,9500],box:[8.658,49.39,8.742,49.434],span:[-480,2026],usual:1650},
  {id:'koenigsberg',region:'north',name:['Kaliningrad','Kaliningrad'],old:[[1946,'Königsberg','Königsberg']],led:true,view:[20.51,54.71,2300],box:[20.448,54.683,20.572,54.737],span:[1255,2026],usual:1800},
  {id:'hedeby',region:'nordic',name:['Hedeby','Haithabu'],view:[9.567,54.4918,7500],box:[9.5,54.468,9.63,54.526],span:[750,2026],usual:980},
  {id:'lindholm',region:'nordic',name:['Lindholm Høje','Lindholm Høje'],note:['settings read off the model in the museum, houses assumed','Setzungen nach dem Modell im Museum, Häuser angenommen'],view:[9.9122,57.0769,90000],box:[9.9055,57.0733,9.919,57.0807],span:[400,2026],usual:900},
  {id:'trelleborg',region:'nordic',name:['Trelleborg','Trelleborg'],note:['houses of the outer ward and graves are a sketch','Häuser der Vorburg und Gräber sind skizziert'],view:[11.2664,55.3938,56000],box:[11.26,55.3907,11.2722,55.3972],span:[975,2026],usual:985,steps:[999,1941,2026]},
  {id:'fyrkat',region:'nordic',name:['Fyrkat','Fyrkat'],view:[9.7710,56.6233,80000],box:[9.765,56.6202,9.776,56.6262],span:[975,2026],usual:985,steps:[999,1949,2026]},
  {id:'aggersborg',region:'nordic',name:['Aggersborg','Aggersborg'],note:['houses of the older village are a sketch','Häuser des älteren Dorfes sind skizziert'],view:[9.2549,56.9955,52000],box:[9.249,56.9922,9.262,56.999],span:[750,2026],usual:985,steps:[974,999,1757,2026]},
  {id:'jelling',region:'nordic',name:['Jelling','Jelling'],note:['ship of stones after its known length, houses estimated','Schiffssetzung nach ihrer bekannten Länge, Häuser geschätzt'],view:[9.4200,55.7568,29000],box:[9.412,55.753,9.428,55.7612],span:[900,2026],usual:975,steps:[957,967,1000,1099,1849,2026]},
  {id:'birka',region:'nordic',name:['Birka','Birka'],note:['houses, jetties and single mounds are a sketch, old shore approximate','Häuser, Landebrücken und einzelne Hügel sind skizziert, altes Ufer ungefähr'],view:[17.5462,59.3353,30000],box:[17.5355,59.3303,17.554,59.34],span:[750,2026],usual:930,steps:[799,899,975,1849,2026]},
  {id:'olduppsala',region:'nordic',name:['Old Uppsala','Alt-Uppsala'],view:[17.6335,59.9005,27000],box:[17.6225,59.8948,17.644,59.906],span:[500,2026],usual:780,steps:[579,800,1163,1849,2026]},
  {id:'dybbol',region:'nordic',name:['Dybbøl redoubts','Düppeler Schanzen'],view:[9.7545,54.9075,5000],box:[9.674,54.867,9.816,54.945],span:[1862,2026],usual:1864,days:{year:siegeYear,moments}},
  {id:'krakow',region:'eastern',name:['Kraków','Krakau'],view:[19.938,50.06,2300],box:[19.882,50.031,19.994,50.089],span:[850,2026],usual:1500},
  {id:'kyiv',region:'eastern',name:['Kyiv','Kiew'],view:[30.522,50.455,2300],box:[30.451,50.405,30.593,50.495],span:[880,2026],usual:1100},
  {id:'novgorod',region:'eastern',name:['Novgorod','Nowgorod'],view:[31.275,58.522,3000],box:[31.22,58.493,31.33,58.551],span:[930,2026],usual:1400},
  {id:'granada',region:'west',name:['Granada','Granada'],old:[[1492,'Gharnata','Gharnata']],view:[-3.594,37.176,3600],box:[-3.623,37.158,-3.565,37.194],span:[1013,2026],usual:1480},
  {id:'seville',region:'west',name:['Seville','Sevilla'],old:[[712,'Hispalis','Hispalis'],[1248,'Ishbiliya','Ishbiliya']],view:[-5.993,37.388,3000],box:[-6.034,37.357,-5.952,37.419],span:[-45,2026],usual:1500},
  {id:'barcelona',region:'west',name:['Barcelona','Barcelona'],old:[[800,'Barcino','Barcino']],view:[2.176,41.383,3000],box:[2.112,41.349,2.232,41.425],span:[-10,2026],usual:1450},
  {id:'genoa',region:'italy',name:['Genoa','Genua'],old:[[400,'Genua','Genua']],view:[8.93,44.408,3000],box:[8.88,44.383,8.98,44.437],span:[-450,2026],usual:1500},
  {id:'oslo',region:'nordic',name:['Oslo','Oslo'],old:[[1624,'Oslo','Oslo'],[1925,'Christiania','Christiania']],view:[10.752,59.909,3000],box:[10.664,59.883,10.826,59.941],span:[1000,2026],usual:1750},
  {id:'helsinki',region:'nordic',name:['Helsinki','Helsinki'],view:[24.948,60.168,2600],box:[24.872,60.135,25.024,60.207],span:[1640,2026],usual:1850},
  {id:'riga',region:'eastern',name:['Riga','Riga'],view:[24.108,56.949,3000],box:[24.044,56.921,24.176,56.979],span:[1201,2026],usual:1650},
  {id:'tallinn',region:'eastern',name:['Tallinn','Tallinn'],old:[[1918,'Reval','Reval']],view:[24.745,59.438,3600],box:[24.677,59.413,24.819,59.463],span:[1050,2026],usual:1500},
  {id:'belgrade',region:'eastern',name:['Belgrade','Belgrad'],old:[[600,'Singidunum','Singidunum']],view:[20.456,44.821,2800],box:[20.407,44.788,20.509,44.846],span:[-279,2026],usual:1730},
  {id:'valletta',region:'malta',name:['Valletta','Valletta'],view:[14.5135,35.8955,2300],box:[14.487,35.874,14.54,35.911],span:[1274,2026],usual:1750},
  {id:'mdina',region:'malta',name:['Mdina','Mdina'],old:[[870,'Melite','Melite']],view:[14.4015,35.8845,4000],box:[14.387,35.874,14.414,35.892],span:[-700,2026],usual:1750},
  {id:'flensburg',region:'nordic',name:['Flensburg','Flensburg'],view:[9.4365,54.7886,5700],box:[9.395,54.765,9.477,54.809],span:[1170,2026],usual:1600,relief:[1600,1939]},
  {id:'gdansk',region:'hansecoast',name:['Gdańsk','Gdańsk'],old:[[1945,'Danzig','Danzig']],led:true,view:[18.6531,54.3497,5000],box:[18.601,54.324,18.699,54.374],span:[980,2026],usual:1400},
  {id:'bremen',region:'hansecoast',name:['Bremen','Bremen'],view:[8.8028,53.0773,7500],box:[8.690,53.045,8.860,53.145],land:'#829b67',span:[787,2026],usual:1400,also:[['The harbours','Die Häfen',8.768,53.099,3600]]},
  {id:'visby',region:'nordic',name:['Visby','Visby'],view:[18.2937,57.6408,6600],box:[18.242,57.617,18.35,57.667],span:[950,2026],usual:1400},
  {id:'dortmund',region:'hansewest',name:['Dortmund','Dortmund'],view:[7.4643,51.5139,8500],box:[7.429,51.492,7.505,51.536],span:[880,2026],usual:1400},
  {id:'muenster',region:'hansewest',name:['Münster','Münster'],view:[7.6254,51.9622,6800],box:[7.59,51.941,7.666,51.985],span:[793,2026],usual:1400},
  {id:'osnabrueck',region:'hansewest',name:['Osnabrück','Osnabrück'],view:[8.0474,52.2744,5700],box:[8.003,52.255,8.079,52.299],span:[785,2026],usual:1400},
  {id:'soest',region:'hansewest',name:['Soest','Soest'],view:[8.1083,51.5717,7100],box:[8.068,51.551,8.144,51.595],span:[836,2026],usual:1400},
  {id:'dorpat',region:'hansecoast',name:['Tartu','Tartu'],old:[[1918,'Dorpat','Dorpat']],view:[26.7191,58.3809,8500],box:[26.678,58.358,26.768,58.402],span:[1030,2026],usual:1400},
  {id:'greifswald',region:'hansecoast',name:['Greifswald','Greifswald'],view:[13.3792,54.0965,8500],box:[13.341,54.074,13.421,54.118],span:[1241,2026],usual:1400},
  {id:'stettin',region:'hansecoast',name:['Szczecin','Szczecin'],old:[[1945,'Stettin','Stettin']],led:true,view:[14.5579,53.4249,8500],box:[14.521,53.402,14.599,53.446],span:[800,2026],usual:1700},
  {id:'stralsund',region:'hansecoast',name:['Stralsund','Stralsund'],view:[13.0907,54.3135,8000],box:[13.05,54.294,13.13,54.338],span:[1234,2026],usual:1400},
  {id:'deventer',region:'hansenl',name:['Deventer','Deventer'],view:[6.1579,52.2533,8500],box:[6.122,52.23,6.198,52.274],span:[768,2026],usual:1400},
  {id:'kampen',region:'hansenl',name:['Kampen','Kampen'],view:[5.9169,52.5574,7200],box:[5.879,52.537,5.955,52.581],span:[1200,2026],usual:1400},
  {id:'zwolle',region:'hansenl',name:['Zwolle','Zwolle'],view:[6.0934,52.5121,8500],box:[6.055,52.49,6.131,52.534],span:[1040,2026],usual:1400},
  {id:'elblag',region:'hansecoast',name:['Elbląg','Elbląg'],old:[[1945,'Elbing','Elbing']],led:true,view:[19.3985,54.159,8500],box:[19.356,54.136,19.436,54.18],span:[1237,2026],usual:1400},
  {id:'torun',region:'hansecoast',name:['Toruń','Toruń'],old:[[1920,'Thorn','Thorn']],led:true,view:[18.6086,53.0109,8500],box:[18.566,52.988,18.644,53.032],span:[1236,2026],usual:1400},
  {id:'breslau',region:'hansesaxony',name:['Wrocław','Wrocław'],old:[[1945,'Breslau','Breslau']],led:true,view:[17.0349,51.1101,6200],box:[16.996,51.087,17.07,51.131],span:[940,2026],usual:1400},
  {id:'kalmar',region:'nordic',name:['Kalmar','Kalmar'],view:[16.3605,56.6622,4600],box:[16.323,56.642,16.409,56.686],span:[1180,2026],usual:1680},
  {id:'rostock',region:'hansecoast',name:['Rostock','Rostock'],view:[12.1385,54.0895,8500],box:[12.1,54.067,12.18,54.111],span:[1200,2026],usual:1400},
  {id:'wismar',region:'hansecoast',name:['Wismar','Wismar'],view:[11.4636,53.8924,8500],box:[11.426,53.869,11.506,53.913],span:[1226,2026],usual:1400},
  {id:'brunswick',region:'hansesaxony',name:['Brunswick','Braunschweig'],view:[10.522,52.2645,6400],box:[10.479,52.241,10.555,52.285],span:[1031,2026],usual:1400},
  {id:'goslar',region:'hansesaxony',name:['Goslar','Goslar'],view:[10.428,51.9062,8500],box:[10.391,51.884,10.467,51.928],span:[922,2026],usual:1400},
  {id:'lueneburg',region:'hansesaxony',name:['Lüneburg','Lüneburg'],view:[10.4052,53.2486,8500],box:[10.37,53.228,10.448,53.272],span:[956,2026],usual:1400},
  {id:'magdeburg',region:'hansesaxony',name:['Magdeburg','Magdeburg'],view:[11.6405,52.1305,5000],box:[11.601,52.11,11.677,52.154],span:[805,2026],usual:1600},
  {id:'dubrovnik',region:'greece',name:['Dubrovnik','Dubrovnik'],old:[[1918,'Ragusa','Ragusa']],view:[18.1092,42.6409,16000],box:[18.05,42.617,18.142,42.678],span:[614,2026],usual:1600,land:'#66734f',also:[['Dubrovnik with Gruž and Lokrum','Dubrovnik mit Gruž und Lokrum',18.098,42.646,3600]]},
  {id:'korcula',region:'greece',name:['Korčula','Korčula'],old:[[1918,'Curzola','Curzola']],view:[17.1358,42.9615,30000],box:[17.105,42.938,17.18,42.984],span:[1000,2026],usual:1600,land:'#66734f',also:[['Korčula with Badija','Korčula mit Badija',17.146,42.9585,4600]]},
  {id:'trondheim',region:'nordic',name:['Trondheim','Trondheim'],old:[[1537,'Nidaros','Nidaros'],[1931,'Trondhjem','Trondhjem']],view:[10.3965,63.4298,7500],box:[10.343,63.411,10.447,63.47],span:[960,2026],usual:1700,land:'#8ea37d',also:[['Munkholmen','Munkholmen',10.3835,63.4513,40000]]},
  {id:'bergen',region:'nordic',land:'#7b9766',name:['Bergen','Bergen'],view:[5.319,60.3965,8000],box:[5.278,60.373,5.372,60.417],span:[1070,2026],usual:1400},
  {id:'aarhus',region:'nordic',name:['Aarhus','Aarhus'],old:[[1200,'Aros','Aros']],view:[10.2085,56.1575,5200],box:[10.168,56.137,10.257,56.18],land:'#7b9766',span:[770,2026],usual:1900,also:[['The harbour','Der Hafen',10.222,56.155,3000]]},
  {id:'frankfurtoder',region:'hansesaxony',name:['Frankfurt (Oder)','Frankfurt (Oder)'],view:[14.5536,52.3458,8500],box:[14.525,52.328,14.583,52.36],span:[1226,2026],usual:1400},
  {id:'salzwedel',region:'hansesaxony',name:['Salzwedel','Salzwedel'],view:[11.153,52.8519,8500],box:[11.122,52.835,11.182,52.867],span:[1233,2026],usual:1400},
  {id:'stendal',region:'hansesaxony',name:['Stendal','Stendal'],view:[11.8589,52.6054,7000],box:[11.831,52.59,11.891,52.622],span:[1160,2026],usual:1400},
  {id:'hamelin',region:'hansewest',name:['Hamelin','Hameln'],view:[9.3572,52.1038,8500],box:[9.327,52.089,9.385,52.121],span:[851,2026],usual:1400},
  {id:'hamm',region:'hansewest',name:['Hamm','Hamm'],view:[7.8168,51.6809,8500],box:[7.79,51.665,7.848,51.697],span:[1226,2026],usual:1400},
  {id:'herford',region:'hansewest',name:['Herford','Herford'],view:[8.6714,52.1153,8500],box:[8.643,52.098,8.701,52.13],span:[800,2026],usual:1400},
  {id:'lemgo',region:'hansewest',name:['Lemgo','Lemgo'],view:[8.9002,52.0273,8500],box:[8.872,52.012,8.93,52.044],span:[1190,2026],usual:1400},
  {id:'lippstadt',region:'hansewest',name:['Lippstadt','Lippstadt'],view:[8.3446,51.6741,8500],box:[8.318,51.66,8.376,51.692],span:[1200,2026],usual:1400},
  {id:'minden',region:'hansewest',name:['Minden','Minden'],view:[8.9181,52.2891,8500],box:[8.888,52.272,8.946,52.304],span:[800,2026],usual:1400},
  {id:'paderborn',region:'hansewest',name:['Paderborn','Paderborn'],view:[8.7541,51.7192,8500],box:[8.726,51.702,8.784,51.734],span:[776,2026],usual:1400},
  {id:'warburg',region:'hansewest',name:['Warburg','Warburg'],view:[9.1472,51.4874,8500],box:[9.119,51.473,9.177,51.505],span:[1036,2026],usual:1400},
  {id:'fellin',region:'hansecoast',name:['Viljandi','Viljandi'],old:[[1918,'Fellin','Fellin']],view:[25.5993,58.3626,8500],box:[25.565,58.347,25.633,58.379],span:[1283,2026],usual:1400},
  {id:'pernau',region:'hansecoast',name:['Pärnu','Pärnu'],old:[[1918,'Pernau','Pernau']],view:[24.5002,58.3846,8500],box:[24.464,58.37,24.532,58.402],span:[1265,2026],usual:1400},
  {id:'wenden',region:'hansecoast',name:['Cēsis','Cēsis'],old:[[1918,'Wenden','Wenden']],view:[25.2714,57.3121,8500],box:[25.242,57.297,25.308,57.329],span:[1323,2026],usual:1400},
  {id:'windau',region:'hansecoast',name:['Ventspils','Ventspils'],old:[[1918,'Windau','Windau']],view:[21.5631,57.3965,8500],box:[21.534,57.38,21.6,57.412],span:[1378,2026],usual:1400},
  {id:'anklam',region:'hansecoast',name:['Anklam','Anklam'],view:[13.6874,53.8565,8500],box:[13.658,53.84,13.718,53.872],span:[1264,2026],usual:1400},
  {id:'demmin',region:'hansecoast',name:['Demmin','Demmin'],view:[13.0342,53.9074,8500],box:[13.002,53.892,13.064,53.924],span:[1236,2026],usual:1400},
  {id:'kolberg',region:'hansecoast',name:['Kołobrzeg','Kołobrzeg'],old:[[1945,'Kolberg','Kolberg']],led:true,view:[15.5753,54.1757,8500],box:[15.545,54.16,15.607,54.192],span:[1255,2026],usual:1400},
  {id:'stargard',region:'hansecoast',name:['Stargard','Stargard'],view:[15.0449,53.3382,8500],box:[15.016,53.321,15.076,53.353],span:[1140,2026],usual:1400},
  {id:'wolgast',region:'hansecoast',name:['Wolgast','Wolgast'],view:[13.7772,54.0547,8500],box:[13.746,54.038,13.808,54.07],span:[1282,2026],usual:1400},
  {id:'arnhem',region:'hansenl',name:['Arnhem','Arnheim'],view:[5.9089,51.9802,8500],box:[5.881,51.963,5.939,51.995],span:[893,2026],usual:1400},
  {id:'dinant',region:'hansenl',name:['Dinant','Dinant'],view:[4.9134,50.2582,8500],box:[4.886,50.24,4.942,50.272],span:[870,2026],usual:1400},
  {id:'groningen',region:'hansenl',name:['Groningen','Groningen'],view:[6.5664,53.2184,8500],box:[6.537,53.202,6.597,53.234],span:[1040,2026],usual:1400},
  {id:'harderwijk',region:'hansenl',name:['Harderwijk','Harderwijk'],view:[5.6178,52.3494,8500],box:[5.589,52.334,5.647,52.366],span:[1231,2026],usual:1400},
  {id:'nijmegen',region:'hansenl',name:['Nijmegen','Nimwegen'],view:[5.8641,51.847,8500],box:[5.836,51.831,5.894,51.863],span:[777,2026],usual:1400},
  {id:'roermond',region:'hansenl',name:['Roermond','Roermond'],view:[5.9885,51.1936,8500],box:[5.957,51.18,6.015,51.212],span:[1130,2026],usual:1400},
  {id:'stavoren',region:'hansenl',name:['Stavoren','Stavoren'],view:[5.3606,52.8829,8500],box:[5.329,52.867,5.389,52.899],span:[1068,2026],usual:1400},
  {id:'zutphen',region:'hansenl',name:['Zutphen','Zutphen'],view:[6.1964,52.1425,8500],box:[6.166,52.125,6.224,52.157],span:[890,2026],usual:1400},
  {id:'braniewo',region:'hansecoast',name:['Braniewo','Braniewo'],old:[[1945,'Braunsberg','Braunsberg']],led:true,view:[19.8264,54.383,8500],box:[19.793,54.366,19.855,54.398],span:[1284,2026],usual:1400},
  {id:'chelmno',region:'hansecoast',name:['Chełmno','Chełmno'],old:[[1920,'Kulm','Kulm']],led:true,view:[18.4232,53.3492,8500],box:[18.394,53.333,18.454,53.365],span:[1253,2026],usual:1400},
  {id:'duisburg',region:'hansewest',name:['Duisburg','Duisburg'],view:[6.7613,51.4349,8500],box:[6.732,51.419,6.79,51.451],span:[883,2026],usual:1400},
  {id:'neuss',region:'hansewest',name:['Neuss','Neuss'],view:[6.6929,51.1979,8500],box:[6.664,51.182,6.722,51.214],span:[850,2026],usual:1400},
  {id:'wesel',region:'hansewest',name:['Wesel','Wesel'],view:[6.6148,51.657,8500],box:[6.583,51.641,6.641,51.673],span:[800,2026],usual:1400},
  {id:'nykoeping',region:'nordic',name:['Nyköping','Nyköping'],view:[17.0106,58.7528,8500],box:[16.983,58.742,17.053,58.774],span:[1200,2026],usual:1400},
  {id:'erfurt',region:'hansesaxony',name:['Erfurt','Erfurt'],view:[11.0286,50.9777,6000],box:[10.985,50.953,11.075,51.0],span:[742,2026],usual:1700},
  {id:'weimar',region:'north',name:['Weimar','Weimar'],view:[11.3292,50.9798,8000],box:[11.286,50.936,11.392,51.008],span:[899,2026],usual:1800,relief:[1775,2026],also:[['Belvedere','Belvedere',11.3505,50.948,8000],['Tiefurt','Tiefurt',11.3645,50.994,8000]]},
  {id:'buchenwald',region:'north',name:['Buchenwald','Buchenwald'],view:[11.2505,51.0215,8000],box:[11.225,51.004,11.283,51.036],span:[1937,2026],usual:1944},
  {id:'jena',region:'north',name:['Jena','Jena'],view:[11.5868,50.9287,8000],box:[11.535,50.87,11.645,50.962],span:[1150,2026],usual:1800,relief:[1775,2026],also:[['Lobeda','Lobeda',11.609,50.888,5000]]},
  {id:'kiel',region:'north',name:['Kiel','Kiel'],view:[10.1470,54.3270,6200],box:[10.085,54.295,10.222,54.405],land:'#7b9766',span:[1242,2026],usual:1910,also:[['The whole fjord with the canal','Die ganze Förde mit dem Kanal',10.15,54.352,2700]]},
  {id:'wilhelmshaven',region:'north',name:['Wilhelmshaven','Wilhelmshaven'],view:[8.1310,53.5215,5200],box:[8.022,53.492,8.195,53.618],land:'#829b67',span:[1200,2026],usual:1910,also:[['The coast to the JadeWeserPort','Die Küste bis zum JadeWeserPort',8.12,53.556,2300]]},
  {id:'bremerhaven',region:'north',name:['Bremerhaven','Bremerhaven'],view:[8.5775,53.5430,5600],box:[8.510,53.500,8.625,53.612],land:'#829b67',span:[1091,2026],usual:1910,also:[['Imperial harbour and container port','Kaiserhafen und Containerhafen',8.5480,53.5740,2900],['Fishing harbour and Geestemünde','Fischereihafen und Geestemünde',8.5830,53.5230,4300]]},
  {id:'cuxhaven',region:'north',name:['Cuxhaven','Cuxhaven'],old:[[1872,'Ritzebüttel','Ritzebüttel']],view:[8.7030,53.8665,5200],box:[8.645,53.835,8.785,53.900],land:'#829b67',span:[1340,2026],usual:1910,also:[['Kugelbake and Döse','Kugelbake und Döse',8.6780,53.8870,7000]]},
  {id:'buxtehude',region:'hansesaxony',name:['Buxtehude','Buxtehude'],view:[9.6998,53.4765,8500],box:[9.67,53.46,9.73,53.492],span:[1285,2026],usual:1400},
  {id:'einbeck',region:'hansesaxony',name:['Einbeck','Einbeck'],view:[9.8674,51.8182,8500],box:[9.838,51.802,9.896,51.834],span:[1080,2026],usual:1400},
  {id:'goettingen',region:'hansesaxony',name:['Göttingen','Göttingen'],view:[9.9343,51.5338,8500],box:[9.906,51.517,9.964,51.549],span:[953,2026],usual:1400},
  {id:'halberstadt',region:'hansesaxony',name:['Halberstadt','Halberstadt'],view:[11.0493,51.897,8500],box:[11.023,51.879,11.081,51.911],span:[804,2026],usual:1400},
  {id:'hanover',region:'hansesaxony',name:['Hanover','Hannover'],view:[9.7359,52.372,8500],box:[9.707,52.356,9.765,52.388],span:[1150,2026],usual:1400},
  {id:'hildesheim',region:'hansesaxony',name:['Hildesheim','Hildesheim'],view:[9.9495,52.1497,8200],box:[9.923,52.137,9.981,52.169],span:[815,2026],usual:1400},
  {id:'quedlinburg',region:'hansesaxony',name:['Quedlinburg','Quedlinburg'],view:[11.1448,51.7894,8500],box:[11.113,51.773,11.171,51.805],span:[922,2026],usual:1400},
  {id:'stade',region:'hansesaxony',name:['Stade','Stade'],view:[9.4763,53.6008,8500],box:[9.446,53.587,9.506,53.619],span:[994,2026],usual:1400},
  {id:'brandenburg',region:'hansesaxony',name:['Brandenburg an der Havel','Brandenburg an der Havel'],view:[12.5593,52.4114,7200],box:[12.532,52.402,12.576,52.426],span:[1170,2026],usual:1400},
  {id:'gardelegen',region:'hansesaxony',name:['Gardelegen','Gardelegen'],view:[11.3926,52.5265,8500],box:[11.37,52.515,11.414,52.539],span:[1241,2026],usual:1400},
  {id:'havelberg',region:'hansesaxony',name:['Havelberg','Havelberg'],view:[12.0764,52.8254,8500],box:[12.053,52.813,12.097,52.837],span:[948,2026],usual:1400},
  {id:'kyritz',region:'hansesaxony',name:['Kyritz','Kyritz'],view:[12.3974,52.9424,8500],box:[12.376,52.931,12.42,52.955],span:[1237,2026],usual:1400},
  {id:'osterburg',region:'hansesaxony',name:['Osterburg','Osterburg'],view:[11.7542,52.7901,8500],box:[11.732,52.779,11.776,52.803],span:[1200,2026],usual:1400},
  {id:'perleberg',region:'hansesaxony',name:['Perleberg','Perleberg'],view:[11.8629,53.0769,8500],box:[11.841,53.064,11.885,53.088],span:[1239,2026],usual:1400},
  {id:'pritzwalk',region:'hansesaxony',name:['Pritzwalk','Pritzwalk'],view:[12.1769,53.1498,8500],box:[12.155,53.138,12.199,53.162],span:[1256,2026],usual:1400},
  {id:'seehausen',region:'hansesaxony',name:['Seehausen (Altmark)','Seehausen (Altmark)'],view:[11.7543,52.8909,8500],box:[11.731,52.879,11.775,52.903],span:[1196,2026],usual:1400},
  {id:'tangermuende',region:'hansesaxony',name:['Tangermünde','Tangermünde'],view:[11.9734,52.5419,8500],box:[11.949,52.529,11.993,52.553],span:[1012,2026],usual:1400},
  {id:'werben',region:'hansesaxony',name:['Werben','Werben'],view:[11.9824,52.8608,8500],box:[11.96,52.849,12.004,52.873],span:[1196,2026],usual:1400},
  {id:'ahlen',region:'hansewest',name:['Ahlen','Ahlen'],view:[7.89,51.7634,8500],box:[7.868,51.751,7.912,51.775],span:[1224,2026],usual:1400},
  {id:'altena',region:'hansewest',name:['Altena','Altena'],view:[7.6731,51.2948,8500],box:[7.652,51.282,7.696,51.306],span:[1367,2026],usual:1400},
  {id:'arnsberg',region:'hansewest',name:['Arnsberg','Arnsberg'],view:[8.0624,51.3992,8500],box:[8.042,51.385,8.086,51.409],span:[1114,2026],usual:1400},
  {id:'attendorn',region:'hansewest',name:['Attendorn','Attendorn'],view:[7.9029,51.1258,8500],box:[7.882,51.114,7.924,51.138],span:[1222,2026],usual:1400},
  {id:'balve',region:'hansewest',name:['Balve','Balve'],view:[7.8657,51.3298,8500],box:[7.842,51.319,7.886,51.343],span:[1430,2026],usual:1450},
  {id:'beckum',region:'hansewest',name:['Beckum','Beckum'],view:[8.0406,51.7553,8500],box:[8.019,51.743,8.063,51.767],span:[1224,2026],usual:1400},
  {id:'belecke',region:'hansewest',name:['Belecke','Belecke'],view:[8.3376,51.4839,8500],box:[8.317,51.472,8.361,51.496],span:[1296,2026],usual:1400},
  {id:'bielefeld',region:'hansewest',name:['Bielefeld','Bielefeld'],view:[8.5307,52.0195,8500],box:[8.51,52.008,8.554,52.032],span:[1214,2026],usual:1400},
  {id:'billerbeck',region:'hansewest',name:['Billerbeck','Billerbeck'],view:[7.2905,51.9774,8500],box:[7.269,51.966,7.313,51.99],span:[834,2026],usual:1400},
  {id:'blankenstein',region:'hansewest',name:['Blankenstein','Blankenstein'],view:[7.2271,51.407,8500],box:[7.205,51.395,7.249,51.419],span:[1226,2026],usual:1400},
  {id:'bocholt',region:'hansewest',name:['Bocholt','Bocholt'],view:[6.6151,51.8389,8500],box:[6.593,51.826,6.637,51.85],span:[1222,2026],usual:1400},
  {id:'bochum',region:'hansewest',name:['Bochum','Bochum'],view:[7.2185,51.4822,8500],box:[7.197,51.47,7.241,51.494],span:[1041,2026],usual:1400},
  {id:'borgentreich',region:'hansewest',name:['Borgentreich','Borgentreich'],view:[9.2414,51.5696,8500],box:[9.219,51.558,9.263,51.582],span:[1283,2026],usual:1400},
  {id:'borken',region:'hansewest',name:['Borken','Borken'],view:[6.8587,51.8438,8500],box:[6.837,51.832,6.881,51.856],span:[1226,2026],usual:1400},
  {id:'brakel',region:'hansewest',name:['Brakel','Brakel'],view:[9.1847,51.7168,8500],box:[9.162,51.705,9.206,51.729],span:[1244,2026],usual:1400},
  {id:'breckerfeld',region:'hansewest',name:['Breckerfeld','Breckerfeld'],view:[7.4661,51.26,8500],box:[7.444,51.248,7.488,51.272],span:[1396,2026],usual:1416},
  {id:'brilon',region:'hansewest',name:['Brilon','Brilon'],view:[8.5684,51.3953,8500],box:[8.546,51.384,8.59,51.408],span:[1220,2026],usual:1400},
  {id:'boedefeld',region:'hansewest',name:['Bödefeld','Bödefeld'],view:[8.3933,51.246,8500],box:[8.371,51.235,8.415,51.259],span:[1342,2026],usual:1400},
  {id:'coesfeld',region:'hansewest',name:['Coesfeld','Coesfeld'],view:[7.1682,51.945,8500],box:[7.146,51.933,7.19,51.957],span:[1197,2026],usual:1400},
  {id:'dorsten',region:'hansewest',name:['Dorsten','Dorsten'],view:[6.9646,51.6609,8500],box:[6.942,51.648,6.986,51.672],span:[1251,2026],usual:1400},
  {id:'drolshagen',region:'hansewest',name:['Drolshagen','Drolshagen'],view:[7.7776,51.0236,8500],box:[7.756,51.012,7.798,51.036],span:[1235,2026],usual:1400},
  {id:'duelmen',region:'hansewest',name:['Dülmen','Dülmen'],view:[7.2772,51.8301,8500],box:[7.255,51.818,7.299,51.842],span:[889,2026],usual:1400},
  {id:'eversberg',region:'hansewest',name:['Eversberg','Eversberg'],view:[8.3356,51.3645,8500],box:[8.314,51.357,8.358,51.381],span:[1242,2026],usual:1400},
  {id:'freienohl',region:'hansewest',name:['Freienohl','Freienohl'],view:[8.1705,51.3742,8500],box:[8.149,51.363,8.193,51.387],span:[1364,2026],usual:1400},
  {id:'fuerstenau',region:'hansewest',name:['Fürstenau','Fürstenau'],view:[7.6769,52.517,8500],box:[7.655,52.505,7.699,52.529],span:[1402,2026],usual:1422},
  {id:'geseke',region:'hansewest',name:['Geseke','Geseke'],view:[8.509,51.641,8500],box:[8.488,51.63,8.532,51.654],span:[946,2026],usual:1400},
  {id:'grevenstein',region:'hansewest',name:['Grevenstein','Grevenstein'],view:[8.1285,51.302,8500],box:[8.107,51.291,8.151,51.315],span:[1320,2026],usual:1400},
  {id:'hachen',region:'hansewest',name:['Hachen','Hachen'],view:[7.9815,51.3786,8500],box:[7.961,51.366,8.005,51.39],span:[1360,2026],usual:1400},
  {id:'hagen',region:'hansewest',name:['Hagen','Hagen'],view:[7.4774,51.3549,8500],box:[7.455,51.344,7.499,51.368],span:[1070,2026],usual:1400},
  {id:'haltern',region:'hansewest',name:['Haltern','Haltern'],view:[7.1866,51.7437,8500],box:[7.165,51.731,7.209,51.755],span:[1289,2026],usual:1400},
  {id:'haseluenne',region:'hansewest',name:['Haselünne','Haselünne'],view:[7.4864,52.6735,8500],box:[7.464,52.662,7.508,52.686],span:[1272,2026],usual:1400},
  {id:'hattingen',region:'hansewest',name:['Hattingen','Hattingen'],view:[7.1834,51.398,8500],box:[7.161,51.386,7.205,51.41],span:[990,2026],usual:1400},
  {id:'hirschberg',region:'hansewest',name:['Hirschberg','Hirschberg'],view:[8.2751,51.4297,8500],box:[8.254,51.418,8.298,51.442],span:[1308,2026],usual:1400},
  {id:'hoerde',region:'hansewest',name:['Hörde','Hörde'],view:[7.5018,51.4884,8500],box:[7.478,51.471,7.522,51.495],span:[1340,2026],usual:1400},
  {id:'hoexter',region:'hansewest',name:['Höxter','Höxter'],view:[9.3817,51.7746,8500],box:[9.359,51.762,9.403,51.786],span:[823,2026],usual:1400},
  {id:'huesten',region:'hansewest',name:['Hüsten','Hüsten'],view:[7.9946,51.4286,8500],box:[7.973,51.417,8.017,51.441],span:[1360,2026],usual:1400},
  {id:'iserlohn',region:'hansewest',name:['Iserlohn','Iserlohn'],view:[7.6986,51.3739,8500],box:[7.676,51.362,7.72,51.386],span:[1030,2026],usual:1400},
  {id:'kallenhardt',region:'hansewest',name:['Kallenhardt','Kallenhardt'],view:[8.4251,51.4534,8500],box:[8.403,51.441,8.447,51.465],span:[1300,2026],usual:1400},
  {id:'kamen',region:'hansewest',name:['Kamen','Kamen'],view:[7.6637,51.5924,8500],box:[7.643,51.58,7.687,51.604],span:[1243,2026],usual:1400},
  {id:'korbach',region:'hansewest',name:['Korbach','Korbach'],view:[8.8715,51.2726,8500],box:[8.852,51.259,8.896,51.283],span:[1188,2026],usual:1400},
  {id:'luedenscheid',region:'hansewest',name:['Lüdenscheid','Lüdenscheid'],view:[7.6328,51.216,8500],box:[7.611,51.204,7.655,51.228],span:[1268,2026],usual:1400},
  {id:'luenen',region:'hansewest',name:['Lünen','Lünen'],view:[7.5231,51.6141,8500],box:[7.502,51.601,7.546,51.625],span:[1265,2026],usual:1400},
  {id:'marsberg',region:'hansewest',name:['Marsberg','Marsberg'],view:[8.8548,51.4599,8500],box:[8.834,51.448,8.878,51.472],span:[900,2026],usual:1400},
  {id:'medebach',region:'hansewest',name:['Medebach','Medebach'],view:[8.7064,51.1975,8500],box:[8.682,51.186,8.726,51.21],span:[1144,2026],usual:1400},
  {id:'melle',region:'hansewest',name:['Melle','Melle'],view:[8.3366,52.2023,8500],box:[8.315,52.191,8.359,52.215],span:[1169,2026],usual:1400},
  {id:'menden',region:'hansewest',name:['Menden','Menden'],view:[7.7956,51.4377,8500],box:[7.773,51.426,7.817,51.45],span:[1276,2026],usual:1400},
  {id:'meppen',region:'hansewest',name:['Meppen','Meppen'],view:[7.2916,52.6903,8500],box:[7.27,52.679,7.314,52.703],span:[834,2026],usual:1400},
  {id:'neheim',region:'hansewest',name:['Neheim','Neheim'],view:[7.9576,51.4538,8500],box:[7.938,51.441,7.982,51.465],span:[1358,2026],usual:1400},
  {id:'neuenrade',region:'hansewest',name:['Neuenrade','Neuenrade'],view:[7.7811,51.2819,8500],box:[7.759,51.27,7.803,51.294],span:[1355,2026],usual:1400},
  {id:'nieheim',region:'hansewest',name:['Nieheim','Nieheim'],view:[9.1108,51.8044,8500],box:[9.089,51.792,9.133,51.816],span:[1243,2026],usual:1400},
  {id:'olpe',region:'hansewest',name:['Olpe','Olpe'],view:[7.8449,51.0298,8500],box:[7.824,51.018,7.866,51.042],span:[1311,2026],usual:1400},
  {id:'peckelsheim',region:'hansewest',name:['Peckelsheim','Peckelsheim'],view:[9.1281,51.5974,8500],box:[9.107,51.585,9.151,51.609],span:[1318,2026],usual:1400},
  {id:'plettenberg',region:'hansewest',name:['Plettenberg','Plettenberg'],view:[7.8737,51.2141,8500],box:[7.85,51.201,7.894,51.225],span:[1397,2026],usual:1417},
  {id:'quakenbrueck',region:'hansewest',name:['Quakenbrück','Quakenbrück'],view:[7.9565,52.6764,8500],box:[7.935,52.664,7.979,52.688],span:[1235,2026],usual:1400},
  {id:'recklinghausen',region:'hansewest',name:['Recklinghausen','Recklinghausen'],view:[7.1977,51.6144,8500],box:[7.176,51.603,7.22,51.627],span:[1017,2026],usual:1400},
  {id:'rheine',region:'hansewest',name:['Rheine','Rheine'],view:[7.4389,52.2786,8500],box:[7.416,52.267,7.46,52.291],span:[838,2026],usual:1400},
  {id:'ruethen',region:'hansewest',name:['Rüthen','Rüthen'],view:[8.4306,51.4911,8500],box:[8.411,51.479,8.455,51.503],span:[1200,2026],usual:1400},
  {id:'schmallenberg',region:'hansewest',name:['Schmallenberg','Schmallenberg'],view:[8.2845,51.1485,8500],box:[8.262,51.136,8.306,51.16],span:[1244,2026],usual:1400},
  {id:'schwerte',region:'hansewest',name:['Schwerte','Schwerte'],view:[7.5691,51.441,8500],box:[7.547,51.429,7.591,51.453],span:[963,2026],usual:1400},
  {id:'schuettorf',region:'hansewest',name:['Schüttorf','Schüttorf'],view:[7.2223,52.3216,8500],box:[7.201,52.31,7.245,52.334],span:[1295,2026],usual:1400},
  {id:'sundern',region:'hansewest',name:['Sundern','Sundern'],view:[8.0044,51.3278,8500],box:[7.983,51.316,8.027,51.34],span:[1310,2026],usual:1400},
  {id:'telgte',region:'hansewest',name:['Telgte','Telgte'],view:[7.7848,51.9835,8500],box:[7.764,51.972,7.808,51.996],span:[1238,2026],usual:1400},
  {id:'unna',region:'hansewest',name:['Unna','Unna'],view:[7.6896,51.5351,8500],box:[7.668,51.523,7.712,51.547],span:[1019,2026],usual:1400},
  {id:'vreden',region:'hansewest',name:['Vreden','Vreden'],view:[6.8232,52.036,8500],box:[6.801,52.024,6.845,52.048],span:[839,2026],usual:1400},
  {id:'warendorf',region:'hansewest',name:['Warendorf','Warendorf'],view:[7.9894,51.952,8500],box:[7.967,51.94,8.011,51.964],span:[1200,2026],usual:1400},
  {id:'warstein',region:'hansewest',name:['Warstein','Warstein'],view:[8.351,51.4471,8500],box:[8.328,51.435,8.372,51.459],span:[1276,2026],usual:1400},
  {id:'wattenscheid',region:'hansewest',name:['Wattenscheid','Wattenscheid'],view:[7.1335,51.4811,8500],box:[7.111,51.469,7.155,51.493],span:[1413,2026],usual:1433},
  {id:'werl',region:'hansewest',name:['Werl','Werl'],view:[7.9133,51.5529,8500],box:[7.892,51.541,7.936,51.565],span:[1024,2026],usual:1400},
  {id:'werne',region:'hansewest',name:['Werne','Werne'],view:[7.635,51.6628,8500],box:[7.613,51.65,7.657,51.674],span:[834,2026],usual:1400},
  {id:'westhofen',region:'hansewest',name:['Westhofen','Westhofen'],view:[7.527,51.4214,8500],box:[7.505,51.41,7.549,51.434],span:[1255,2026],usual:1400},
  {id:'wetter',region:'hansewest',name:['Wetter','Wetter (Ruhr)'],view:[7.4004,51.3884,8500],box:[7.378,51.377,7.422,51.401],span:[1355,2026],usual:1400},
  {id:'wiedenbrueck',region:'hansewest',name:['Wiedenbrück','Wiedenbrück'],view:[8.3122,51.8346,8500],box:[8.288,51.823,8.332,51.847],span:[952,2026],usual:1400},
  {id:'winterberg',region:'hansewest',name:['Winterberg','Winterberg'],view:[8.5353,51.1944,8500],box:[8.511,51.182,8.555,51.206],span:[1265,2026],usual:1400},
  {id:'goldingen',region:'hansecoast',name:['Kuldīga','Kuldīga'],old:[[1918,'Goldingen','Goldingen']],view:[21.9718,56.9692,8500],box:[21.948,56.958,21.998,56.982],span:[1347,2026],usual:1400},
  {id:'hasenpoth',region:'hansecoast',name:['Aizpute','Aizpute'],old:[[1918,'Hasenpoth','Hasenpoth']],view:[21.603,56.72,8500],box:[21.577,56.709,21.627,56.733],span:[1378,2026],usual:1400},
  {id:'kokenhusen',region:'hansecoast',name:['Koknese','Koknese'],old:[[1918,'Kokenhusen','Kokenhusen']],view:[25.4208,56.6393,8500],box:[25.396,56.627,25.446,56.651],span:[1277,2026],usual:1400},
  {id:'lemsal',region:'hansecoast',name:['Limbaži','Limbaži'],old:[[1918,'Lemsal','Lemsal']],view:[24.7139,57.5151,8500],box:[24.688,57.503,24.738,57.527],span:[1385,2026],usual:1405},
  {id:'roop',region:'hansecoast',name:['Straupe','Straupe'],old:[[1918,'Roop','Roop']],view:[24.9473,57.3476,8500],box:[24.921,57.336,24.971,57.36],span:[1356,2026],usual:1400},
  {id:'wolmar',region:'hansecoast',name:['Valmiera','Valmiera'],old:[[1918,'Wolmar','Wolmar']],view:[25.425,57.5388,8500],box:[25.401,57.527,25.451,57.551],span:[1323,2026],usual:1400},
  {id:'belgard',region:'hansecoast',name:['Białogard','Białogard'],old:[[1945,'Belgard','Belgard']],led:true,view:[15.9906,54.0048,8500],box:[15.967,53.993,16.013,54.017],span:[1102,2026],usual:1400},
  {id:'cammin',region:'hansecoast',name:['Kamień Pomorski','Kamień Pomorski'],old:[[1945,'Cammin','Cammin']],led:true,view:[14.7701,53.9727,8500],box:[14.746,53.96,14.792,53.984],span:[1107,2026],usual:1400},
  {id:'damm',region:'hansecoast',name:['Szczecin-Dąbie','Szczecin-Dąbie'],old:[[1945,'Damm','Damm']],led:true,view:[14.6656,53.3956,8500],box:[14.644,53.385,14.69,53.409],span:[1260,2026],usual:1400},
  {id:'gollnow',region:'hansecoast',name:['Goleniów','Goleniów'],old:[[1945,'Gollnow','Gollnow']],led:true,view:[14.8285,53.5637,8500],box:[14.805,53.552,14.851,53.576],span:[1290,2026],usual:1400},
  {id:'greifenberg',region:'hansecoast',name:['Gryfice','Gryfice'],old:[[1945,'Greifenberg','Greifenberg']],led:true,view:[15.1988,53.9144,8500],box:[15.176,53.903,15.222,53.927],span:[1262,2026],usual:1400},
  {id:'koeslin',region:'hansecoast',name:['Koszalin','Koszalin'],old:[[1945,'Köslin','Köslin']],led:true,view:[16.1818,54.1904,8500],box:[16.159,54.178,16.205,54.202],span:[1292,2026],usual:1400},
  {id:'pasewalk',region:'hansecoast',name:['Pasewalk','Pasewalk'],view:[13.9895,53.5054,8500],box:[13.966,53.492,14.012,53.516],span:[1276,2026],usual:1400},
  {id:'ruegenwalde',region:'hansecoast',name:['Darłowo','Darłowo'],old:[[1945,'Rügenwalde','Rügenwalde']],led:true,view:[16.4107,54.4218,8500],box:[16.388,54.41,16.434,54.434],span:[1312,2026],usual:1400},
  {id:'schlawe',region:'hansecoast',name:['Sławno','Sławno'],old:[[1945,'Schlawe','Schlawe']],led:true,view:[16.6796,54.3629,8500],box:[16.656,54.351,16.702,54.375],span:[1317,2026],usual:1400},
  {id:'stolp',region:'hansecoast',name:['Słupsk','Słupsk'],old:[[1945,'Stolp','Stolp']],led:true,view:[17.0316,54.4662,8500],box:[17.008,54.455,17.054,54.479],span:[1265,2026],usual:1400},
  {id:'treptow',region:'hansecoast',name:['Trzebiatów','Trzebiatów'],old:[[1945,'Treptow on the Rega','Treptow an der Rega']],led:true,view:[15.2667,54.0627,8500],box:[15.243,54.051,15.289,54.075],span:[1180,2026],usual:1400},
  {id:'wollin',region:'hansecoast',name:['Wolin','Wolin'],old:[[1945,'Wollin','Wollin']],led:true,view:[14.6158,53.8435,8500],box:[14.592,53.832,14.638,53.856],span:[965,2026],usual:1400},
  {id:'bolsward',region:'hansenl',name:['Bolsward','Bolsward'],view:[5.5227,53.063,8500],box:[5.501,53.05,5.545,53.074],span:[1038,2026],usual:1400},
  {id:'doesburg',region:'hansenl',name:['Doesburg','Doesburg'],view:[6.1347,52.0145,8500],box:[6.112,52.003,6.156,52.027],span:[1237,2026],usual:1400},
  {id:'elburg',region:'hansenl',name:['Elburg','Elburg'],view:[5.8339,52.4483,8500],box:[5.812,52.436,5.856,52.46],span:[1392,2026],usual:1412},
  {id:'hattem',region:'hansenl',name:['Hattem','Hattem'],view:[6.0692,52.4745,8500],box:[6.048,52.462,6.092,52.486],span:[1299,2026],usual:1400},
  {id:'hindeloopen',region:'hansenl',name:['Hindeloopen','Hindeloopen'],view:[5.4003,52.9432,8500],box:[5.377,52.931,5.421,52.955],span:[822,2026],usual:1400},
  {id:'oldenzaal',region:'hansenl',name:['Oldenzaal','Oldenzaal'],view:[6.9287,52.3125,8500],box:[6.906,52.3,6.95,52.324],span:[806,2026],usual:1400},
  {id:'ommen',region:'hansenl',name:['Ommen','Ommen'],view:[6.4233,52.5191,8500],box:[6.401,52.507,6.445,52.531],span:[1248,2026],usual:1400},
  {id:'tiel',region:'hansenl',name:['Tiel','Tiel'],view:[5.4352,51.887,8500],box:[5.415,51.876,5.459,51.9],span:[889,2026],usual:1400},
  {id:'venlo',region:'hansenl',name:['Venlo','Venlo'],view:[6.1693,51.37,8500],box:[6.147,51.359,6.191,51.383],span:[1343,2026],usual:1400},
  {id:'zaltbommel',region:'hansenl',name:['Zaltbommel','Zaltbommel'],view:[5.2495,51.8127,8500],box:[5.226,51.802,5.27,51.826],span:[850,2026],usual:1400},
  {id:'poznan',region:'hansesaxony',name:['Poznań','Poznań'],old:[[1919,'Posen','Posen']],view:[16.9406,52.4096,8500],box:[16.912,52.397,16.956,52.421],span:[968,2026],usual:1400},
  {id:'dinslaken',region:'hansewest',name:['Dinslaken','Dinslaken'],view:[6.7329,51.5615,8500],box:[6.711,51.549,6.755,51.573],span:[1180,2026],usual:1400},
  {id:'emmerich',region:'hansewest',name:['Emmerich','Emmerich'],view:[6.2418,51.832,8500],box:[6.22,51.818,6.264,51.842],span:[700,2026],usual:1400},
  {id:'essen',region:'hansewest',name:['Essen','Essen'],view:[7.0124,51.4576,8500],box:[6.991,51.445,7.035,51.469],span:[845,2026],usual:1400},
  {id:'geldern',region:'hansewest',name:['Geldern','Geldern'],view:[6.3232,51.5176,8500],box:[6.3,51.505,6.344,51.529],span:[1229,2026],usual:1400},
  {id:'grieth',region:'hansewest',name:['Grieth','Grieth'],view:[6.3161,51.787,8500],box:[6.295,51.775,6.339,51.799],span:[1250,2026],usual:1400},
  {id:'kalkar',region:'hansewest',name:['Kalkar','Kalkar'],view:[6.294,51.7384,8500],box:[6.27,51.727,6.314,51.751],span:[1230,2026],usual:1400},
  {id:'lennep',region:'hansewest',name:['Remscheid-Lennep','Remscheid-Lennep'],old:[[1945,'Lennep','Lennep']],view:[7.2576,51.1926,8500],box:[7.235,51.181,7.279,51.205],span:[1276,2026],usual:1400},
  {id:'ratingen',region:'hansewest',name:['Ratingen','Ratingen'],view:[6.85,51.2974,8500],box:[6.827,51.285,6.871,51.309],span:[836,2026],usual:1400},
  {id:'rees',region:'hansewest',name:['Rees','Rees'],view:[6.3965,51.7588,8500],box:[6.375,51.745,6.419,51.769],span:[1040,2026],usual:1400},
  {id:'solingen',region:'hansewest',name:['Solingen','Solingen'],view:[7.0842,51.1714,8500],box:[7.062,51.159,7.106,51.183],span:[965,2026],usual:1400},
  {id:'wipperfuerth',region:'hansewest',name:['Wipperfürth','Wipperfürth'],view:[7.3972,51.1171,8500],box:[7.377,51.105,7.419,51.129],span:[1131,2026],usual:1400},
  {id:'hallesaale',region:'hansesaxony',name:['Halle','Halle'],view:[11.9692,51.4831,8500],box:[11.948,51.471,11.992,51.495],span:[806,2026],usual:1400},
  {id:'merseburg',region:'hansesaxony',name:['Merseburg','Merseburg'],view:[11.999,51.3556,8500],box:[11.977,51.343,12.021,51.367],span:[850,2026],usual:1400},
  {id:'muehlhausen',region:'hansesaxony',name:['Mühlhausen','Mühlhausen'],view:[10.4586,51.2088,8500],box:[10.438,51.195,10.482,51.219],span:[967,2026],usual:1400},
  {id:'naumburg',region:'hansesaxony',name:['Naumburg','Naumburg'],view:[11.8078,51.1527,8500],box:[11.788,51.14,11.832,51.164],span:[1012,2026],usual:1400},
  {id:'sontra',region:'hansesaxony',name:['Sontra','Sontra'],view:[9.935,51.0698,8500],box:[9.914,51.058,9.956,51.082],span:[1368,2026],usual:1400},
  {id:'alfeld',region:'hansesaxony',name:['Alfeld','Alfeld'],view:[9.8243,51.9868,8500],box:[9.803,51.975,9.847,51.999],span:[1258,2026],usual:1400},
  {id:'aschersleben',region:'hansesaxony',name:['Aschersleben','Aschersleben'],view:[11.4551,51.7546,8500],box:[11.434,51.744,11.478,51.768],span:[753,2026],usual:1400},
  {id:'bockenem',region:'hansesaxony',name:['Bockenem','Bockenem'],view:[10.1291,52.0086,8500],box:[10.107,51.997,10.151,52.021],span:[1300,2026],usual:1400},
  {id:'duderstadt',region:'hansesaxony',name:['Duderstadt','Duderstadt'],view:[10.2596,51.5121,8500],box:[10.238,51.5,10.282,51.524],span:[929,2026],usual:1400},
  {id:'gronau',region:'hansesaxony',name:['Gronau (Leine)','Gronau (Leine)'],view:[9.7746,52.0842,8500],box:[9.753,52.072,9.797,52.096],span:[1298,2026],usual:1400},
  {id:'helmstedt',region:'hansesaxony',name:['Helmstedt','Helmstedt'],view:[11.0118,52.2285,8500],box:[10.989,52.216,11.033,52.24],span:[802,2026],usual:1400},
  {id:'nordhausen',region:'hansesaxony',name:['Nordhausen','Nordhausen'],view:[10.7937,51.5026,8500],box:[10.773,51.49,10.817,51.514],span:[927,2026],usual:1400},
  {id:'northeim',region:'hansesaxony',name:['Northeim','Northeim'],view:[9.9997,51.7061,8500],box:[9.978,51.694,10.022,51.718],span:[780,2026],usual:1400},
  {id:'osterode',region:'hansesaxony',name:['Osterode am Harz','Osterode am Harz'],view:[10.2521,51.726,8500],box:[10.229,51.716,10.273,51.74],span:[1136,2026],usual:1400},
  {id:'uelzen',region:'hansesaxony',name:['Uelzen','Uelzen'],view:[10.5604,52.9654,8500],box:[10.539,52.953,10.583,52.977],span:[1270,2026],usual:1400},
  {id:'uslar',region:'hansesaxony',name:['Uslar','Uslar'],view:[9.6361,51.6595,8500],box:[9.613,51.647,9.657,51.671],span:[1006,2026],usual:1400},
  {id:'dubai',region:'gulf',name:['Dubai','Dubai'],view:[55.245,25.185,800],box:[55.081,25.04,55.42,25.32],span:[1800,2026],usual:2026,also:[['Old Dubai on the creek','Das alte Dubai am Creek',55.3,25.267,5000],['Palm Jumeirah','Palm Jumeirah',55.135,25.115,1800]]},
  {id:'abudhabi',region:'gulf',name:['Abu Dhabi','Abu Dhabi'],view:[54.42,24.465,800],box:[54.28,24.36,54.63,24.58],span:[1761,2026],usual:2026,also:[['Abu Dhabi: fort and Corniche','Abu Dhabi: Fort und Corniche',54.355,24.488,5000],['Saadiyat Island','Insel Saadiyat',54.42,24.54,2600]]},
  {id:'newyork',region:'northamerica',name:['New York','New York'],old:[[1664,'New Amsterdam','Neu-Amsterdam']],view:[-73.99,40.735,1700],wide:true,note:['growth between 1897 and 1947 partly estimated','Wachstum zwischen 1897 und 1947 teils geschätzt'],box:[-74.262,40.493,-73.698,40.922],span:[1625,2026],usual:2026,steps:[1625,1664,1776,1811,1835,1860,1888,1898,1925,1947,1970,2001,2026]},
  {id:'boston',region:'northamerica',name:['Boston','Boston'],view:[-71.063,42.354,3000],box:[-71.148,42.312,-71.002,42.394],span:[1630,2026],usual:2026},
  {id:'washington',region:'northamerica',name:['Washington','Washington'],view:[-77.025,38.895,2400],box:[-77.1,38.842,-76.95,38.972],span:[1751,2026],usual:2026},
  {id:'sanfrancisco',region:'northamerica',name:['San Francisco','San Francisco'],old:[[1847,'Yerba Buena','Yerba Buena']],view:[-122.428,37.779,2700],box:[-122.56,37.689,-122.315,37.851],span:[1776,2026],usual:2026,steps:[1776,1799,1845,1851,1857,1876,1893,1906,1915,1936,1947,1965,1991,2026]},
  {id:'sydney',region:'australia',name:['Sydney','Sydney'],view:[151.2085,-33.8655,2300],box:[151.172,-33.895,151.246,-33.837],span:[1788,2026],usual:1900},
  {id:'marrakesh',straight:true,region:'africa',name:['Marrakesh','Marrakesch'],view:[-7.9905,31.6265,2600],box:[-8.038,31.582,-7.947,31.658],span:[1070,2026],usual:1600},
  {id:'cairo',region:'egypt',name:['Cairo','Kairo'],old:[[969,'Babylon and Fustat','Babylon und Fustat']],view:[31.252,30.035,3000],box:[31.198,29.988,31.302,30.082],span:[150,2026],usual:1500},
  {id:'damascus',region:'east',name:['Damascus','Damaskus'],old:[[-300,'Dimashq','Dimaschq']],view:[36.309,33.511,7000],box:[36.265,33.485,36.341,33.539],span:[-950,2026],usual:1200},
  {id:'baghdad',region:'mesopotamia',name:['Baghdad','Bagdad'],view:[44.378,33.34,2900],box:[44.326,33.3,44.444,33.39],span:[762,2026],usual:1200},
  {id:'tehran',region:'persia',name:['Tehran','Teheran'],view:[51.42,35.683,2600],box:[51.363,35.64,51.473,35.73],span:[1554,2026],usual:1880},
  {id:'bangkok',region:'siam',name:['Bangkok','Bangkok'],old:[[1782,'Thonburi','Thonburi']],view:[100.497,13.752,2800],box:[100.452,13.712,100.544,13.792],span:[1500,2026],usual:1850},
  {id:'melbourne',region:'australia',name:['Melbourne','Melbourne'],view:[144.965,-37.815,2600],box:[144.906,-37.855,145.02,-37.775],span:[1837,2026],usual:1900},
  {id:'philadelphia',region:'northamerica',name:['Philadelphia','Philadelphia'],view:[-75.155,39.95,2800],box:[-75.219,39.917,-75.101,39.989],span:[1682,2026],usual:1790},
  {id:'chicago',region:'northamerica',name:['Chicago','Chicago'],view:[-87.63,41.878,2300],box:[-87.698,41.826,-87.566,41.934],span:[1803,2026],usual:1900},
  {id:'villemarie',region:'northamerica',name:['Montreal','Montreal'],old:[[1705,'Ville-Marie','Ville-Marie']],view:[-73.558,45.505,3400],box:[-73.618,45.471,-73.502,45.543],span:[1642,2026],usual:1760},
  {id:'ottawa',region:'northamerica',name:['Ottawa','Ottawa'],old:[[1855,'Bytown','Bytown']],view:[-75.7,45.423,3400],box:[-75.748,45.393,-75.646,45.451],span:[1827,2026],usual:1916},
  {id:'quebec',region:'northamerica',name:['Quebec','Quebec'],view:[-71.209,46.8115,6000],box:[-71.258,46.785,-71.166,46.839],span:[1608,2026],usual:1759},
  {id:'tokyo',region:'fareast',name:['Tokyo','Tokio'],old:[[1868,'Edo','Edo']],view:[139.765,35.685,2200],box:[139.689,35.64,139.821,35.73],span:[1457,2026],usual:1850},
  {id:'kyoto',region:'fareast',name:['Kyoto','Kyoto'],old:[[1100,'Heian-kyō','Heian-kyō']],view:[135.755,35.008,2300],box:[135.698,34.96,135.812,35.06],span:[794,2026],usual:1600},
  {id:'seoul',region:'fareast',name:['Seoul','Seoul'],old:[[1910,'Hanyang','Hanyang'],[1945,'Keijō','Keijō']],view:[126.985,37.572,2800],box:[126.928,37.532,127.032,37.604],span:[1394,2026],usual:1700},
  {id:'bern',region:'north',name:['Bern','Bern'],view:[7.448,46.948,6500],box:[7.406,46.925,7.49,46.971],span:[1191,2026],usual:1650},
  {id:'zurich',region:'north',name:['Zurich','Zürich'],old:[[400,'Turicum','Turicum']],view:[8.541,47.372,6000],box:[8.495,47.343,8.587,47.401],span:[-80,2026],usual:1650},
  {id:'basel',region:'north',name:['Basel','Basel'],old:[[374,'Basilia','Basilia']],view:[7.589,47.558,6000],box:[7.546,47.533,7.632,47.583],span:[-30,2026],usual:1650},
  {id:'geneva',region:'north',name:['Geneva','Genf'],old:[[400,'Genava','Genava']],view:[6.147,46.203,6500],box:[6.103,46.176,6.191,46.23],span:[-58,2026],usual:1650,land:'#6f9468'},
  {id:'augsburg',region:'north',name:['Augsburg','Augsburg'],old:[[450,'Augusta Vindelicum','Augusta Vindelicum']],view:[10.898,48.369,5500],box:[10.857,48.342,10.939,48.396],span:[-8,2026],usual:1600},
  {id:'leipzig',region:'north',name:['Leipzig','Leipzig'],old:[[1165,'Libzi','Libzi']],view:[12.375,51.34,5500],box:[12.317,51.309,12.433,51.371],span:[1015,2026],usual:1750},
  {id:'stuttgart',region:'north',name:['Stuttgart','Stuttgart'],view:[9.18,48.776,6500],box:[9.132,48.748,9.228,48.806],span:[950,2026],usual:1700},
  {id:'thehague',region:'west',name:['The Hague','Den Haag'],view:[4.307,52.08,5500],box:[4.248,52.049,4.366,52.111],span:[1230,2026],usual:1680},
  {id:'delft',region:'west',name:['Delft','Delft'],view:[4.357,52.012,8000],box:[4.325,51.994,4.389,52.03],span:[1075,2026],usual:1650},
  {id:'palermo',region:'italy',name:['Palermo','Palermo'],old:[[-254,'Ziz','Ziz'],[831,'Panormus','Panormus'],[1072,'Balarm','Balarm']],view:[13.361,38.116,4800],box:[13.321,38.087,13.401,38.145],span:[-734,2026],usual:1150},
  {id:'rouen',region:'west',name:['Rouen','Rouen'],old:[[500,'Rotomagus','Rotomagus']],view:[1.092,49.441,6500],box:[1.051,49.418,1.133,49.464],span:[1,2026],usual:1431},
  {id:'uppsala',region:'nordic',name:['Uppsala','Uppsala'],old:[[1273,'Östra Aros','Östra Aros']],view:[17.636,59.862,8000],box:[17.582,59.839,17.69,59.885],span:[1100,2026],usual:1750},
  {id:'reims',region:'west',name:['Reims','Reims'],old:[[400,'Durocortorum','Durocortorum']],view:[4.033,49.254,6000],box:[3.992,49.229,4.074,49.279],span:[-80,2026],usual:1429},
  {id:'cambridge',region:'west',name:['Cambridge','Cambridge'],old:[[410,'Duroliponte','Duroliponte'],[1066,'Grantebrycge','Grantebrycge']],view:[0.119,52.205,7500],box:[0.078,52.182,0.16,52.228],span:[70,2026],usual:1669},
  {id:'york',region:'west',name:['York','York'],old:[[600,'Eboracum','Eboracum'],[866,'Eoforwic','Eoforwic'],[1066,'Jorvik','Jorvik']],view:[-1.081,53.96,7000],box:[-1.121,53.938,-1.041,53.982],span:[71,2026],usual:1190},
  {id:'regensburg',region:'north',name:['Regensburg','Regensburg'],old:[[450,'Castra Regina','Castra Regina']],view:[12.097,49.018,7000],box:[12.056,48.996,12.138,49.04],span:[179,2026],usual:1663},
  {id:'wittenberg',region:'north',name:['Wittenberg','Wittenberg'],view:[12.645,51.867,8500],box:[12.616,51.852,12.674,51.882],span:[1180,2026],usual:1547},
  {id:'pavia',region:'italy',name:['Pavia','Pavia'],old:[[568,'Ticinum','Ticinum']],view:[9.157,45.186,7500],box:[9.126,45.166,9.188,45.206],span:[-89,2026],usual:1360},
  {id:'delhi',region:'india',name:['Delhi','Delhi'],old:[[1533,'Firozabad','Firozabad'],[1857,'Shahjahanabad','Shahjahanabad']],view:[77.23,28.635,2300],box:[77.169,28.574,77.291,28.69],span:[1320,2026],usual:1857},
  {id:'honolulu',region:'northamerica',name:['Honolulu','Honolulu'],view:[-157.86,21.306,4500],box:[-157.899,21.276,-157.817,21.338],span:[1809,2026],usual:1893},
  {id:'pyongyang',region:'fareast',name:['Pyongyang','Pjöngjang'],view:[125.755,39.028,3200],box:[125.702,38.988,125.808,39.068],span:[427,2026],usual:1894},
  {id:'strasbourg',region:'west',name:['Strasbourg','Straßburg'],old:[[500,'Argentoratum','Argentoratum']],view:[7.75,48.582,5000],box:[7.701,48.555,7.799,48.609],span:[-12,2026],usual:1681},
  {id:'calcutta',region:'india',name:['Kolkata','Kalkutta'],old:[[2000,'Calcutta','Kalkutta']],view:[88.348,22.565,2700],box:[88.308,22.52,88.396,22.61],span:[1690,2026],usual:1850},
  {id:'bologna',region:'italy',name:['Bologna','Bologna'],old:[[500,'Bononia','Bononia']],view:[11.343,44.494,6500],box:[11.305,44.469,11.381,44.519],span:[-189,2026],usual:1530},
  {id:'thessaloniki',region:'greece',name:['Thessaloniki','Thessaloniki'],old:[[1430,'Thessalonica','Thessalonike'],[1912,'Selanik','Selanik']],view:[22.948,40.635,5500],box:[22.91,40.608,22.986,40.662],span:[-315,2026],usual:390},
  {id:'portsmouth',region:'west',name:['Portsmouth','Portsmouth'],view:[-1.095,50.8,6000],box:[-1.138,50.773,-1.052,50.827],span:[1180,2026],usual:1805},
  {id:'kassel',region:'north',name:['Kassel','Kassel'],view:[9.495,51.314,6500],box:[9.384,51.289,9.538,51.339],span:[1150,2026],usual:1762,relief:[1770,1943]},
  {id:'leiden',region:'west',name:['Leiden','Leiden'],view:[4.493,52.159,8000],box:[4.455,52.139,4.531,52.179],span:[1050,2026],usual:1650},
  {id:'roskilde',region:'nordic',name:['Roskilde','Roskilde'],view:[12.08,55.643,9500],box:[12.048,55.627,12.112,55.659],span:[980,2026],usual:1157},
  {id:'nanjing',region:'fareast',name:['Nanjing','Nanjing'],old:[[589,'Jiankang','Jiankang'],[1368,'Jinling','Jinling']],view:[118.79,32.045,2100],box:[118.726,31.987,118.854,32.103],span:[229,2026],usual:1400},
  {id:'gaza',region:'east',name:['Gaza','Gaza'],view:[34.462,31.508,7500],box:[34.426,31.479,34.498,31.537],span:[-1500,2026],usual:1799},
  {id:'tripolilibya',region:'africa',name:['Tripoli','Tripolis'],old:[[640,'Oea','Oea']],view:[13.182,32.895,6500],box:[13.146,32.872,13.218,32.918],span:[-500,2026],usual:1804},
  {id:'messina',region:'italy',name:['Messina','Messina'],old:[[-490,'Zancle','Zankle'],[830,'Messana','Messana']],view:[15.553,38.192,6500],box:[15.521,38.165,15.585,38.219],span:[-730,2026],usual:1190},
  {id:'xian',region:'fareast',name:['Xi’an','Xi’an'],old:[[1369,'Chang’an','Chang’an']],view:[108.945,34.255,2300],box:[108.884,34.223,109.006,34.313],span:[583,2026],usual:750},
  {id:'beijing',region:'fareast',name:['Beijing','Peking'],old:[[1153,'Nanjing of the Liao','Nanjing der Liao'],[1215,'Zhongdu','Zhongdu'],[1267,'Yanjing','Yanjing'],[1369,'Dadu','Dadu'],[1403,'Beiping','Beiping']],view:[116.388,39.916,2300],box:[116.29,39.84,116.47,40],span:[938,2026],usual:1750},
  {id:'athens',relief:[-600,600],region:'greece',name:['Athens','Athen'],view:[23.725,37.9735,2300],box:[23.615,37.92,23.75,37.995],span:[-800,2026],usual:-410},
  {id:'sparta',region:'greece',name:['Sparta','Sparta'],view:[22.4285,37.079,2600],box:[22.405,37.03,22.46,37.095],span:[-800,600],usual:250},
  {id:'giza',region:'egypt',name:['Giza','Gizeh'],view:[31.1328,29.9762,7500],box:[31.115,29.96,31.15,29.99],span:[-2600,640],usual:-2480},
  {id:'saqqara',region:'egypt',name:['Saqqara and Abusir','Sakkara und Abusir'],view:[31.2165,29.8715,7500],box:[31.19,29.822,31.24,29.91],span:[-3000,850],usual:-360},
  {id:'dahshur',region:'egypt',name:['Dahshur','Dahschur'],view:[31.2145,29.804,5000],box:[31.195,29.78,31.24,29.822],span:[-2600,640],usual:-1840},
  {id:'thebes',region:'egypt',name:['Thebes','Theben'],view:[32.624,25.72,2300],box:[32.57,25.68,32.68,25.765],span:[-2050,640],usual:-1160,also:[['Karnak','Karnak',32.6575,25.7175,12000],['Valley of the Kings','Tal der Könige',32.6014,25.7402,24000],['Deir el-Bahari','Deir el-Bahari',32.6072,25.7378,24000]]},
  {id:'memphis',region:'egypt',name:['Memphis','Memphis'],view:[31.2555,29.8545,5000],box:[31.235,29.835,31.27,29.87],span:[-3000,640],usual:-580,also:[['Temple of Ptah','Ptah-Tempel',31.2543,29.8508,15000],['Palace of Apries','Palast des Apries',31.255,29.8615,14000]]},
  {id:'amarna',region:'egypt',name:['Amarna','Amarna'],view:[30.8985,27.6475,7500],box:[30.87,27.605,30.94,27.685],span:[-1347,-1316],usual:-1335},
  {id:'abydos',region:'egypt',name:['Abydos','Abydos'],view:[31.916,26.184,5000],box:[31.9,26.165,31.935,26.2],span:[-3300,640],usual:-1200},
  {id:'dendera',region:'egypt',name:['Dendera','Dendera'],view:[32.6701,26.1422,24000],box:[32.665,26.137,32.675,26.147],span:[-2300,640],usual:150},
  {id:'edfu',region:'egypt',name:['Edfu','Edfu'],view:[32.8728,24.9778,20000],box:[32.865,24.97,32.885,24.985],span:[-2400,640],usual:-50},
  {id:'komombo',region:'egypt',name:['Kom Ombo','Kom Ombo'],view:[32.9284,24.4521,28000],box:[32.922,24.446,32.936,24.458],span:[-1450,640],usual:100},
  {id:'elephantine',region:'egypt',name:['Elephantine','Elephantine'],view:[32.8864,24.0852,14000],box:[32.875,24.07,32.91,24.11],span:[-3200,850],usual:-20},
  {id:'philae',region:'egypt',name:['Philae','Philae'],note:['moved to the island of Agilkia by 1980','bis 1980 auf die Insel Agilkia versetzt'],view:[32.8842,24.0254,28000],box:[32.872,24.012,32.897,24.039],span:[-690,640],usual:300},
  {id:'abusimbel',region:'egypt',name:['Abu Simbel','Abu Simbel'],note:['moved up from the river 1964–1968','1964–1968 vom Ufer nach oben versetzt'],view:[31.626,22.3374,30000],box:[31.62,22.332,31.632,22.343],span:[-1265,640],usual:-1230},
  {id:'tanis',region:'egypt',name:['Tanis','Tanis'],view:[31.8815,30.9775,11000],box:[31.873,30.967,31.893,30.985],span:[-1070,640],usual:-370},
  {id:'angkor',region:'siam',name:['Angkor','Angkor'],view:[103.867,13.4335,2300],box:[103.74,13.32,104,13.48],span:[800,2026],usual:1210,also:[['Angkor Wat','Angkor Wat',103.8667,13.4125,11000],['Bayon and the royal palace','Bayon und Königspalast',103.8582,13.4445,11000],['Ta Prohm','Ta Prohm',103.8895,13.4348,14000],['Roluos','Roluos',103.9737,13.3445,7000]]},
  {id:'ayutthaya',region:'siam',name:['Ayutthaya','Ayutthaya'],view:[100.5625,14.3535,4200],box:[100.53,14.32,100.61,14.39],span:[1324,2026],usual:1690,also:[['Royal palace and Wat Phra Si Sanphet','Königspalast und Wat Phra Si Sanphet',100.5583,14.3575,13000]]},
  {id:'sukhothai',region:'siam',name:['Sukhothai','Sukhothai'],view:[99.704,17.0195,7000],box:[99.685,16.99,99.727,17.035],span:[1200,2026],usual:1380},
  {id:'tikal',region:'maya',name:['Tikal','Tikal'],view:[-89.6225,17.2222,8500],box:[-89.645,17.205,-89.6,17.24],span:[-350,900],usual:800},
  {id:'palenque',region:'maya',name:['Palenque','Palenque'],view:[-92.0456,17.4838,15000],box:[-92.062,17.474,-92.03,17.495],span:[431,820],usual:750},
  {id:'chichen',region:'maya',name:['Chichén Itzá','Chichén Itzá'],view:[-88.569,20.6815,11000],box:[-88.585,20.66,-88.553,20.698],span:[750,1250],usual:1100},
  {id:'uxmal',region:'maya',name:['Uxmal','Uxmal'],view:[-89.7713,20.3603,14000],box:[-89.787,20.346,-89.756,20.374],span:[600,1000],usual:910},
  {id:'copan',region:'maya',name:['Copán','Copán'],view:[-89.1415,14.838,15500],box:[-89.162,14.825,-89.118,14.853],span:[426,822],usual:810},
  {id:'calakmul',region:'maya',name:['Calakmul','Calakmul'],view:[-89.81,18.1062,10000],box:[-89.83,18.088,-89.793,18.122],span:[-400,909],usual:700},
  {id:'yaxchilan',region:'maya',name:['Yaxchilán','Yaxchilán'],view:[-90.9654,16.8987,15000],box:[-90.982,16.886,-90.948,16.912],span:[359,808],usual:770},
  {id:'tulum',region:'maya',name:['Tulum','Tulum'],view:[-87.4293,20.2148,16000],box:[-87.44,20.206,-87.418,20.224],span:[1200,1550],usual:1450},
  {id:'tenochtitlan',region:'mexico',name:['Tenochtitlan and Tlatelolco','Tenochtitlan und Tlatelolco'],view:[-99.1335,19.4375,2600],box:[-99.2,19.365,-99.085,19.495],span:[1325,1521],usual:1519,also:[['Sacred precinct','Heiliger Bezirk',-99.1323,19.4343,15000],['Tlatelolco','Tlatelolco',-99.1374,19.4512,16000]]},
  {id:'cempoala',region:'mexico',name:['Cempoala','Cempoala'],view:[-96.4037,19.4472,16000],box:[-96.415,19.438,-96.395,19.455],span:[1200,1521],usual:1519},
  {id:'tula',region:'mexico',name:['Tula','Tula'],view:[-99.3408,20.0637,16000],box:[-99.362,20.042,-99.322,20.082],span:[650,1175],usual:1100},
  {id:'teotihuacan',region:'mexico',name:['Teotihuacan','Teotihuacán'],view:[-98.847,19.6905,5500],box:[-98.878,19.662,-98.812,19.712],span:[-100,650],usual:500},
  {id:'cusco',region:'inca',name:['Cusco','Cusco'],view:[-71.978,-13.5155,8500],box:[-72.0,-13.54,-71.95,-13.49],span:[1200,1536],usual:1530,also:[['Sacsayhuamán','Sacsayhuamán',-71.9824,-13.5082,16000]]},
  {id:'machupicchu',region:'inca',name:['Machu Picchu','Machu Picchu'],view:[-72.5449,-13.1635,32000],box:[-72.557,-13.178,-72.533,-13.148],span:[1420,1532],usual:1500},
  {id:'ollantaytambo',region:'inca',name:['Ollantaytambo','Ollantaytambo'],view:[-72.2642,-13.2569,20000],box:[-72.282,-13.27,-72.25,-13.245],span:[1440,1540],usual:1530},
  {id:'pisac',region:'inca',name:['Pisac','Pisac'],view:[-71.8436,-13.4112,11000],box:[-71.862,-13.43,-71.832,-13.392],span:[1440,1533],usual:1500},
  {id:'choquequirao',region:'inca',name:['Choquequirao','Choquequirao'],view:[-72.8738,-13.3936,20000],box:[-72.885,-13.405,-72.86,-13.38],span:[1471,1572],usual:1530},
  {id:'vilcashuaman',region:'inca',name:['Vilcashuamán','Vilcashuamán'],view:[-73.9545,-13.6532,24000],box:[-73.965,-13.665,-73.94,-13.642],span:[1440,1533],usual:1500},
  {id:'huanuco',region:'inca',name:['Huánuco Pampa','Huánuco Pampa'],view:[-76.8145,-9.8752,16000],box:[-76.832,-9.892,-76.798,-9.858],span:[1470,1539],usual:1530},
  ...castlePlans,
  // The Gothic churches. Those within the plan of a city are drawn on it from close up, so they come after it.
  ...cathedrals,
]
// The smaller sites of Egypt, each with its main temple or what is known to have stood there. All are in one file.
export const egyptBox=[24.6,21.8,36.2,31.75]
const parts={d:['Delta','Delta'],m:['Memphis to the Faiyum','Memphis bis Faijum'],c:['Middle Egypt','Mittelägypten'],u:['Upper Egypt','Oberägypten'],n:['Nubia','Nubien'],o:['Oases and deserts','Oasen und Wüsten']}
const theme={credit:'Orbiseum',source:'https://github.com/h3pdesign/Orbiseum/blob/main/docs/history-of-the-world.md#city-plans'}
const ink={text:'#33211a',halo:'#fbf5e4',district:'#6b3f20',ground:'#ecdcb8',land:'#d1c2a6',edge:'#a98d5f',wall:'#7a2a1c',street:'#fffaf0',kerb:'#b39a72',water:'#2c7178',shore:'#174a5a',limit:'#8a2a17',fringe:'#8a6c3f',stone:'#5d4034',rail:'#4b4f58',fresh:'#ffb000'}
const fills={r:ink.street,h:ink.water,i:ink.ground,o:'#8fae66',v:'#c4452e',a:'#e6cd8c',x:'#ad9268',b:'#a3668c',t:'#b9543a',m:'#4f9aa0',s:'#7d5a9c',n:'#8a6b4a',p:'#e0b04c',f:'#6b5a50',k:'#efe8d2',d:'#5f6b48',c:'#4a3527',u:'#8b8f92',l:'#3f6a94',j:'#c98f62',A:'#e6cd8c',F:'#e9cfa6',V:'#f8ebd2',P:'#5a2c20',T:'#7a2a1c'}
// Quarters take these in turn, so that neighbours differ.
const quarters=['#b9737c','#c79a4b','#7d9a72','#7f8fb0']
// What lies below comes first. Lines have a place in this order too. The last ones are the inside of a church: floor,
// main vessel, ribs of the vaults, piers and towers.
const order='gvhijoBaArekdqxbtmsnpfcluwFVLPT',indoors='FVLP'
// Screen pixels per degree from which names of each rank show, and from which plans show at all.
const steps=[3500,9000,17000,34000,150000,400000],near=1400,wideNear=1000,early=.57,afar=.28,few=8,most=30,church=90000
// Here the lines of water are aqueducts, drawn like those outside the city. Elsewhere they are rivers and canals.
const aqueducts=new Set(['rome','constantinople','caesarea','split','aquincum','merida'])
const serif='Georgia,"Times New Roman",serif',long=400
// How wide a street or wall is on the screen.
const streetWide=(rank,metre)=>Math.max(1,Math.min(14,[16,9,6,5][rank]*metre))
const wallWide=metre=>Math.max(1.9,Math.min(6,4*metre))
// The pieces of a line within the map, so that a name finds its middle there.
function inside(line,w,h){
  const out=[]
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    if(!a||!b)continue
    let from=0,to=1
    for(const [start,way,end] of [[a[0],b[0]-a[0],w],[a[1],b[1]-a[1],h]]){
      if(!way){if(start<0||start>end)to=-1;continue}
      const one=-start/way,two=(end-start)/way
      from=Math.max(from,Math.min(one,two));to=Math.min(to,Math.max(one,two))
    }
    if(from>=to)continue
    const at=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
    if(from>0||!out.length||!out.at(-1))out.push(...out.length?[null]:[],at(from))
    out.push(at(to))
    if(to<1)out.push(null)
  }
  return out
}
const pale=['pale: position or shape uncertain','blass: Lage oder Form unsicher'],rising=['pale: still being built · piers and vaults schematic','blass: noch im Bau · Pfeiler und Gewölbe schematisch']
const dated=(year,german)=>year<0?-year+(german?' v. Chr.':' BCE'):String(year)

// The year of a city that stands for the visible ones, or null if it did not exist then or its plan has ended.
export function yearShown({span:[first,last],usual},years){
  if(!years)return usual
  const [from,to]=years
  if(to<first||from>last)return null
  return to-from>long&&from<=usual&&to>=usual?usual:Math.min(to,last)
}
export const nameIn=({name,old=[]},year,german)=>(old.find(([until])=>year<until)?.slice(1)||name)[german]
// The name in a list of plans.
export function listName(plan,year,german){
  const name=nameIn(plan,year,german),before=plan.led&&plan.old.at(-1)[1+german]
  return before&&before!==name?`${before} (${name})`:name
}
// Whether something stood in a year or at any time until a later one.
export const stands=([,,from,to],year,until=year)=>(from??-Infinity)<=until&&(to??Infinity)>=year
const within=([w,s,e,n],lon,lat,by=0)=>lon>w-by&&lon<e+by&&lat>s-by&&lat<n+by
// The plan of a town or site on a map, by its place and one of its names.
export const planOf=({points:[lon,lat],plan},names)=>{
  const at=plan&&cities.find(c=>c.id===plan)
  // A castle on the plan of its town opens it where the castle stands.
  return at?{...at,view:at.name.some(name=>names.includes(name))?at.view:[lon,lat,Math.max(at.view[2],24000)]}:cities.find(c=>within(c.box,lon,lat,.02)&&[c.name,...(c.old||[]).map(o=>o.slice(1))].some(pair=>pair.some(name=>names.includes(name))))
}
let egypt
const sitesOfEgypt=()=>egypt??=read('plans/egypt').catch(error=>{egypt=null;throw error})
const planOfSite=({name,at,zoom,items})=>({id:'egypt/'+name[0],site:name[0],name,items,view:[...at,zoom],span:[Math.min(...items.map(i=>i[2]??-3000)),640]})
// One copy of each file for the map and the stages, so that a stage can name the rows that stand.
const asked={},planFile=name=>asked[name]??=read('plans/'+name).catch(error=>{delete asked[name];throw error})
// A plan with its parts as they stand in its file.
export async function withParts(plan){
  if(plan.items)return plan
  const {items,unit,ruins}=await planFile(plan.id)
  return {...plan,items,unit,ruins}
}
// The same for the smaller sites of Egypt, which arrive with their file.
export async function siteOf({points:[lon,lat]}){
  if(!within(egyptBox,lon,lat))return
  const far=({at})=>Math.hypot(at[0]-lon,at[1]-lat),[site]=(await sitesOfEgypt()).toSorted((a,b)=>far(a)-far(b))
  return far(site)<.03?planOfSite(site):undefined
}
const sure=[null,['Position known, shape simplified','Lage bekannt, Form vereinfacht'],['Position or shape uncertain','Lage oder Form unsicher']]
const what={A:['Cloister or court','Kreuzgang oder Hof'],T:['Tower','Turm'],v:['Destroyed quarter','Zerstörtes Viertel'],e:['Railway','Eisenbahn'],g:['City','Stadt'],h:['Water','Gewässer'],i:['Land in antiquity','Antikes Land'],w:['Wall','Mauer'],q:['Aqueduct or canal','Aquädukt oder Kanal'],r:['Street','Straße'],B:['Boundary','Grenze'],j:['District','Stadtteil'],a:['Square','Platz'],t:['Temple or church','Tempel oder Kirche'],x:['Building','Bauwerk'],s:['Theatre, arena or ball court','Theater, Arena oder Ballspielplatz'],m:['Baths','Thermen'],b:['Palace or house','Palast oder Haus'],f:['Fortress','Festung'],n:['Tomb','Grab'],p:['Pyramid','Pyramide'],o:['Garden','Garten'],k:['Bank of earth','Erdwall'],d:['Ditch','Graben'],c:['Pits or post holes','Gruben oder Pfostenlöcher'],u:['Sarsen stones','Sarsensteine'],l:['Bluestones','Blausteine']}
const spell=(from,to)=>[0,1].map(german=>from!=null&&to!=null?dated(from,german)+(german?' bis ':' to ')+dated(to,german):from!=null?(german?'ab ':'from ')+dated(from,german):to!=null?(german?'bis ':'until ')+dated(to,german):'')

// Points in turn, from numbers that count from the one before.
function flat(numbers,unit){
  let x=0,y=0
  return numbers.map((v,i)=>(i%2?y+=v:x+=v)/unit)
}
// Whether rivers, shores, streets or built-up land were cut off at the south, east, north and west of a box.
function cutAt({items,unit=1e6},box){
  const on=[1,2,3,0].map(side=>[side%2,box[side]]),cut=[false,false,false,false]
  for(const [kind,,,,,,,,,,areas,lines] of items)if('ghre'.includes(kind))for(const [list,least] of [[areas,2],[lines,1]])for(const numbers of list){
    const points=flat(numbers,unit)
    on.forEach(([axis,at],n)=>{
      let hits=0
      for(let i=axis;i<points.length&&!cut[n];i+=2)if(Math.abs(points[i]-at)<3e-6&&++hits===least)cut[n]=true
    })
  }
  return cut
}
// The year from which the frame of a plan cuts through the town as it is today, or nothing. Such a plan has a file with the
// town beyond its frame, see scripts/suburbs.py, which goes by the same rule.
export function cutSince({items,unit=1e6},box){
  let since=null
  for(const [kind,rank,first,last,,,,,,,areas] of items)if(kind==='g'&&rank===9&&last===null){
    let cut=0
    for(const numbers of areas){
      const points=flat(numbers,unit),n=points.length
      for(let i=0;i<n;i++){
        const axis=i%2,other=i+1-2*axis,on=v=>Math.abs(v-box[axis])<4e-6?0:Math.abs(v-box[axis+2])<4e-6?2:-1,side=on(points[i])
        if(side>=0&&side===on(points[(i+2)%n]))cut+=Math.abs(points[other]-points[(other+2)%n])/(box[3-axis]-box[1-axis])
      }
    }
    if(cut>.03)since=Math.min(since??Infinity,first??-Infinity)
  }
  return since
}
// What the card of a part says.
export const openPart=(row,unit)=>({...unpack([row],unit)[0],theme})
// faded: also with the ends of streets apart, see landscape.js.
// Columns, walls and seats of scripts/building_plans.py follow the row of their building.
export const inner=row=>row?.[1]===5&&!row[5]&&indoors.includes(row[0])
export function unpack(items,unit=1e6,straight=false,faded=false,wide=false){
  let quarter=0
  const outline=points=>measured(points,unit)
  // Water lies on the tint of a quarter, but where a plan has ancient land in the water, the tint covers both.
  const land=items.some(([kind])=>kind==='i'),depth=({kind,areas})=>kind==='j'&&areas.length&&!land?order.indexOf('v')+.5:order.indexOf(kind)
  const made=soften(items.map((row,at)=>{
    const [kind,rank,from,to,certainty,en,de,lon,lat,half,areas,lines,note]=row
    return {row,kind,rank,certainty,tint:kind==='j'&&areas.length?quarters[quarter++%quarters.length]:null,name:[en,de],points:[lon,lat],half,
      areas:areas.map(r=>flat(r,unit)),lines:lines.map(r=>flat(r,unit)),
      about:{names:[en,de],dates:spell(from,to),text:[0,1].map(i=>[what[kind]?.[i],sure[certainty]?.[i],inner(items[at+1])&&!inner(row)&&items[at+1][4]&&['Inside partly estimated','Inneres teils geschätzt'][i],note?.[i]].filter(Boolean).join(' · ')),colour:fills[kind]||ink.wall}}
  }),straight,wide)
  return (faded?openEnds(made,unit):made).map(item=>({...item,areas:item.areas.map(outline),lines:item.lines.map(outline)})).sort((a,b)=>depth(a)-depth(b))
}
// Where the remains of sites.txt lie.
const ancient=[-12,20,50,58]
const old=(years)=>!years||years[0]<=640&&years[1]>=-2500

// How strong the parts of a plan are at so many times the zoom from which it is the map of the place. First its ground takes
// over from the outline of the city or grows out of the map, then its waters and walls follow, then its streets and houses.
const ramp=(v,from,to)=>{const t=Math.max(0,Math.min(1,(v-from)/(to-from)));return t*t*(3-2*t)}
export const arriving=(near,since=1)=>({ground:since*ramp(near,early,1),frame:since*ramp(near,.72,1.2),detail:since*ramp(near,.85,1.65)})
const EASE=350

export function plans(draw){
  const files={},at=[0,0,0],fight=siege(draw)
  let siegePanel=null
  // The city or site whose development is open: {plan, year, since}, see src/cityStages.js.
  // On the way to a new date, rows holds what stands already and growth how far its new ground has spread, see src/stages.js.
  let sites,stage=null
  // Each file is asked for once and drawn when it is there.
  function file(name,prepare,get=()=>planFile(name)){
    if(!(name in files)){
      files[name]=null
      get().then(data=>{files[name]=prepare(data);draw()}).catch(()=>setTimeout(()=>delete files[name],5000))
    }
    return files[name]
  }
  const items=(data,{box,straight,wide})=>({cut:cutAt(data,box),beyond:cutSince(data,box),bare:data.items.some(([kind,rank])=>kind==='g'&&rank===8),items:unpack(data.items,data.unit,straight,true,wide),ruins:data.ruins.map(([years,rings,walls])=>({years:[0,0,...years],rings:rings.flat().map(r=>shape(r,1e6)),walls:walls.map(w=>shape(w,1e6))}))})
  const cell=data=>data.map(site=>({items:unpack(site.items),ruins:[{years:[],rings:[],walls:site.walls.map(w=>shape(w,1e6))}],plain:site.plain.map(([kind,rings])=>({kind,rings:rings.map(r=>shape(r,1e6))}))}))
  const sizeOf=view=>view.projection.scale()*Math.PI/180,seenFrom=c=>c.wide?wideNear:near
  // The city whose plan fills the view, or with `soon` the one whose plan begins to show.
  function here(view,soon){
    const by=soon?early:1,size=sizeOf(view)/by
    // The buttons of the siege are there only while its year is among the visible ones.
    if(siegePanel){
      const {part,year}=siegePanel,away=Boolean(view.years)&&stage?.year!==year&&(view.years[0]>year||view.years[1]<year)
      if(part.hidden!==away)part.hidden=away
    }
    if(size<wideNear)return null
    if(stage&&!stage.plan.site&&size>=seenFrom(stage.plan)&&within(stage.plan.box,view.lon,view.lat,.02))return {...cities.find(c=>c.id===stage.plan.id),year:stage.year,since:stage.since,rows:stage.rows,growth:stage.growth}
    // Two plans of one place, such as Aquincum and Budapest, follow each other.
    const beside=by=>{
      const found=cities.filter(c=>size>=seenFrom(c)&&within(c.box,view.lon,view.lat,by)&&yearShown(c,view.years)!==null),far=({view:[lon,lat]})=>Math.hypot(lon-view.lon,lat-view.lat)
      // Castles can lie so close together that their plans overlap.
      return found.some(c=>!c.inside&&(c.region.startsWith('castles')||c.region==='loire'))?found.sort((a,b)=>far(a)-far(b))[0]:found[0]
    },found=beside(0)||beside(.02)
    return found?{...found,year:yearShown(found,view.years)}:null
  }
  // How exact the parts of a plan are that stand in its year, as 0 known outline, 1 simplified, 2 uncertain.
  // The answer lasts until the plan or its year changes.
  let sorted={}
  function certain({id,year,rows}){
    const items=files[id]?.items||[]
    if(sorted.items!==items||sorted.year!==year||sorted.rows!==rows)sorted={items,year,rows,list:items.filter(i=>!inner(i.row)&&(rows?rows.has(i.row):stands(i.row,year))).map(i=>i.certainty)}
    return sorted.list
  }
  // The city whose plan is drawn, and how far it has arrived. Once drawn it stays while a part of it is in view, and a file that
  // arrives late appears gently.
  let led=null,ease=0
  // For the roads and railways of the maps: ends are the main streets that leave the town of this year, with its grounds, and
  // tracks tells where the plan has railways of its own, as a frame with the sides at which it fades out.
  let known={}
  function lead(view){
    let city=here(view,true)
    if(!city&&led){
      const c=led.city,size=sizeOf(view),[w,s,e,n]=known.id===c.id&&known.far?.box||c.box,wide=Math.hypot(view.w,view.h)/2/size,year=yearShown(c,view.years)
      if(year!==null&&size>=seenFrom(c)*early&&Math.abs(view.lat-(s+n)/2)<wide+(n-s)/2&&Math.abs(view.lon-(w+e)/2)*Math.cos(view.lat*Math.PI/180)<wide+(e-w)/2)city={...cities.find(o=>o.id===c.id),year}
    }
    if(!city){led=null;return null}
    if(led?.city.id!==city.id)led={since:0}
    led.city=city
    if(file(city.id,data=>items(data,city))&&!led.since)led.since=performance.now()
    const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches,past=!led.since?0:calm?1:Math.min(1,(performance.now()-led.since)/EASE+.05)
    if(led.since&&past<1&&!ease)ease=setTimeout(()=>{ease=0;draw()},16)
    return {city,...arriving(sizeOf(view)/seenFrom(city),past),...joints(city)}
  }
  function joints(city){
    const data=files[city.id],{id,year,rows}=city
    if(!data)return {}
    const far=further({...data,city,year})
    if(known.data!==data||known.year!==year||known.rows!==rows||known.far!==far){
      const now=data.items.filter(i=>shown(i,{year,rows})),grounds=now.filter(i=>i.kind==='g'&&i.rank!==8)
      known={id,data,year,rows,far,ways:{
        grounds,ends:gates(grounds,now.filter(i=>i.kind==='r')),box:city.box,
        tracks:now.some(i=>i.kind==='e')?far?[far.box,[true,true,true,true],.3]:[city.box,data.cut]:null
      }}
    }
    return {ways:known.ways}
  }
  // The churches in view that lie on the plan of a city, once there is room for their piers.
  const churchesOn=(host,view)=>{
    const size=sizeOf(view)
    const wide=Math.hypot(view.w,view.h)/2/size,k=Math.cos(view.lat*Math.PI/180)
    return cities.filter(c=>c.inside===host&&size>=(c.from||church)&&Math.hypot((c.view[0]-view.lon)*k,c.view[1]-view.lat)<wide+.001)
  }
  // The smaller sites of Egypt in view, with what stood there at any time of the visible years.
  function temples(view){
    const size=sizeOf(view),years=view.years||[-Infinity,640]
    if(size<near||years[0]>640||!within(egyptBox,view.lon,view.lat))return []
    const wide=Math.hypot(view.w,view.h)/2/size,k=Math.cos(view.lat*Math.PI/180)
    return (file('egypt',data=>data.map(site=>({...site,plan:planOfSite(site),items:unpack(site.items)})),sitesOfEgypt)||[])
      .filter(({at:[lon,lat],reach})=>Math.hypot((lon-view.lon)*k,lat-view.lat)<wide+reach).map(site=>({...site,ruins:[],...stage?.plan.site===site.name[0]?{years:[stage.year,stage.year],since:stage.since,rows:stage.rows,growth:stage.growth}:{years}}))
  }
  // The plan whose development can be shown here: the city, or else the nearest site of Egypt.
  function nearest(view){
    const city=here(view)
    // A church in the middle of the view has a development of its own.
    const inner=city&&!stage&&churchesOn(city.id,view).find(c=>Math.hypot((c.view[0]-view.lon)*Math.cos(view.lat*Math.PI/180),c.view[1]-view.lat)<6e-4)
    if(inner)return {...inner,year:yearShown(inner,view.years)??inner.usual}
    if(city||sizeOf(view)<few*500)return city
    const far=({at:[lon,lat]})=>Math.hypot(lon-view.lon,lat-view.lat),[site]=temples(view).sort((a,b)=>far(a)-far(b))
    return site&&far(site)<site.reach+.005?site.plan:null
  }
  // Whether something is drawn here with its dates, so that a map leaves out its own undated outline.
  function covers(view){
    const city=here(view),found=temples(view).flatMap(({items})=>items.filter(i=>i.areas.length))
    return ([lon,lat])=>Boolean(city&&within(city.box,lon,lat)||found.some(({points:[x,y],half})=>Math.hypot(x-lon,y-lat)<Math.min(half,3e-4)))
  }
  const shown=({row,name},{year,years,without,rows})=>!without?.includes(name[0])&&(rows?rows.has(row):years?stands(row,...years):year===undefined||stands(row,year))
  const added=(item,part)=>item.row[2]!==null&&item.row[2]>part.since&&shown(item,part)
  function scene(view,main=here(view)){
    const size=sizeOf(view),list=temples(view)
    if(size<near/3||!main&&!within(ancient,view.lon,view.lat))return list
    if(main){
      const host=main.inside&&cities.find(c=>c.id===main.inside),inner=churchesOn(host?host.id:main.id,view).filter(c=>c.id!==main.id&&main.year>=c.span[0]&&main.year<=c.span[1])
        .map(c=>({hides:c.hides,box:c.from&&c.box,data:file(c.id,data=>items(data,c))})).filter(c=>c.data)
      const named=new Set([...inner,main].flatMap(c=>c.hides||[])),boxes=[...inner,main.from&&main].map(c=>c?.box).filter(Boolean)
      // Shapes without a name that lie wholly on the ground of a castle are the simpler ones of the city too.
      const hides=({kind,name,points:[x,y],half})=>name[0]?named.has(name[0]):'fbxw'.includes(kind)&&boxes.some(([w,s,e,n])=>x>w&&x<e&&y-half>s&&y+half<n)
      if(host){const data=file(host.id,data=>items(data,host));if(data)list.push({...data,year:main.year,city:host,hides})}
      const data=file(main.id,data=>items(data,main))
      if(data)list.push({...data,year:main.year,since:main.since,rows:main.rows,growth:main.growth,city:main,without:view.without,hides:host?null:hides})
      for(const {data} of inner)list.push({...data,year:main.year,since:main.since})
    }
    if(!old(view.years)||size<near||!within(ancient,view.lon,view.lat))return list
    sites=file('map',data=>data.sites.map(([name,other,lon,lat,radius,cell,index])=>({name,other,points:[lon,lat],reach:radius/111195,cell,index})))
    const wide=Math.hypot(view.w,view.h)/2/size
    for(const site of sites||[]){
      const [lon,lat]=site.points
      if(Math.hypot((lon-view.lon)*Math.cos(lat*Math.PI/180),lat-view.lat)>wide+site.reach)continue
      const data=file(site.cell,cell)?.[site.index]
      if(data)list.push({...data,site})
    }
    return list
  }
  // Castles and monasteries that stand by themselves have a file with the land around them, for a box this much larger.
  const landscape=/^(castles|loire|monasteries)/,AROUND=1.7,today=[' · woods, fields and roads around as today',' · Wald, Felder und Wege ringsum wie heute']
  const landed=city=>(landscape.test(city.region)||city.id==='krak')&&!city.inside
  function land({city}){
    if(!landed(city))return
    const data=file('around/'+city.id,around)
    if(!data)return
    const [w,s,e,n]=city.box,x=(w+e)/2,y=(s+n)/2,box=[x-(e-w)/2*AROUND,y-(n-s)/2*AROUND,x+(e-w)/2*AROUND,y+(n-s)/2*AROUND]
    return {data,box}
  }
  // The town beyond the frame of its plan, in the years in which the frame cuts through it.
  function further(part){
    const {city,year,beyond,growth}=part
    if(beyond===null||beyond===undefined||year<beyond||growth||city.inside||landed(city))return
    return file('beyond/'+city.id,({box,since,...rest})=>{
      const data=around(rest)
      return {box,data,ground:{kind:'g',certainty:0,areas:data.g||[],lines:[]},water:{kind:'h',certainty:0,areas:data.h||[],lines:[]}}
    })
  }
  const fought=({city,year})=>city?.days?.year===year
  function base(screen,view){
    const list=scene(view,view.plan?.city||null),city=list.filter(part=>part.city),others=list.filter(part=>!part.city)
    // Rivers and suburbs go on beyond a plan, so it fades out at its border.
    if(city.length){
      const wide=land(city[0])
      if(wide){const {ctx,finish}=softFrame(screen,view,wide.box,[true,true,true,true],.4);drawAround(ctx,view,wide.data,strength(view.alpha)*view.plan.detail,ink);finish()}
      // Where the frame cuts through the town, its ground goes on to the edge of the town, with the main roads and waters
      // around it. Only the streets of the plan end at the frame.
      const far=further(city[0])
      if(far){
        // Bare land beside a coarse coast is known only within the frame.
        if(city[0].bare){const {ctx,finish}=softFrame(screen,view,city[0].city.box,city[0].cut);paint(ctx,view,city,'bare');finish()}
        const {ctx,finish}=softFrame(screen,view,far.box,[true,true,true,true],.3);paint(ctx,view,city,far);drawAround(ctx,view,far.data,strength(view.alpha)*view.plan.detail,ink);finish()
      }
      const {ctx,finish}=softFrame(screen,view,city[0].city.box,city[0].cut);paint(ctx,view,city,far?null:undefined);finish()
      drawSheet(screen,view,city[0].city.id,strength(view.alpha)*view.plan.detail,draw)
      if(fought(city[0]))fight.base(screen,view)
    }
    if(others.length)paint(screen,view,others)
  }
  // The open edges of the grounds that stand, kept until others do.
  const open=new WeakMap()
  function edgesOf(part,ground,far){
    const {items}=part,key=ground.map(i=>items.indexOf(i)).join()+(part.year!==undefined?'':'*')
    let known=open.get(items)
    if(!known)open.set(items,known=new Map())
    if(!known.has(key))known.set(key,openEdges(ground,[...items.filter(i=>shown(i,part)),...far?[far.water]:[]]))
    return known.get(key)
  }
  // far: draw only the grounds, with that of today taken from the town beyond the frame. Null: draw all but the grounds. 'bare': only bare land.
  function paint(ctx,view,list,far){
    const {size,seen,line,ring,place}=begin(ctx,view),solid=strength(view.alpha),came=list.some(part=>part.city)?view.plan:arriving(size/near)
    let fade=came.detail
    ctx.save()
    // While the globe moves, thousands of round corners and narrow kerbs would cost more than all the rest.
    ctx.lineCap=view.moving?'butt':'round'
    ctx.lineJoin=view.moving?'bevel':'round'
    const trace=(shapes,how)=>{
      const seenOnes=shapes.filter(seen)
      if(!seenOnes.length)return false
      ctx.beginPath()
      seenOnes.forEach(how)
      return true
    }
    const solidLine=item=>line(item,true)
    const stroke=(colour,width,opacity=1)=>{ctx.globalAlpha=solid*fade*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()}
    const fill=(colour,opacity)=>{ctx.globalAlpha=solid*fade*opacity;ctx.fillStyle=colour;ctx.fill('evenodd')}
    // Metres on the screen, for streets and walls.
    const metre=size/111195,edge=Math.min(1,size/16000)
    // The ends of streets and streams in the open fade away. From afar and on the move they are left out.
    const ends=({tails},colour,width,opacity)=>{
      if(!tails||metre<.08||view.moving&&metre<.3)return
      ctx.lineCap='butt'
      for(const [step,strong] of fading(metre))if(trace(tails[step],solidLine))stroke(colour,width,opacity*strong)
      ctx.lineCap=view.moving?'butt':'round'
    }
    // New ground spreads from the middle of the city, with a soft edge.
    const spreading=({at,reach},colour)=>{
      const [x,y]=view.projection(at),r=reach*size,paint=ctx.createRadialGradient(x,y,0,x,y,r)
      paint.addColorStop(0,colour);paint.addColorStop(.8,colour);paint.addColorStop(1,colour+'00')
      return paint
    }
    for(const part of list){
      const {items,ruins,plain=[],year,city}=part
      let bare=true
      const remains=()=>{
        bare=false
        fade=came.detail
        ctx.setLineDash([])
        for(const part of ruins){
          if(year!==undefined&&!stands(part.years,year))continue
          const old=ramp(size,3400,5200),walls=ramp(size,5000,7500)
          if(old&&trace(part.rings,ring)){fill(fills.x,.55*old);stroke(ink.stone,edge*.7,.8*old)}
          if(walls&&trace(part.walls,solidLine))stroke(ink.stone,Math.min(2.2,.4+size/40000),.8*walls)
        }
        for(const {kind,rings} of plain)if(trace(rings,ring)){fill(fills[kind],.7);stroke(ink.stone,edge*.7)}
      }
      // The ground of a city is drawn as one, below all but the bare land.
      const ground=city&&far!==null&&far!=='bare'&&items.filter(i=>i.kind==='g'&&i.rank!==8&&!(far&&i.rank===9&&i.row[3]===null&&(i.row[2]??-Infinity)<=part.beyond)&&i.areas.length&&shown(i,part)&&!part.hides?.(i))
      if(far?.ground&&part===list[0])ground.push(far.ground)
      let grounded=!ground?.length
      const lay=()=>{
        grounded=true
        fade=came.ground
        ctx.globalAlpha=solid*fade*.9
        // A castle passes into its fields. A town ends at a clear line.
        const limits=edgesOf(part,ground,far),clear=!landed(city)&&!part.growth
        softGround(ctx,view,ground,limits,item=>part.growth&&part.since!=null&&added(item,part)?spreading(part.growth,ink.ground):ink.ground,clear?.5:0)
        // Parks, villages and ragged suburbs get a quieter one, and so does the town of today beyond its plan, small pieces only from closer up.
        const wide=Math.min(2.6,1.3+size/9000)
        ctx.setLineDash([])
        if(clear&&trace(limits.flatMap(([width,lines,limit])=>(far||!limit)&&width*metre>2?lines:[]),solidLine))stroke(ink.fringe,wide*.75,.85)
        if(clear&&!far&&trace(limits.flatMap(([,lines,limit])=>limit?lines:[]),solidLine)){
          if(!view.moving)stroke(ink.halo,wide+2.6,.7)
          stroke(ink.limit,wide,.85)
        }
      }
      for(const item of items){
        const {kind,certainty,areas,lines}=item
        if(!shown(item,part)||part.hides?.(item)||far!==undefined&&(far?kind!=='g'||(far==='bare')!==(item.rank===8):kind==='g'))continue
        if(!grounded&&kind!=='g')lay()
        fade=kind==='g'?came.ground:'hiwBj'.includes(kind)?came.frame:came.detail
        if(!fade)continue
        if(kind==='g'&&item.rank!==8&&city){
          if(part.since!=null&&!part.growth&&added(item,part)&&trace(areas,ring))stroke(ink.fresh,1.6)
          continue
        }
        // Remains without a name lie on the ground and below the monuments.
        if(bare&&order.indexOf(kind)>order.indexOf('r')){const own=fade;remains();fade=own}
        ctx.setLineDash(certainty===2?[5,4]:[])
        // What a stage of the development adds stands out.
        const late=part.since!=null&&added(item,part)
        if(areas.length&&trace(areas,ring)){
          // Bare land where the coast of the map is coarser than the shore of the plan.
          if(kind==='g'&&item.rank===8)fill(city?.land||ink.land,1)
          else if(kind==='g'){const tone=colour=>late&&part.growth?spreading(part.growth,colour):colour;fill(tone(ink.ground),.9);stroke(tone(ink.edge),1,.7)}
          else if(kind==='h'){
            // Water that the sea of the map continues has lines where its shores are.
            fill(ink.water,1)
            if(!lines.length)stroke(ink.shore,1.1)
          }else if(kind==='j'){fill(item.tint,.3);if(!view.moving)stroke(item.tint,1.4,.75)}
          else if(kind==='B'){ctx.setLineDash([9,5]);stroke(ink.halo,4,.8);stroke(ink.district,1.9,1)}
          else if(kind==='i'){fill(ink.ground,item.name[0]?.95:1);if(item.name[0])stroke(ink.edge,1)}
          else if(kind==='v'){fill(fills.v,.34);stroke(fills.v,1.2,.8)}
          else if(kind==='w')stroke(ink.wall,Math.max(1.2,Math.min(5,3*metre)))
          else if(kind==='F'||kind==='V')fill(fills[kind],1)
          else if(kind==='P'){if(metre>.9)fill(fills.P,1)}
          else if(kind==='T'){fill(fills.T,.28);stroke(fills.T,Math.max(1,Math.min(3,metre)))}
          else{fill(fills[kind],['a','A','o'].includes(kind)?.6:[.9,.72,.45][certainty]);if(!'kdc'.includes(kind))stroke(ink.text,edge,certainty===2?.7:areas.length>30&&!item.name[0]?.4:1)}
          if(late&&!indoors.includes(kind)&&!(kind==='g'&&part.growth))stroke(ink.fresh,'gj'.includes(kind)?1.6:2.6)
          // The edges that rise to the top of a pyramid.
          if(kind==='p'&&size>5000){
            ctx.beginPath()
            for(const area of areas)if(area.points.length===10&&seen(area)){
              const corners=[0,3,6,9].map(i=>{place(vectors(area,view.globe),i,at);return [at[0],at[1]]})
              for(const [a,b] of [[0,2],[1,3]]){ctx.moveTo(...corners[a]);ctx.lineTo(...corners[b])}
            }
            stroke(ink.text,edge,.8)
          }
        }
        if(lines.length&&trace(item.body||lines,certainty===2?item=>line(item):solidLine)){
          if(kind==='L'){
            if(metre>1.2)stroke(ink.stone,Math.min(1.3,.3*metre),Math.min(.75,metre/4))
            continue
          }
          if(kind==='r'){
            // From afar the streets of a large city are only thin lines, or they would cover it.
            if(city?.wide&&size<7000&&item.rank>1){
              if(item.rank<3||size>2600)stroke(ink.street,item.rank<3?.9:.6,size<3500?.55:.8)
              continue
            }
            const wide=streetWide(item.rank,metre),faint=item.rank<3?1:Math.min(1,.35+metre*2)
            const plain=view.moving&&wide<2&&lines.length>300
            const kerb=certainty<2&&[ink.kerb,wide+(plain?.6:1.4),faint],top=!plain&&[certainty<2?ink.street:ink.kerb,wide,faint]
            if(kerb)stroke(...kerb)
            if(top)stroke(...top)
            if(kerb)ends(item,...kerb)
            if(top)ends(item,...top)
          }else if(kind==='q'&&aqueducts.has(city?.id)){
            const wide=Math.max(1.4,Math.min(4,3*metre))
            stroke(aqueduct.wall,wide+1.8);stroke(aqueduct.water,wide)
          }else if(kind==='i'||kind==='h'&&areas.length)stroke(ink.shore,1.1,.8)
          else if(kind==='q'||kind==='h'){
            const pen=[ink.water,Math.max(1.3,Math.min(5,4*metre)),1]
            stroke(...pen)
            ends(item,...pen)
          }
          else if(kind==='w'){stroke(ink.halo,Math.max(3.8,Math.min(9.5,6*metre)),.95);stroke(ink.wall,wallWide(metre))}
          else if(kind==='e')stroke(ink.rail,Math.max(.8,Math.min(2.6,2*metre)),.75)
          else stroke(ink.stone,Math.max(1.2,Math.min(4,3*metre)))
          if(late)stroke(ink.fresh,kind==='r'?Math.max(1.2,streetWide(item.rank,metre)*.4):2)
        }
      }
      ctx.setLineDash([])
      if(!grounded)lay()
      if(bare&&!far)remains()
    }
    ctx.restore()
  }
  // Returns true where the plan of a city takes the place of the names of the map.
  function places(ctx,view,boxes=[]){
    const list=scene(view),size=sizeOf(view)
    if(!list.length)return false
    const {place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de'),metre=size/111195
    let named=0
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    // The caption comes first, so that it always has its place.
    const main=list.findLast(l=>l.city),only=list.length===1&&list[0].site,temple=list.length===1&&list[0].years&&list[0].name[german]
    const text=main&&fought(main)?nameIn(main.city,main.year,german)+' · '+fight.caption(german):main?caption(main.city,german)+(main.year<2000&&further(main)?[' · outskirts as today',' · Außenbezirke wie heute'][german]:''):only&&size>4000?`${only.name} · ${german?'Überreste aller Zeiten':'remains of all periods'}`:temple&&size>4000?`${temple} · ${pale[german]}`:''
    if(text){
      ctx.font=`italic 13px ${serif}`
      // Beside the compass of a narrow map it takes several lines.
      const parts=[]
      for(const word of text.split(' ')){
        const line=parts.length?parts.at(-1)+' '+word:word
        if(parts.length&&ctx.measureText(line).width<=w-180)parts[parts.length-1]=line
        else parts.push(word)
      }
      parts.forEach((part,i)=>{
        const wide=ctx.measureText(part).width,y=22+i*17
        boxes.push([w/2-wide/2-4,y-10,w/2+wide/2+4,y+10])
        write(ctx,part,w/2-wide/2,y,ink.text,ink.halo)
      })
    }
    if(main&&fought(main))fight.places(ctx,view,boxes)
    const names=[]
    // What is new in a stage of the development is named first, and from further away.
    const fresh=new Set()
    for(const part of list)for(const item of part.items){
      if(!item.name[german]||!shown(item,part)||part.hides?.(item))continue
      const late=part.since!=null&&added(item,part)
      if(size<steps[item.rank]*(late||part.city?.wide&&'jB'.includes(item.kind)?afar:1))continue
      if(late)fresh.add(item)
      names.push(item)
    }
    names.sort((a,b)=>fresh.has(b)-fresh.has(a)||a.rank-b.rank||b.half-a.half)
    // The name of an event at the same place says enough.
    const said=new Set(boxes.map(box=>box.text).filter(Boolean))
    for(const item of names){
      if(named>=130)break
      if(said.has(item.name[german]))continue
      // Streets, walls and canals carry their names along the line, once they are long enough for them.
      if('rwq'.includes(item.kind)&&item.lines.length){
        const wide=item.kind==='r'?streetWide(item.rank,metre):item.kind==='w'?wallWide(metre):4
        const line=inside(trail(item.lines,place,globe,size),w,h)
        if(writeAlong(ctx,view,boxes,line,item.about,{text:item.name[german],type:item.rank<2?12:11,colour:item.kind==='q'?ink.shore:item.kind==='w'?ink.wall:ink.text,halo:ink.halo,gap:wide/2+1.5}))named++
        continue
      }
      place(vectors(item,globe),0,at)
      const [x,y]=at,district='jB'.includes(item.kind)
      if(at[2]<.05||x<4||x>w-4||y<4||y>h-4)continue
      const type=district?13:[13.5,12.5,12][item.rank]||11.5,half=Math.min(70,item.half*size*Math.cos(item.points[1]*Math.PI/180))
      ctx.font=`${district?'italic 600':item.rank<2?700:500} ${type}px ${serif}`
      const text=item.name[german],wide=ctx.measureText(text).width,high=type*.62
      const row=(up,east=0)=>[x-wide/2+east,y+up*type*1.3],middle=item.tint?[row(0),row(-1),row(1),row(-2),row(2),row(0,-half/2),row(0,half/2),row(3),row(-3)]:[row(0),row(-1),row(1)],beside=[[x+half+4,y],[x-half-4-wide,y],[x-wide/2,y-half-type],[x-wide/2,y+half+type]]
      for(const [left,mid] of district||!item.areas.length||half>Math.min(22,wide*.42)?middle:beside){
        const box=[left-2,mid-high,left+wide+2,mid+high]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(box);named++
        write(ctx,text,left,mid,district?ink.district:item.kind==='h'?ink.shore:ink.text,ink.halo)
        tappable(view,item.about,{box,theme})
        break
      }
    }
    ctx.restore()
    return Boolean(main)
  }
  function caption(found,german){
    const {year,note,region}=found,then=nameIn(found,year,german),more=note?' · '+note[german]:'',faint=region==='cathedrals'?rising:pale,round=landed(found)?today[Number(Boolean(german))]:''
    return german?`${then} um ${dated(year,1)}${more} · ${faint[1]}${round}`:`${then} around ${dated(year,0)}${year>0?' CE':''}${more} · ${faint[0]}${round}`
  }
  // A field that finds plans by any of their names. The lists come back once it is empty.
  function finder(found,row,lists,german){
    const field=Object.assign(document.createElement('input'),{type:'search',placeholder:['City, castle or monastery','Stadt, Burg oder Kloster'][german]}),results=document.createElement('div')
    field.setAttribute('aria-label',field.placeholder)
    results.className='planResults'
    results.hidden=true
    results.setAttribute('role','status')
    const words=c=>normalize([...c.name,...(c.old||[]).flatMap(([,...names])=>names),...(c.also||[]).flatMap(([en,de])=>[en,de])].join(' '))
    let known=found.map(c=>[words(c),c]),asked=false
    const look=()=>{
      const terms=normalize(field.value.trim()).split(/\s+/).filter(Boolean),some=terms.length?known.filter(([text])=>terms.every(w=>text.includes(w))).map(([,c])=>c):[]
      results.hidden=!terms.length
      lists.hidden=!!terms.length
      const note=!some.length?['No plan of this theme has this name.','Kein Plan dieses Themas trägt diesen Namen.'][german]:some.length>most?[`The first ${most} of ${some.length}`,`Die ersten ${most} von ${some.length}`][german]:''
      results.replaceChildren(...some.length?[row(some.slice(0,most))]:[],...note?[Object.assign(document.createElement('small'),{textContent:note})]:[])
      if(asked||!terms.length||!found.some(c=>c.region==='egypt'))return
      asked=true
      sitesOfEgypt().then(sites=>{known=[...known,...sites.map(planOfSite).map(c=>[words(c),c])];look()}).catch(()=>{asked=false})
    }
    field.oninput=look
    return [field,results]
  }
  // A button for each plan within the map in use.
  function controls(host,api,{box=[-180,-90,180,90],span=[-Infinity,Infinity],plans=span,only}){
    span=plans
    siegePanel=null
    const german=Number(language==='de'),found=cities.filter(c=>(!only||only.includes(c.region))&&within(box,c.view[0],c.view[1])&&c.span[0]<=span[1]&&c.span[1]>=span[0])
    if(!found.length)return
    const make=(tag,text,className='')=>Object.assign(document.createElement(tag),{textContent:text,className})
    const button=(c,name,view)=>{
      const b=make('button',name||listName(c,span[1],german))
      b.onclick=()=>{
        // A map that ends before the city got its later name shows the older one.
        if(yearShown(c,api.years())===null||nameIn(c,span[1],0)!==c.name[0])api.setYears(Math.max(c.span[0],span[0]),Math.min(c.span[1],span[1]))
        api.camera(...view||c.view)
      }
      return b
    }
    const row=group=>{const list=make('div','','campaigns');list.append(...group.flatMap(c=>[button(c),...(c.also||[]).map(([en,de,...view])=>button(c,german?de:en,view))]));return list}
    const battle=found.find(c=>c.days&&c.days.year>=span[0]&&c.days.year<=span[1])
    if(battle){
      const {year}=battle.days,part=make('div','','siege')
      fight.controls(part,view=>{
        const now=api.years()
        if(stage||!now||yearShown(battle,now)!==year)api.setYears(year,year)
        api.camera(...view||battle.view)
      })
      siegePanel={part,year}
      host.append(part)
    }
    const heading=text=>make('div',text,'atlasHeading')
    // The cities that stand in 3D in these years.
    const solid=found.filter(c=>c.relief&&c.relief[0]<=span[1]&&c.relief[1]>=span[0])
    if(solid.length){
      const list=make('div','','campaigns')
      for(const c of solid)list.append(Object.assign(make('button',c.name[german]),{onclick:()=>api.openRelief(c)}))
      host.append(heading('3D'),list)
    }
    const title=['City plans','Stadtpläne'][german]+(found.some(c=>c.region==='egypt')?[' and temples',' und Tempel'][german]:'')
    if(found.length<=few)return host.append(heading(title),row(found))
    const lists=make('div','','planLists')
    host.prepend(...finder(found,row,lists,german))
    host.append(lists)
    const fold=(name,count,content)=>{const part=make('details','','planRegion'),head=make('summary',name);head.append(make('small',count));part.append(head,content);return part}
    // Many plans are folded up, the cities by region and other sites by their kind.
    const parents=new Map(),sorted=[[title,([id])=>!kinds.test(id)],[['Other sites by kind','Andere Orte nach Art'][german],([id])=>kinds.test(id)]].map(([name,test])=>{
      const own=Object.entries(regions).filter(test).filter(([id])=>found.some(c=>c.region===id)),box=make('div','','planGroup')
      if(own.length){box.append(heading(name));lists.append(box)}
      return own.map(entry=>[...entry,box])
    }).flat()
    for(const [id,name,box] of sorted){
      const group=found.filter(c=>c.region===id)
      const part=fold(name[german],group.length,row(group))
      part.open=group.length===found.length
      const family=families.find(([test])=>test.test(id)),all=family&&found.filter(c=>family[0].test(c.region))
      if(!family||all.length===group.length)box.append(part)
      else{
        if(!parents.has(family)){
          const parent=fold(family[1][german],all.length,part)
          parent.open=all.length===found.length
          parents.set(family,parent)
          box.append(parent)
        }else parents.get(family).append(part)
      }
      if(id!=='egypt')continue
      const more=make('div')
      part.append(more)
      const fill=()=>part.open&&!more.childElementCount&&sitesOfEgypt().then(sites=>{
        if(!more.childElementCount)for(const [key,name] of Object.entries(parts)){
          const some=sites.filter(s=>s.group===key).map(planOfSite)
          more.append(fold(name[german],some.length,row(some)))
        }
      }).catch(()=>{})
      part.ontoggle=fill
      fill()
    }
  }
  // The year in which a city is drawn, null outside its span.
  const yearOf=(plan,years)=>stage?.plan.id===plan.id?stage.year:yearShown(plan,years)
  return {base,places,controls,here,certain,lead,yearOf,covers,nearest,setStage(next){stage=next;fight.go(next?.moment)}}
}
