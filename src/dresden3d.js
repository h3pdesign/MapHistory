import {saxon} from './saxonModels.js'
import {augustus} from './augustus.js'
import {saxonHouse} from './saxonHouses.js'
import {greatGarden} from './greatGarden.js'
import {elbeGround,elbeQuay,landingStage} from './elbe.js'

// Dresden from the years after the Seven Years' War back to 1750, and on to the last year before the raids of 13 to 15 February
// 1945; it opens around 1930. See src/rome3d.js and src/paris3d.js for what each entry means. The outlines and years come from
// data/plans/dresden.txt, what the plan leaves out from data/plans/dresden-town.txt. A city drawn in this way also has:
//   timed   its houses come, change and go within its years, see scripts/cityhouses.py
//   known   what the houses in the file of the town are drawn after, in the order of their number `sure`: colour and words
//   hour    the hour it opens with; windows: share of them lit in the evening; lamps: how bright the street lamps are in a year
//   paved   ground of streets and squares: first and last year, colour, outline, and whether it hides the ways of the plan
//   roofed  kinds of models whose roof rises from every edge of the outline
//   common  the models of unnamed buildings, by the kind of the plan
//   stages  landing stages of the steamers: first year and place
//   turn    direction of a building or of its choir, clockwise from north, for src/saxonModels.js; at is its middle
const known={
  frauenkirche:['Frauenkirche Dresden','https://www.frauenkirche-dresden.de/statistical-data'],
  hofkirche:['Structurae','https://structurae.net/en/structures/holy-trinity-cathedral'],
  views:['Landeshauptstadt Dresden','https://www.dresden.de/de/tourismus/sehen/sehenswuerdigkeiten/aussichtspunkte.php'],
  hall:['Landeshauptstadt Dresden','https://www.dresden.de/media/pdf/presseamt/rathausturm_dt.pdf']
}
const tile={roof:'tile'},copper={roof:'copper'},gothic=(turn,ridge,towers,more)=>({turn,ridge,towers,...more}),round=(turn,ridge,towers,more)=>({turn,ridge,towers,round:true,...more})
// The frame of the Epiphany Church, in which the houses around it are drawn too.
const epiphany={turn:125,at:[13.743341,51.060883]}
const quays=[[1857,[13.7304,51.0608],[13.7362,51.0557],110.9],[1857,[13.7364,51.0556],[13.7540,51.0562],107.9]]
export const dresden3d={
  id:'dresden',name:['Dresden','Dresden'],boats:[5,26,44],hedges:true,span:[1750,1944],usual:1930,shapes:{...saxon,garden:greatGarden,quay:(m,way,river,ground,top)=>elbeQuay(m,way,river,ground,top),stage:landingStage},town:true,timed:true,fields:true,labels:'light',
  ground:{file:'plans/dresden.dem',west:13.695,south:51.028,east:13.785,north:51.078,nx:394,ny:348,far:{cells:72,reach:110}},
  river:104.5,water:'Elbe',waterName:['Elbe','Elbe'],waterAt:[13.7480,51.0547],beyond:'plans/dresden-river',heart:[13.7390,51.0515],country:'#a9ad6c',haze:'#d3d8c8',fog:[4500,26000],
  // The quays: the high one of the customs yard, and the lower one from Theaterplatz past Brühl’s Terrace. The last number is the height of
  // its top in the survey.
  quays,form:o=>elbeGround(o,{level:104.5,quays}),riverRank:0,bankWidth:4,
  // Those that the map of 1938 marks (D.A.).
  stages:[[1857,13.7424,51.0538],[1857,13.7594,51.0600],[1857,13.7652,51.0615],[1857,13.7739,51.0640],[1857,13.7221,51.0721],[1857,13.6998,51.0695]],
  crossings:{'Augustus Bridge':(m,way,river,ground,year)=>augustus(m,way,river,ground,year,year<1850||year>=1910&&year<1925?'sandstone':'sooty')},
  bridges:'^(Augustus|Marien|Albert|Carola) Bridge',
  gates:/(Tor|Seetor|Black Gate)( \(|$)/,squareGates:true,groves:/friedhof|burial ground|cemetery/i,
  houses:()=>({kind:'northern'}),house:saxonHouse,clear:[],
  // Oil lamps, then gas from 1828, then electric light in the main streets.
  hour:16.25,windows:.42,lamps:year=>year<1828?.45:year<1890?.8:1,
  known:[
    ['#2f7d6b','measured today, and on the map of 1938','heute vermessen und auf der Karte von 1938'],
    ['#3f74b5','drawn one by one on the map of 1938, height estimated','einzeln auf der Karte von 1938 gezeichnet, Höhe geschätzt'],
    ['#d79a2b','block and street from the map of 1938, its division into houses derived','Block und Straße von der Karte von 1938, Teilung in Häuser abgeleitet'],
    ['#b5543c','settled ground of the survey of about 1781, house derived','bebauter Grund der Aufnahme um 1781, Haus abgeleitet']
  ],
  // Streets and squares inside the old walls, before and after the fortress was levelled, and in the New Town.
  paved:[
    [1750,1820,'#c6b893',[[13.7337,51.0541],[13.7331,51.0500],[13.7346,51.0477],[13.7414,51.0481],[13.7450,51.0505],[13.7462,51.0516],[13.7450,51.0532],[13.7400,51.0538],[13.7365,51.0549]]],
    [1821,1944,'#c1b594',[[13.7326,51.0546],[13.7325,51.0500],[13.7342,51.0471],[13.7420,51.0474],[13.7462,51.0502],[13.7475,51.0520],[13.7452,51.0530],[13.7400,51.0537],[13.7385,51.0545],[13.7355,51.0554]]],
    [1750,1944,'#bcb18e',[[13.7365,51.0597],[13.7407,51.0571],[13.7440,51.0573],[13.7480,51.0583],[13.7476,51.0605],[13.7455,51.0628],[13.7410,51.0626]]],
    // The quay below Brühl's Terrace, laid out from 1852 to 1857.
    [1857,1944,'#b3a88f',[[13.7389,51.0543],[13.7390,51.0535],[13.7434,51.0533],[13.7435,51.0535],[13.7454,51.0539],[13.7476,51.0532],[13.7480,51.0535],[13.7455,51.0541],[13.7430,51.0540],[13.7402,51.0543]],true]
  ],walls:{default:[8,null,'sandstone',0]},
  roofed:['house','hall','residence','academy','japanese'],
  common:{f:['bulwark',6.5,null,{keep:true,turn:147.6,at:[13.73393,51.05305]}],a:['none',0],k:['none',0],n:['none',0],x:['house',14],b:['house',15],s:['house',17],t:['parish',24,null,{ridge:20}]},
  table:[13.7390,51.0526,480,330],
  sights:[
    [['Whole city','Ganze Stadt'],13.7395,51.0535,3300,-12,,.86],
    [['Old town from the Elbe','Altstadt von der Elbe'],13.7392,51.0535,560,143,,1.44],
    [['Frauenkirche','Frauenkirche'],13.7413,51.0519,330,35,,1.12],
    [['Hofkirche and palace','Hofkirche und Schloss'],13.7372,51.0531,420,215,,1.12],
    [['Zwinger','Zwinger'],13.73385,51.0530,430,30,,.95],
    [['Semperoper','Semperoper'],13.7355,51.0543,330,300,1841,1.1],
    [['Brühl’s Terrace','Brühlsche Terrasse'],13.7421,51.0533,480,170,,1.1],
    [['Altmarkt and Kreuzkirche','Altmarkt und Kreuzkirche'],13.7385,51.0492,430,60,,1.02],
    [['New Town Hall','Neues Rathaus'],13.7407,51.0481,520,20,1910,1.05],
    [['Inner New Town','Innere Neustadt'],13.7427,51.0598,900,20,,.95],
    [['Epiphany Church','Dreikönigskirche'],13.7434,51.0608,250,95,,1.1],
    [['Japanese Palace','Japanisches Palais'],13.7377,51.0598,380,330,,1.05],
    [['Yenidze','Yenidze'],13.7267,51.0589,330,150,1909,1.15],
    [['Central Station','Hauptbahnhof'],13.7320,51.0405,620,330,1898,1.02],
    [['Great Garden','Großer Garten'],13.7580,51.0405,1300,120,,.98],
    [['Palace in the Great Garden','Palais im Großen Garten'],13.7629,51.0379,135,170,,1.28]
  ],
  periods:[[1755,['Before the Seven Years’ War','Vor dem Siebenjährigen Krieg']],[1800,['Fortress and suburbs','Festung und Vorstädte']],[1845,['Semper’s Dresden','Sempers Dresden']],[1880,['Growing city','Wachsende Stadt']],[1930,['Before the destruction','Vor der Zerstörung']]],
  models:{
    'Church of Our Lady':['frauenkirche',91.2,known.frauenkirche,{turn:104.4,at:[13.741584,51.051952]}],
    'Dresden Cathedral':['hofkirche',86,known.hofkirche,{turn:64,at:[13.73735,51.0535]}],
    'Residence Palace':['residence',100,known.views,{turn:8,at:[13.73695,51.05261]}],
    'George Gate (Georgenbau)':['georgenbau',54.5,known.views,{turn:23.7,at:[13.73798,51.05302]}],
    'Zwinger':['zwinger',35.1,null,{shade:false,turn:147.6,at:[13.73393,51.05305]}],
    'Old Masters gallery':['gallery',36,null,{turn:148,at:[13.73468,51.05337]}],
    'First Semper theatre':['opera',36,null,{turn:110,first:true,at:[13.7357,51.0544]}],
    'Semperoper':['opera',42.5,null,{turn:147,at:[13.73517,51.05453]}],
    'Kreuzkirche':['kreuzkirche',94,known.views,{turn:97,at:[13.73919,51.04872]}],
    'Kreuzkirche (older church)':['parish',92,null,gothic(95,30,[[-26,0,7,92,'cap']],{roof:'tile'})],
    'Sophienkirche (Franciscan church)':['sophien',66,null,{turn:98}],
    'Epiphany Church':['dreikoenigskirche',87.5,known.views,{...epiphany,base:113.8}],
    'Houses south of the Epiphany Church':['southrow',18,null,epiphany],'Hauptstraße 15 to 21':['mainstreet',18.3,null,{...epiphany,base:113.6}],'Houses north of the Epiphany Church':['northrow',17.8,null,epiphany],
    'Corner house on Königstraße':['redhouse',20.5,null,epiphany],'Rebekka Fountain':['rebekka',4,null,{shade:false,turn:125,at:[13.742562,51.061242]}],
    'Annenkirche':['parish',52,null,round(219,24,[[-18,0,4,52,'cap',1824]],copper)],
    'Old St John’s Church':['parish',24,null,round(100,16,[[0,0,1.6,24,'cap']],tile)],
    'St Matthew’s Church':['parish',36,null,round(118,17,[[-14,0,2.6,36,'cap']],tile)],
    'St John’s Church':['parish',65,null,gothic(95,28,[[-20,-15,4.6,65,'spire']],{cross:10,half:.34})],
    'St James’s Church':['parish',62,null,round(60,26,[[8,0,6.5,62,'spire'],[-24,-12,3,44,'spire'],[-24,12,3,44,'spire']],{cross:8,half:.3})],
    'St Francis Xavier Church':['parish',42,null,round(120,20,[[-16,0,3,42,'spire']])],
    'Reformed Church':['parish',50,null,gothic(5,22,[[-16,0,3.6,50,'spire']])],
    'Martin-Luther-Kirche':['parish',81,null,gothic(112,29,[[-23.7,0,4.6,81,'stone']],{half:.32,cross:8})],
    'Garnisonkirche St. Martin':['parish',90,null,round(118,33,[[3.7,-19.7,5.9,90,'spire']],{half:.18,cross:-14,arm:-8})],
    'St. Luke\'s Church':['parish',72,null,round(197,30,[[-22.5,0,5.1,72,'spire']],{cross:4,half:.3,roof:'tile'})],
    'Christuskirche Strehlen':['parish',66,null,round(249,27,[[-19,7.2,3.8,66,'cap'],[-17,-11.6,3.8,66,'cap']],{half:.34,cross:6})],
    'Trinitatiskirche':['parish',65,null,round(81,27,[[-20,0,4.4,65,'spire']],{half:.32,cross:6})],
    'St. Peter\'s Church':['parish',62,null,gothic(63,26,[[-20,0,4,62,'spire']],{half:.33,cross:6})],
    'Russian Orthodox Church':['russian',40,null,{turn:124}],
    'Old Synagogue Dresden':['synagogue',30,null,{turn:100}],
    'Arsenal (Zeughaus)':['house',18,null,tile],'Albertinum':['albertinum',26],
    'Dresden Academy of Fine Arts':['academy',51.6,known.views,{turn:97,at:[13.74295,51.05262],base:110.7}],
    'Sekundogenitur':['house',17,null,{base:116.5,...copper,tint:'sandstone'}],'Brühl Palace':['house',21,null,{base:115}],
    'Walls of Brühl’s Terrace':['terrace',5,null,{keep:true,base:111.5,stairs:240,deck:true}],'Belvedere':['house',13,null,{base:116.5,tint:'sandstone',...copper}],
    'Johanneum (Stables)':['house',21,null,{tint:'sandstone'}],'Taschenbergpalais':['house',28],'Coselpalais':['house',27],'Landhaus (Parliament)':['house',22],
    'Diet building (Ständehaus)':['staendehaus',56.5,known.views,{turn:112,at:[13.73932,51.0531],base:110.3}],
    'Building site of the Diet':['none',0],'Stairs of Brühl’s Terrace':['none',0],
    'New Town Hall':['hall',100.3,known.hall,{turn:115,at:[13.74052,51.04802],ridge:29,roof:'tile',towers:[[27.6,-13.3,8,100.3,'council']]}],
    'Town Hall of the Altstadt':['house',24],'New Town Hall of the Neustadt':['house',21],'Gewandhaus':['house',24],'Old Gewandhaus':['house',16,null,tile],
    'Schinkelwache (Altstadt Guard House)':['guardhouse',12.3,null,{turn:131,at:[13.73577,51.05318]}],
    'Ministry of Finance':['house',26,null,{tint:'sooty'}],
    'State Chancellery':['hall',58,null,{turn:71,at:[13.74827,51.05703],ridge:26,roof:'copper',towers:[[0,-6,6,58,'crown']]}],
    'Blockhaus':['house',19,null,{tint:'sandstone'}],'Monument to King John':['monument',11.5,null,{shade:false,turn:140,horse:true}],'Monument to King Frederick Augustus II':['monument',9.5,null,{shade:false,turn:200,four:true,ink:'bronze'}],
    'Luther Monument':['monument',7.5,null,{shade:false,turn:200,ink:'bronze'}],'Germania (victory monument)':['monument',11,null,{shade:false,turn:180,four:true,ink:'marble'}],
    'Golden Rider':['goldenrider',9.5,null,{turn:215}],
    'Japanese Palace':['japanese',25,null,{turn:152}],'Garden Palace':['garden',22,null,{at:[13.76286,51.03785],castle:'grossergarten'}],
    'Marcolini Palace':['house',14],'Kügelgen House':['house',18,null,tile],'Barracks':['house',14,null,tile],'Jägerhof (Hunting Court)':['house',13,null,tile],'Jägerhof':['house',14,null,tile],
    'Great Opera House at the Zwinger':['house',24,null,tile],'Moretti’s theatre':['house',18,null,tile],'Albert-Theater':['house',26],'Staatsschauspiel Dresden':['house',28,null,copper],
    'Neustadt Market Hall':['markethall',25.1,null,{turn:125,at:[13.744584,51.060352],base:113.8}],'Exhibition palace':['house',26],'Sarrasani Circus':['circus',29],'Kugelhaus':['ball',28],
    'Central Station':['station',34,null,{turn:117,at:[13.73148,51.04039],halls:[[-4,30,32,-122,54,10],[-50,16,19,-121,121,9],[41.7,15.4,19,-121,121,9]],fronts:[[54,117,-34,26,15]],cupola:[106.3,-3,10]}],
    'Dresden-Neustadt station':['house',20],'Leipziger Bahnhof':['house',12],'Schlesischer Bahnhof':['house',11],
    'Yenidze':['yenidze',62,null,{turn:32}],'Erlweinspeicher':['store',40],'Hochhaus am Albertplatz':['high',40],
    'German Hygiene Museum':['block',17],'Reichsbankgebäude':['house',24],'Arsenal (Military History Museum)':['house',26],'ReKa':['house',30],'Heizkraftwerk Mitte':['block',20],
    'Großmarkthalle':['house',15,null,tile],'Rudolf-Harbig-Stadion':['none',0],'Heinz-Steyer-Stadion':['none',0],'Beyer-Bau':['house',24],'Alter Schlachthof Dresden':['house',14,null,tile],
    'Palais Moszczyńska':['house',14],'Narrenhäusel':['house',14,null,tile]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Streets and landmarks</b> stand on the lines of the city plan. Buildings that still stand, or stand again, have their outline of today. Those that are gone were placed after old plans, to about 30 metres. The great buildings are drawn by hand after ground plans, today’s survey and photographs, but simplified: windows, figures and dormers follow the kind of the building, not a count. A card names the source of a height; heights without one are estimates.</p>
    <p><b>Houses up to 1944</b> follow the official map 1:25,000 of 1938, which draws every closed block and every single house. Houses that still stand have the outline, eaves and roof measured today. Where a block burned in February 1945, its edge and its streets are known; how it was divided into houses, and how high they were, is derived. The button “Which houses are known?” colours each house by this.</p>
    <p><b>Around the Epiphany Church</b> the church itself, the row south of it, Hauptstraße 15 to 21, the red corner house on Königstraße and the market hall follow today’s survey and photographs, window by window on the streets. The row north of the church has the front of the map of 1938; its division, heights and looks are estimated, and so are the church’s roof before 1859, the figures of its portals, the first year of the houses and the form of the Rebekka Fountain.</p>
    <p><b>Before about 1850</b> the suburbs stand on the ground that the Saxon survey of about 1781 (Meilenblätter) shows as built on. The blocks inside the old walls are those of 1938 in all years, so streets widened later, such as that to Pirnaischer Platz, already show too wide. In which year a house came is a guess; the plan only says when the city reached a place.</p>
    <p><b>In the Great Garden</b> the palace, pavilions and statues are drawn by hand as they stand today; trees and paths are those of today, so in earlier years they are only likely.</p>
    <p><b>Other trees, fields, people and the soot on the sandstone are invented.</b> Until 1820 the ramparts are shown as they were about 1781. Carts, carriages, market stalls and awnings, gardens and hedges, and the boats on the river, are invented too; they only follow the customs of the time.</p>
    <p><b>The Elbe</b> has the banks of the official map of 1938 and the quays the height measured today; their stairs are placed freely. Until 1856 it is as wide as the survey of about 1781 suggests, but how much wider is estimated, and so is the year of the change, which came step by step.</p>
    <p><b>Ground:</b> today’s surface without buildings, so later embankments can show.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Straßen und Wahrzeichen</b> stehen auf den Linien des Stadtplans. Gebäude, die noch oder wieder stehen, haben ihren heutigen Umriss. Verschwundene sind nach alten Plänen auf etwa 30 Meter genau platziert. Die großen Bauten sind nach Grundrissen, heutiger Vermessung und Fotografien von Hand gezeichnet, aber vereinfacht: Fenster, Figuren und Gauben folgen der Art des Gebäudes und sind nicht abgezählt. Die Karte eines Bauwerks nennt die Quelle seiner Höhe; Höhen ohne Quelle sind geschätzt.</p>
    <p><b>Häuser bis 1944</b> folgen dem Messtischblatt 1:25.000 von 1938, das jeden geschlossenen Block und jedes einzelne Haus zeigt. Häuser, die noch stehen, haben Umriss, Traufe und Dach der heutigen Vermessung. Wo ein Block im Februar 1945 verbrannte, sind sein Rand und seine Straßen bekannt; seine Teilung in Häuser und deren Höhe sind abgeleitet. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach.</p>
    <p><b>Rund um die Dreikönigskirche</b> folgen die Kirche selbst, die Häuserzeile südlich davon, die Hauptstraße 15 bis 21, das rote Eckhaus an der Königstraße und die Markthalle der heutigen Vermessung und Fotografien, an den Straßen Fenster für Fenster. Die Zeile nördlich der Kirche hat die Front der Karte von 1938; ihre Teilung, Höhen und ihr Aussehen sind geschätzt, ebenso das Dach der Kirche vor 1859, die Figuren der Portale, das erste Jahr der Häuser und die Form des Rebekkabrunnens.</p>
    <p><b>Vor etwa 1850</b> stehen die Vorstädte auf dem Grund, den die sächsischen Meilenblätter um 1781 als bebaut zeigen. Die Blöcke innerhalb der alten Mauern sind in allen Jahren die von 1938; später verbreiterte Straßen wie die zum Pirnaischen Platz erscheinen also zu früh so breit. In welchem Jahr ein Haus entstand, ist geschätzt; der Plan sagt nur, wann die Stadt einen Ort erreichte.</p>
    <p><b>Im Großen Garten</b> sind Palais, Pavillons und Statuen nach ihrem heutigen Stand von Hand gezeichnet; Bäume und Wege sind die von heute, für frühere Jahre also nur wahrscheinlich.</p>
    <p><b>Andere Bäume, Felder, Menschen und der Ruß auf dem Sandstein sind erfunden.</b> Die Wälle erscheinen bis 1820 so, wie sie um 1781 waren. Auch Fuhrwerke, Kutschen, Marktstände und Markisen, Gärten und Hecken sowie die Boote auf dem Fluss sind erfunden; sie folgen nur dem Brauch der Zeit.</p>
    <p><b>Die Elbe</b> hat die Ufer der amtlichen Karte von 1938, die Kais ihre heute vermessene Höhe; ihre Treppen sind frei gesetzt. Bis 1856 ist sie so breit, wie es die Aufnahme um 1781 nahelegt; wie viel breiter, ist geschätzt, ebenso das Jahr des Wechsels, der in Schritten kam.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne Gebäude, spätere Aufschüttungen können also sichtbar sein.</p>`],
  sources:[['GeoSN: Messtischblatt 4948, 1938; 3D-Stadtmodell LoD2, dl-de/by-2-0, changed','https://www.landesvermessung.sachsen.de/'],['Sächsische Meilenblätter, HTW Dresden','https://kosm.geoinformation.htw-dresden.de/'],['Overture Maps','https://docs.overturemaps.org/attribution/'],['Cornelius Gurlitt, Die Bau- und Kunstdenkmäler des Königreichs Sachsen, 21–23, Dresden 1900–1903','https://archive.org/details/pbc.gda.pl.503382_21_Die_Bau_und_Kunstdenkmaler_des_1903'],known.frauenkirche,known.views]
}
