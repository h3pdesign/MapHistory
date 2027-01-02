import {frankfurt,footbridge,ironBridge,newBridge,oldBridge} from './frankfurtModels.js'
import {frankfurtHouse} from './frankfurtHouses.js'
import {elbeGround} from './elbe.js'
import {harbourQuay} from './harbour.js'

// Frankfurt from the years of Goethe's birth to the last year before the raids of March 1944. See src/rome3d.js, src/paris3d.js and
// src/dresden3d.js for what each entry means. The outlines and years come from data/plans/frankfurt.txt and data/plans/frankfurt-town.txt.
const known={
  cathedral:['Stadt Frankfurt am Main','https://frankfurt.de/themen/kultur/orte/kirchen/kaiserdom'],
  hall:['cityrundgang.de','https://www.cityrundgang.de/'],
  cut:['Historisches Museum Frankfurt','https://blog.historisches-museum-frankfurt.de/'],
  bridge:['frankfurt-mainufer.de','https://www.frankfurt-mainufer.de/'],
  jewish:['Alemannia Judaica','https://www.alemannia-judaica.de/'],
  west:['Stadt Frankfurt am Main','https://frankfurt.de/'],
  years:['Stadtgestaltung Frankfurt','https://stadtgestaltung-frankfurt.blogspot.com/']
}
const church=(turn,ridge,towers,more)=>({turn,ridge,towers,...more}),round=(turn,ridge,towers,more)=>({turn,ridge,towers,round:true,...more})
// The quays: first year, where they begin and end, the height of their edge, and what src/harbour.js puts on them. Their heights are estimated.
const quays=[[1750,[8.6768,50.1073],[8.6885,50.1087],95.6,{rail:1859,granite:1750,ships:.5,goods:.8,barge:true,flag:false}]]
export const frankfurt3d={
  id:'frankfurt',name:['Frankfurt','Frankfurt'],hedges:true,span:[1750,1943],usual:1930,shapes:{...frankfurt,quay:harbourQuay},town:true,timed:true,fields:true,labels:'light',
  ground:{file:'plans/frankfurt.dem',west:8.656,south:50.0985,east:8.708,north:50.1285,nx:394,ny:355,far:{cells:24,reach:130}},
  river:91,water:'',waterName:['Main','Main'],waterAt:[8.6842,50.1082],beyond:'plans/frankfurt-river',heart:[8.6822,50.1114],country:'#a3a469',haze:'#d3d8ce',fog:[4500,26000],
  crossings:{'Old Bridge until 1914':oldBridge,'New Old Bridge':newBridge,'Iron Footbridge':footbridge,'Lower Main Bridge':ironBridge(5,8.5),'Upper Main Bridge':ironBridge(5,7),Wilhelmsbrücke:ironBridge(8,6)},
  quays,form:o=>elbeGround(o,{level:91,quays}),bridges:'^(Old Bridge until 1914|New Old Bridge|Iron Footbridge|Lower Main Bridge|Upper Main Bridge|Wilhelmsbrücke)$',gates:/^-$/,groves:/^-$/,houses:()=>({kind:'northern'}),house:frankfurtHouse,clear:[],
  // The town file sets these elsewhere or in other years.
  moved:['Main|null','Börsenstraße 2–4|1913','Kaiserplatz|1872','Wall of the New Town|1343','Wall of Sachsenhausen|1390','Ramparts|1645','Römerberg|1150','Hauptwache|1730','Saalhof|1200','Römer (town hall)|1405','Old Opera|1880','Central Station|1888','Stock Exchange|1879','Old Bridge|1222','Eschenheimer Turm|1428','Carmelite monastery|1290','Städel Museum|1878','St. Paul\'s Church|1833','Frankfurt Cathedral|1239','Wholesale market hall, since 2014 European Central Bank|1928','Goethe House|1756','IG Farben Building|1930','St. Catherine\'s Church|1681','Historical Museum Frankfurt|1878','Westend-Synagoge|1910','Rothschild Palace (Jewish Museum)|1821','Old St. Nicholas church|1467','Hauptsynagoge|1860','Haus zur goldenen Waage|1619','Liebfrauen|1325','Eiserner Steg|1868','Börneplatzsynagoge|1882','Willy-Brandt-Platz|1810','Dominikanerkloster Frankfurt am Main|1233','Paulsplatz|1833','Comoedienhaus|1780','Französisch-reformierte Kirche|1792','Holzhausenschlösschen|1729','Synagoge Friedberger Anlage|1905','Hauptpostamt Frankfurt am Main|1895','Albert-Schumann-Theater|1905','Old City Library|1825'],
  cuts:['Braubachstraße','Domstraße','Bethmannstraße','Friedensstraße','Goethestraße','Battonnstraße','New Zeil','Kaiserstrasse, inner part','Opernplatz','Theaterplatz','Börsenplatz','Bahnhofsplatz','Paulsplatz','Kaiserplatz','Yard of the market hall'],
  hour:16,windows:.42,lamps:year=>year<1828?.45:year<1890?.8:1,
  known:[
    ['#2f7d6b','measured today','heute vermessen'],
    ['#3f74b5','outline of today, height estimated','Umriss von heute, Höhe geschätzt'],
    ['#d79a2b','block and street from the plan of about 1844, its division into houses derived','Block und Straße vom Plan um 1844, Teilung in Häuser abgeleitet'],
    ['#b5543c','place and form derived','Ort und Form abgeleitet']
  ],
  paved:[
    [1750,1943,'#c0b496',[[8.6764,50.1082],[8.6762,50.1104],[8.6764,50.1116],[8.6779,50.1125],[8.6793,50.1131],[8.6818,50.1138],[8.6836,50.1142],[8.6862,50.1148],[8.6868,50.1135],[8.6874,50.1122],[8.6882,50.1114],[8.6880,50.1093],[8.6830,50.1089],[8.6783,50.1081]],true],
    [1750,1943,'#beb395',[[8.6830,50.1073],[8.6862,50.1075],[8.6879,50.1072],[8.6890,50.1071],[8.6887,50.1058],[8.6868,50.1053],[8.6846,50.1054],[8.6833,50.1061]],true],
    [1750,1943,'#bdb294',[[8.6707,50.1127],[8.6708,50.1130],[8.6704,50.1134],[8.6706,50.1134],[8.6708,50.1133],[8.6712,50.1132],[8.6715,50.1133],[8.6717,50.1135],[8.6714,50.1140],[8.6711,50.1142],[8.6712,50.1146],[8.6715,50.1148],[8.6716,50.1150],[8.6713,50.1155],[8.6716,50.1156],[8.6716,50.1154],[8.6720,50.1151],[8.6723,50.1151],[8.6729,50.1153],[8.6731,50.1156],[8.6729,50.1159],[8.6744,50.1162],[8.6746,50.1165],[8.6744,50.1167],[8.6747,50.1169],[8.6748,50.1160],[8.6752,50.1159],[8.6757,50.1160],[8.6759,50.1162],[8.6760,50.1165],[8.6757,50.1169],[8.6758,50.1173],[8.6757,50.1173],[8.6762,50.1176],[8.6766,50.1176],[8.6766,50.1175],[8.6767,50.1173],[8.6770,50.1172],[8.6778,50.1173],[8.6781,50.1175],[8.6780,50.1176],[8.6784,50.1176],[8.6784,50.1174],[8.6786,50.1174],[8.6786,50.1176],[8.6790,50.1177],[8.6799,50.1173],[8.6801,50.1173],[8.6810,50.1176],[8.6814,50.1175],[8.6819,50.1176],[8.6826,50.1181],[8.6830,50.1181],[8.6835,50.1183],[8.6848,50.1184],[8.6853,50.1182],[8.6860,50.1184],[8.6872,50.1180],[8.6875,50.1181],[8.6877,50.1183],[8.6882,50.1181],[8.6885,50.1181],[8.6885,50.1183],[8.6886,50.1183],[8.6886,50.1181],[8.6881,50.1176],[8.6883,50.1172],[8.6888,50.1171],[8.6892,50.1168],[8.6897,50.1168],[8.6900,50.1170],[8.6899,50.1174],[8.6900,50.1174],[8.6904,50.1172],[8.6903,50.1170],[8.6904,50.1168],[8.6912,50.1163],[8.6923,50.1160],[8.6929,50.1162],[8.6932,50.1160],[8.6937,50.1160],[8.6936,50.1156],[8.6938,50.1154],[8.6942,50.1151],[8.6947,50.1150],[8.6946,50.1147],[8.6940,50.1145],[8.6939,50.1141],[8.6942,50.1138],[8.6942,50.1134],[8.6947,50.1129],[8.6947,50.1126],[8.6950,50.1124],[8.6950,50.1122],[8.6945,50.1123],[8.6940,50.1120],[8.6935,50.1120],[8.6932,50.1118],[8.6931,50.1116],[8.6931,50.1113],[8.6933,50.1112],[8.6940,50.1112],[8.6936,50.1110],[8.6934,50.1103],[8.6931,50.1102],[8.6929,50.1100],[8.6931,50.1096],[8.6936,50.1095],[8.6940,50.1095],[8.6940,50.1092],[8.6876,50.1094],[8.6830,50.1090],[8.6786,50.1083],[8.6741,50.1068],[8.6735,50.1082],[8.6737,50.1082],[8.6737,50.1086],[8.6735,50.1089],[8.6733,50.1088],[8.6731,50.1089],[8.6733,50.1089],[8.6733,50.1093],[8.6732,50.1094],[8.6726,50.1095],[8.6724,50.1097],[8.6719,50.1098],[8.6718,50.1097],[8.6716,50.1098],[8.6718,50.1099],[8.6717,50.1101],[8.6720,50.1103],[8.6720,50.1106],[8.6717,50.1108],[8.6716,50.1111],[8.6707,50.1116],[8.6713,50.1119],[8.6714,50.1120],[8.6714,50.1123],[8.6711,50.1125],[8.6704,50.1125]]]
  ],
  walls:{default:[8,null,'sandstone',0]},roofed:['house'],
  common:{a:['none',0],k:['none',0],n:['none',0],o:['none',0],x:['house',14],b:['house',15],s:['house',17],t:['parish',24,null,{ridge:16}]},
  table:[8.6825,50.1108,420,170],
  sights:[
    [['Whole city','Ganze Stadt'],8.6829,50.1114,2700,345,,.9],
    [['Old Town over the Main','Altstadt über dem Main'],8.6830,50.1100,760,350,,1.22],
    [['Römerberg','Römerberg'],8.6818,50.1104,250,300,,1.02],
    [['Cathedral','Kaiserdom'],8.6853,50.1107,420,40,,1.12],
    [['St Paul’s Church','Paulskirche'],8.6807,50.1112,330,20,1833,1.08],
    [['Old Bridge and Sachsenhausen','Alte Brücke und Sachsenhausen'],8.6862,50.1079,620,190,,1.12],
    [['Hauptwache and St Catherine’s','Hauptwache und Katharinenkirche'],8.6790,50.1134,360,200,,1.05],
    [['Goethe’s birthplace','Goethes Geburtshaus'],8.6776,50.1113,170,280,1756,1.0],
    [['Judengasse and Börneplatz','Judengasse und Börneplatz'],8.6880,50.1127,520,300,,.9],
    [['Eschenheimer Turm','Eschenheimer Turm'],8.6795,50.1167,330,340,,1.15],
    [['Opera House','Opernhaus'],8.6720,50.1160,360,40,1880,1.12],
    [['New Exchange','Neue Börse'],8.6777,50.1151,330,20,1879,1.05],
    [['New Town Hall','Neues Rathaus'],8.6803,50.1104,300,150,1908,1.05],
    [['Main Station','Hauptbahnhof'],8.6637,50.1072,620,250,1888,1.08],
    [['Market Hall in the East End','Großmarkthalle im Ostend'],8.7027,50.1094,620,340,1928,1.1],
    [['I.G. Farben Building','I.G.-Farben-Haus'],8.6670,50.1255,620,340,1930,1.1]
  ],
  periods:[[1755,['City of young Goethe','Stadt des jungen Goethe']],[1815,['Free City','Freie Stadt']],[1848,['First German parliament','Nationalversammlung']],[1890,['Prussian city of banks','Preußische Bankenstadt']],[1930,['Before the destruction','Vor der Zerstörung']]],
  models:{
    'Römer':['roemer',26,null,{turn:86,at:[8.681494,50.110542]}],
    'New Town Hall':['rathaus',70,known.hall,{turn:166,at:[8.680152,50.110449]}],'New Town Hall, northern part':['none',0],
    'Imperial Cathedral of St Bartholomew':['dom',95,known.cathedral,{turn:83,at:[8.685423,50.110679]}],
    'St Paul’s Church':['paulskirche',57,null,{turn:166,at:[8.680748,50.111197]}],
    'Church of the Greyfriars':['parish',34,null,church(76,27,[[6,0,1.3,34,'spire']],{at:[8.680707,50.111026]})],
    'Old St Nicholas’s':['nikolai',50.6,null,{turn:76,at:[8.682337,50.109978]}],
    'St Leonard’s':['leonhard',38,null,{turn:70,at:[8.680162,50.108911]}],
    'Church of Our Lady (Liebfrauen)':['parish',40,null,church(69,27,[[-10,-12,3,40,'spire']],{at:[8.681407,50.113060]})],
    'St Catherine’s':['parish',54,null,church(63,29.8,[[0,-10.5,4,54,'cap']],{eave:.47,at:[8.679434,50.113217]})],
    'Dominican monastery':['parish',38,null,church(87,29.2,[[8,0,1.1,38,'spire']],{at:[8.687471,50.111890]})],
    'Carmelite monastery':['parish',37,null,church(75,28.6,[[4,0,1.1,37,'spire']],{at:[8.678259,50.109094]})],
    'Cloister of the Dominicans':['house',10],'Buildings of the Carmelites, later barracks':['house',11],
    'Church of the White Ladies':['parish',28,null,church(76,21,[[2,0,1,28,'spire']],{at:[8.676772,50.109702]})],
    'Saalhof':['saalhof',22,null,{turn:166,at:[8.682593,50.109304]}],
    'Rententurm':['rententurm',33,null,{turn:166,at:[8.682272,50.109222]}],
    'Linen Hall (Leinwandhaus)':['battled',25.9,null,{turn:166,at:[8.685231,50.110112],l:10.8,w:8,eave:10.6}],
    'Stone House':['battled',27,null,{turn:166,at:[8.682793,50.110771],l:8.5,w:8.5,eave:15.6}],
    'Golden Scales':['waage',26,null,{turn:350,at:[8.684346,50.110676]}],
    'Goethe’s birthplace':['goethe',22,null,{turn:96,at:[8.677573,50.111215]}],
    'Main Guard (Hauptwache)':['guard',13,null,{turn:184,at:[8.678719,50.113503]}],
    'Palace of Thurn and Taxis':['thurn',25,null,{turn:96,at:[8.679883,50.115161]}],
    'Arsenal and Konstabler Guard':['house',14],
    'Old Exchange':['oldexchange',17,null,{turn:346,at:[8.681432,50.111460]}],
    'New Exchange':['exchange',30,null,{turn:187,at:[8.677742,50.115254]}],
    'Opera House':['opera',41,known.years,{turn:200,at:[8.671961,50.115975]}],
    'Schauspielhaus':['playhouse',44,known.years,{turn:332,at:[8.674097,50.108300]}],
    'Comoedienhaus (city theatre)':['house',14],
    'Main Station':['station',38,known.west,{turn:59,at:[8.662166,50.106521]}],
    'Station of the Taunus Railway':['oldstation',17,known.west,{turn:28,at:[8.670508,50.109612],l:30,w:22}],
    'Main-Neckar Station':['oldstation',19,known.west,{turn:28,at:[8.669955,50.108666],l:36,w:24,ink:[.72,.5,.42]}],
    'Main-Weser Station':['oldstation',22,known.west,{turn:28,at:[8.669242,50.110598],l:36,w:24,ink:[.74,.54,.44]}],
    'Main Post Office':['post',36,known.years,{turn:166,at:[8.681046,50.114732]}],
    'Eschenheimer Turm':['eschenheimer',47,null,{turn:346,at:[8.679522,50.116851]}],
    'Städel Museum':['staedel',25,null,{turn:324,at:[8.673922,50.103191]}],
    'City Library':['library',16,null,{turn:186,at:[8.693081,50.109467]}],
    'St Peter’s':['parish',68,null,church(14,24,[[-10,8,3.6,68,'spire']],{at:[8.683784,50.117483]})],
    'Old St Peter’s':['parish',30,null,church(84,18,[[2,0,1.2,30,'spire']],{at:[8.685466,50.116840]})],
    'Church of the Magi (Dreikönigskirche)':['parish',80,null,church(92,27,[[-21,0,4.4,80,'stone']],{cross:8,at:[8.685068,50.107251]})],
    'Old Church of the Magi':['parish',30,null,church(100,18,[[-12,0,2.6,30,'spire']],{at:[8.685182,50.106937]})],
    'House of the Teutonic Order':['house',15],
    'Church of the Teutonic Order':['parish',30,null,church(88,22,[[2,0,1.1,32,'spire']],{at:[8.688121,50.106540]})],
    'French Reformed Church':['parish',18,null,round(101,17,[],{at:[8.675925,50.112982]})],
    'German Reformed Church':['parish',18,null,round(81,18,[],{at:[8.679265,50.111274]})],
    'Main Synagogue':['synagogue',30,known.jewish,{turn:246,at:[8.687627,50.113752]}],
    'Old Synagogue':['house',12],
    'Synagogue on Börneplatz':['boerneplatz',34,known.jewish,{turn:186,at:[8.689598,50.111761]}],
    'Synagogue in Friedberger Anlage':['anlage',36,known.jewish,{turn:282,at:[8.695540,50.114196]}],
    'Westend Synagogue':['westend',34,known.jewish,{turn:166,at:[8.664469,50.121125]}],
    'Law Courts':['house',24,null,{tint:'sandstone'}],
    'Frankfurter Hof':['hotel',27,null,{turn:332,at:[8.675597,50.109735]}],
    'Schumann Theatre':['variety',35,known.west,{turn:188,at:[8.663729,50.109008]}],
    'Rothschild Palace':['house',14],
    'Wholesale Market Hall':['market',32.5,known.years,{turn:170,at:[8.702702,50.109627]}],
    'Holzhausen’s little moated castle':['lodge',15,null,{turn:145,at:[8.679166,50.126176]}],
    'Fountain of Justice':['fountain',6,null,{turn:86,at:[8.682250,50.110437]}],
    'Goethe Monument':['monument',9,null,{turn:186,at:[8.676275,50.112911]}],
    'Gutenberg Monument':['monument',11,null,{three:true,turn:96,at:[8.676783,50.112283]}],
    'I.G. Farben Building':['igfarben',35,known.years,{turn:166,at:[8.667041,50.125522]}]
  },
about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Streets and blocks of the old city</b> follow the large plan of about 1844, which fits today’s survey to within ten metres. Nearly the whole Old Town burnt in March 1944, so how the blocks were divided into houses, and how high these were, is derived. That most were timber-framed, often hidden behind plaster or slates, is known; the beams of a single house are not. The button “Which houses are known?” colours each house by this.</p>
    <p><b>Outside the ring of gardens</b> the houses have their outline of today. Where the roof was measured it is shown so, elsewhere its height is estimated. The year of a house is a guess from the years in which its quarter was built.</p>
    <p><b>The great buildings</b> are drawn by hand from what old views and photographs are known to show; none was traced. Those that still stand have the length, place and height measured today, the others stand where the plan of about 1844 or old maps show them. They are simplified. Heights of vanished buildings, the three stations of the 1840s, the forms of the lost synagogues, the old churches of St Peter and the Magi and the place of the smaller town hall tower are estimated.</p>
    <p><b>Streets cut through later</b>, such as Braubachstraße, come in their year. Beyond the old city the streets are those of today.</p>
    <p><b>Fields, people, most trees and the boats and goods on the quay are invented.</b> The ground is today’s surface without buildings, the river has today’s banks. Carts, carriages, market stalls and awnings, gardens and hedges are invented too; they only follow the customs of the time.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Straßen und Blöcke der alten Stadt</b> folgen dem großen Plan von etwa 1844, der auf zehn Meter genau zur heutigen Vermessung passt. Fast die ganze Altstadt verbrannte im März 1944; die Teilung der Blöcke in Häuser und deren Höhe sind daher abgeleitet. Dass die meisten aus Fachwerk waren, oft hinter Putz oder Schiefer, ist bekannt, die Balken des einzelnen Hauses sind es nicht. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach.</p>
    <p><b>Außerhalb der Wallanlagen</b> haben die Häuser ihren heutigen Umriss. Wo das Dach vermessen ist, wird es so gezeigt, sonst ist die Höhe geschätzt. Das Baujahr eines Hauses ist aus den Jahren geschätzt, in denen sein Viertel entstand.</p>
    <p><b>Die großen Bauten</b> sind von Hand gezeichnet, nach dem, was von alten Ansichten und Fotografien bekannt ist; keine wurde nachgezeichnet. Was noch steht, hat Länge, Ort und Höhe der heutigen Vermessung; das Übrige steht, wo der Plan von etwa 1844 oder alte Karten es zeigen. Alle sind vereinfacht. Geschätzt sind die Höhen verschwundener Bauten, die drei Bahnhöfe der 1840er Jahre, die Formen der verlorenen Synagogen, die alten Kirchen St. Peter und Dreikönig und der Ort des kleineren Rathausturms.</p>
    <p><b>Später durchgebrochene Straßen</b> wie die Braubachstraße kommen in ihrem Jahr. Außerhalb der alten Stadt verlaufen die Straßen wie heute.</p>
    <p><b>Felder, Menschen, die meisten Bäume und die Kähne und Waren am Kai sind erfunden.</b> Das Gelände ist die heutige Oberfläche ohne Gebäude, der Fluss hat die heutigen Ufer. Auch Fuhrwerke, Kutschen, Marktstände und Markisen, Gärten und Hecken sind erfunden; sie folgen nur dem Brauch der Zeit.</p>`],
  sources:[['Bauerkeller’s plan of Frankfurt, about 1844, David Rumsey Map Collection','https://www.davidrumsey.com/'],['HVBG: LoD2, DGM1','https://gds.hessen.de/'],['Overture Maps','https://docs.overturemaps.org/attribution/'],known.cathedral,known.cut,known.hall,known.bridge,known.jewish,known.years]
}
