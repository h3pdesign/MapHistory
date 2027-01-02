import {elbeGround} from './elbe.js'
import {harbourQuay} from './harbour.js'
import {berlinShapes,palaceBridge} from './berlinModels.js'
import {saxonHouse} from './saxonHouses.js'

// Berlin from the fortress town of the electors to the last year before the great raids. See src/rome3d.js, src/paris3d.js and
// src/dresden3d.js for what each entry means. The outlines and years come from data/plans/berlin.txt, what that plan leaves out
// from data/plans/berlin-town.txt, and the houses from the plan of about 1910, read by scripts/berlin1910.py.
const known={
  survey:['Geoportal Berlin','https://gdi.berlin.de/'],
  dom:['Berliner Dom','https://www.berlinerdom.de/'],
  palace:['Humboldt Forum','https://www.humboldtforum.org/']
}
const tile={roof:'tile'},copper={roof:'copper'},plaster={tint:'plaster'}
const gothic=(turn,ridge,towers,more)=>({turn,ridge,towers,tint:'brickwork',...more}),round=(turn,ridge,towers,more)=>({turn,ridge,towers,round:true,tint:'plaster',...more})
const depot=(turn,halls,fronts)=>({turn,halls,fronts})
// The quays: first year, where they begin and end, the height of their edge, and what src/harbour.js puts on them. Heights and years are estimated.
const way={rail:9999,ships:.5,goods:.35,barge:true,flag:false},quays=[[1690,[13.4008,52.5214],[13.4168,52.5137],34.5,{...way,granite:1780}],[1690,[13.4012,52.5190],[13.4078,52.5150],34.5,{...way,granite:1780}]]
export const berlin3d={
  id:'berlin',name:['Berlin','Berlin'],boats:[5,25,46,.72],hedges:true,span:[1690,1940],usual:1908,shapes:{...berlinShapes,quay:harbourQuay},quays,form:o=>elbeGround(o,{level:32.2,quays}),town:true,timed:true,fields:true,labels:'light',
  ground:{file:'plans/berlin.dem',west:13.363,south:52.4965,east:13.441,north:52.5365,nx:372,ny:314,far:{cells:72,reach:110}},
  river:32.2,water:'',waterName:['Spree','Spree'],waterAt:[13.4170,52.5122],beyond:'plans/berlin-river',heart:[13.4025,52.5180],country:'#a9ad6c',haze:'#d3d8c8',fog:[4500,26000],
  crossings:{'Palace Bridge (Schloßbrücke)':palaceBridge},bridges:'[Bb]rücke|^Long Bridge|Bridge',
  gates:/(Tor|tor)( \(|$)/,squareGates:true,groves:/friedhof|cemetery/i,houses:()=>({kind:'northern'}),house:saxonHouse,
  // Places kept free: Pariser Platz, the squares beside the opera and the guardhouse, Gendarmenmarkt, and the ground around the palace, the cathedral and the pleasure garden.
  clear:[
    [1734,null,'#c9ba96',[[13.37745,52.51685],[13.37805,52.51690],[13.3798,52.51675],[13.3799,52.51595],[13.37820,52.51580],[13.37760,52.51570]],true],
    [1873,null,'#8fa65f',[[13.3700,52.5201],[13.3751,52.52005],[13.3752,52.5171],[13.3703,52.5171]]],
    [1742,null,'#c3b590',[[13.3937,52.51705],[13.3944,52.51708],[13.3944,52.5162],[13.3937,52.5162]]],[1742,null,'#c3b590',[[13.39515,52.51725],[13.3962,52.51728],[13.3962,52.5168],[13.39515,52.51675]]],[1818,null,'#c3b590',[[13.3950,52.5184],[13.3961,52.51845],[13.3961,52.5176],[13.3950,52.51755]]],
    [1701,null,'#c9ba96',[[13.39105,52.51515],[13.39300,52.51522],[13.39335,52.51225],[13.39145,52.51215]],true],
    [1690,null,'#c3b590',[[13.39790,52.51885],[13.39930,52.52000],[13.40030,52.52010],[13.40110,52.51990],[13.40240,52.51850],[13.40385,52.51755],[13.40330,52.51670],[13.40190,52.51625],[13.40010,52.51625],[13.39850,52.51770]]]
  ],
  // Buildings of the city plan that data/plans/berlin-town.txt sets in their right place, with their first year.
  moved:['Garrison Church|1722', 'Franciscan Church|1250', 'St Peter’s (Petrikirche)|1853', 'Trinity Church (Dreifaltigkeitskirche)|1739', 'Georgenkirche|1780', 'Bethlehem Church|1737', 'Dorotheenstadt Church|1678', 'Luisenstadt Church|1753', 'Jerusalem Church|1728', 'Old Cathedral|1750', 'Exchange|1863', 'Academy of Architecture|1836', 'New Synagogue|1866', 'Reich Chancellery|1878', 'Kroll Opera House|1844', 'Potsdamer Bahnhof|1838', 'Anhalter Bahnhof|1841', 'Stettiner Bahnhof|1842', 'Lehrter Bahnhof|1871', 'Görlitzer Bahnhof|1867'],
  // Oil lamps, then gas from 1826, then electric light from 1882.
  hour:16.25,windows:.42,lamps:year=>year<1826?.45:year<1885?.8:1,
  known:[
    ['#2f7d6b','on the plan of about 1910, height measured today','auf dem Plan um 1910, Höhe heute vermessen'],
    ['#3f74b5','on the plan of about 1910, height estimated','auf dem Plan um 1910, Höhe geschätzt'],
    ['#d79a2b','an earlier house on the same plot, derived','älteres Haus auf demselben Grundstück, abgeleitet'],
    ['#b5543c','invented','erfunden']
  ],
  paved:[
    [1690,1829,'#a9a874',[[13.3985,52.5180],[13.3960,52.5205],[13.3942,52.5222],[13.3962,52.5222],[13.3992,52.5206],[13.4005,52.5196]]],
    [1830,1940,'#c3b590',[[13.3985,52.5180],[13.3960,52.5205],[13.3942,52.5222],[13.3962,52.5222],[13.3992,52.5206],[13.4005,52.5196]]],
    // The old town between its moats, the towns in the west, and the suburbs as they were built up.
    [1690,1940,'#c3b590',[[13.4000,52.5203],[13.4048,52.5226],[13.4098,52.5212],[13.4140,52.5182],[13.4152,52.5158],[13.4128,52.5135],[13.4085,52.5117],[13.4035,52.5113],[13.4000,52.5128],[13.3990,52.5160],[13.3985,52.5180]]],
    [1690,1940,'#c3b590',[[13.3795,52.5188],[13.3950,52.5196],[13.3972,52.5140],[13.3960,52.5085],[13.3855,52.5080],[13.3835,52.5140],[13.3800,52.5150]]],
    [1740,1940,'#c3b590',[[13.3772,52.5185],[13.3835,52.5190],[13.3865,52.5085],[13.3985,52.5098],[13.3925,52.4995],[13.3900,52.4990],[13.3765,52.5095]]],
    [1862,1940,'#bdb193',[[13.3778,52.5085],[13.3900,52.4990],[13.4020,52.4990],[13.4180,52.4990],[13.4340,52.5010],[13.4390,52.5090],[13.4330,52.5230],[13.4200,52.5300],[13.4080,52.5350],[13.3880,52.5340],[13.3790,52.5300],[13.3770,52.5200]]]
  ],
  walls:{default:[4.2,null,'brickwork',0],'Customs wall (Akzisemauer)':[4.2,null,'brickwork',0]},
  roofed:['house','hall','bricks','tower'],
  common:{f:['earthwork',6],a:['none',0],k:['none',0],n:['none',0],x:['house',16],b:['house',15],s:['house',18],t:['parish',22,null,{ridge:19,...plaster,...tile}]},
  table:[13.4025,52.5180,480,110],
  sights:[
    [['Whole city','Ganze Stadt'],13.4025,52.5180,3300,20,,.86],
    [['Palace and cathedral','Schloss und Dom'],13.4008,52.5182,560,110,,1.14],
    [['Museum Island','Museumsinsel'],13.3978,52.5200,620,150,1830,1.05],
    [['Unter den Linden','Unter den Linden'],13.3945,52.5173,520,75,,1.14],
    [['Brandenburg Gate','Brandenburger Tor'],13.3780,52.51628,260,268,1734,1.2],
    [['Gendarmenmarkt','Gendarmenmarkt'],13.3925,52.5136,340,275,,1.1],
    [['Königsplatz and Reichstag','Königsplatz und Reichstag'],13.3742,52.5186,480,60,1873,1.12],
    [['St Nicholas’s, the oldest quarter','Nikolaiviertel'],13.4075,52.5168,330,40,,1.08],
    [['Alexanderplatz','Alexanderplatz'],13.4125,52.5213,480,30,,1.05],
    [['Red Town Hall','Rotes Rathaus'],13.4083,52.5183,330,130,1861,1.12],
    [['New Synagogue','Neue Synagoge'],13.3946,52.5249,260,35,1866,1.12],
    [['Leipziger Platz','Leipziger Platz'],13.3780,52.5098,500,70,1734,1.02],
    [['Belle-Alliance-Platz','Belle-Alliance-Platz'],13.3916,52.4994,600,350,1734,.98],
    [['Anhalter Bahnhof','Anhalter Bahnhof'],13.3820,52.5030,430,190,1880,1.05]
  ],
  periods:[[1700,['Fortress and royal seat','Festung und Residenz']],[1780,['Berlin of Frederick the Great','Berlin Friedrichs des Großen']],[1835,['Schinkel’s Berlin','Schinkels Berlin']],[1880,['Capital of the Empire','Reichshauptstadt']],[1908,['City of tenements','Stadt der Mietshäuser']],[1938,['Before the destruction','Vor der Zerstörung']]],
  models:{
    'Berlin Palace':['royalpalace',72.4,known.palace,{turn:53.6,at:[13.40157,52.51719]}],
    'Cathedral':['dom',114,known.dom,{turn:148.2,at:[13.401059,52.51912]}],
    'Old Cathedral':['olddom',42,null,{turn:147.5}],
    'Dominican Church (old cathedral)':['parish',42,null,gothic(104.9,24,[[-27,-8,3.4,42,'spire'],[-27,8,3.4,42,'spire']],tile)],
    'Brandenburg Gate':['gate',26,null,{turn:-6.5}],'Old Brandenburg Gate':['none',0],
    'Arsenal (Zeughaus)':['armoury',19,known.survey,{turn:83.8}],
    'Altes Museum':['altes',26.5,null,{turn:57.8,at:[13.39878,52.51945]}],'Neues Museum':['neues',31,known.survey,{turn:140.9}],
    'National Gallery':['temple',30,known.survey,{turn:141.6,at:[13.39825,52.52087]}],
    'Kaiser-Friedrich-Museum (Bode Museum)':['bode',48.7,known.survey,{turn:139.1,at:[13.39495,52.52173],tip:-38,off:26,rear:43}],
    'Pergamon Museum':['pergamon',29,null,{turn:49.6,at:[13.39659,52.52097]}],
    'French Cathedral':['gontard',70,null,{turn:84.3,at:[13.39240,52.51440]}],'German Cathedral':['gontard',70,null,{turn:84.3,at:[13.39270,52.51275]}],
    'French Church':['house',15,null,tile],'New Church (German Church)':['rotunda',26,null,{turn:84,r:12,arms:1}],
    'Schauspielhaus':['theatre',37,known.survey,{turn:-5.7,at:[13.39182,52.51358]}],
    'St Hedwig’s Cathedral':['hedwig',35.6,known.survey,{turn:146.6}],
    'Opera House':['opera',28.5,known.survey,{turn:-5.7,at:[13.39475,52.51660]}],
    'Prince Henry’s Palace (University)':['university',26.3,known.survey,{turn:173.8,at:[13.39363,52.51828]}],
    'Royal Library':['library',25.5,known.survey,{turn:174.2,at:[13.39317,52.51643]}],
    'Neue Wache':['guard',10.9,known.survey,{turn:174}],
    'Kronprinzenpalais':['house',23,known.survey],'Prinzessinnenpalais':['house',18,known.survey,tile],'Old Palace (Wilhelm I)':['house',22,null,{roof:'lead'}],
    'Palais am Festungsgraben':['house',20],'State Library':['house',33,known.survey,copper],'Alter Marstall':['house',22,null,tile],'Ephraim-Palais':['house',21,known.survey,copper],
    'New Synagogue':['newsynagogue',50,null,{turn:208.6}],
    'Red Town Hall':['redhall',74,known.survey,{turn:50.5}],'Old Town Hall':['house',18,null,tile],
    'Old City Hall (Altes Stadthaus)':['tower',101,known.survey,{turn:3.5,ridge:29,tower:[2,-36]}],
    'New Royal Stables (Neuer Marstall)':['house',30,known.survey,{roof:'lead'}],
    'Reichstag':['parliament',75,null,{turn:.4}],
    'Victory Column (first site)':['victory',61,null,{turn:180}],'Kroll Opera House':['house',22],'Raczyński Palace':['house',18],
    'Nikolaikirche':['nikolai',84,null,{turn:78.1}],'Marienkirche':['marien',89,null,{turn:85.6}],
    'Parochialkirche':['parochial',65,null,{turn:108.4}],'Sophienkirche':['sophie',69,null,{turn:74.6}],
    'Garrison Church':['parish',22,null,round(67.3,22,[],tile)],
    'Franciscan Church':['parish',30,null,gothic(66.7,24,[[-26,-8,1.8,30,'spire',1845],[-26,8,1.8,30,'spire',1845]],tile)],
    'St Peter’s (Petrikirche)':['parish',52,null,gothic(99.9,24,[[-22,0,4.4,52,'spire']],tile)],'New St Peter’s (Petrikirche)':['parish',111,null,gothic(44.6,34,[[-24,0,5.6,111,'spire']],{cross:6,half:.36})],
    'Friedrichswerdersche Kirche':['werder',42,known.survey,{turn:-20.8}],
    'Trinity Church (Dreifaltigkeitskirche)':['rotunda',40,null,{turn:-4,r:12.6,arms:1}],'Bethlehem Church':['rotunda',31,null,{turn:-4,r:10}],
    'Old Georgenkirche':['parish',44,null,round(75,17,[[-20,0,4,44,'bulb']],tile)],'Georgenkirche':['parish',105,null,round(75,28,[[-22,0,5.4,105,'spire']],{cross:4,half:.34,tint:'brickwork'})],
    'Dorotheenstadt Church':['parish',40,null,round(84,20,[[-15,0,3,40,'spire',1861]],tile)],
    'Luisenstadt Church':['parish',48,null,round(65,20,[[-19,0,4,48,'cap',1842]],tile)],
    'Jerusalem Church':['parish',70,null,round(175,22,[[-20,0,4.6,70,'spire']],{tint:'brickwork'})],
    'Spittel Church':['parish',20,null,gothic(94.9,12,[[-9,0,1.6,20,'spire']],tile)],
    'Zionskirche':['parish',67,null,round(-13.4,24,[[-24,0,5,67,'spire']],{tint:'brickwork',cross:12})],
    'St Bartholomew’s':['parish',65,null,gothic(134.7,22,[[-21,0,4.4,65,'spire']])],'St James’s':['parish',42,null,round(29,18,[[-19,-10,3.2,42,'cap']],tile)],
    'St Thomas’s':['parish',48,null,round(35.7,26,[[-26,-9,4,48,'cap'],[-26,9,4,48,'cap']],{tint:'brickwork',cross:8,half:.34})],
    'St Matthew’s':['parish',42,null,round(18.9,17,[[-19,0,3.2,42,'spire']],{tint:'brickwork'})],'St Elizabeth’s':['parish',14,null,round(170.5,14,[],tile)],
    'Synagogue Rykestraße':['parish',22,null,round(31.7,22,[],{tint:'brickwork'})],
    'Academy of Architecture':['academy',21,null,{turn:158}],'Exchange':['exchange',22,null,{turn:237.8,edge:35.6,half:46}],'Exchange (Old)':['house',14],
    'Packhof':['house',14],'Reichsbank':['house',25],'Police headquarters':['bricks',30],'Reich Chancellery':['house',18],'New Reich Chancellery':['house',20],
    'National Monument to Emperor William I':['emperor',20,null,{shade:false,turn:233}],
    'Monument to the Great Elector':['horseman',6.4,null,{shade:false,turn:230}],'Monument to Frederick the Great':['horseman',13.5,null,{shade:false,turn:84,high:true}],
    'Museum of Decorative Arts (Gropius-Bau)':['bricks',27,known.survey],'Prince Albrecht Palace':['house',16],'SS and Gestapo headquarters':['house',22],'Air Ministry (Ministry of Finance)':['block',27],
    'Wertheim department store':['house',30],'Postfuhramt':['bricks',23,known.survey],'Volksbühne':['house',28],'Märkisches Museum':['hall',53,null,{turn:52.3,ridge:19,tint:'brickwork',roof:'tile',towers:[[-6,-8,5.4,53,'spire']]}],
    'Monbijou Palace':['house',9,null,tile],'Palais Schwerin':['house',21,known.survey,tile],'Palais Podewils':['house',18,known.survey,tile],'Bethanien Hospital':['house',20,known.survey],
    'Invalides House':['house',14,null,tile],'Old Charité':['house',16,null,tile],'Anatomical Theatre':['domed',15],'Cadet School':['house',18,null,tile],'Friedrichs Orphanage':['house',16,null,tile],'Observatory':['domed',18],
    'Hamburger Bahnhof':['hamburger',22,null,{turn:148.8}],
    'Potsdamer Bahnhof':['station',24,null,depot(14,[[0,19,24,-133,112,8]],[[112,134,-24,24,20],[-133,112,-24,-19,10],[-133,112,19,24,10]])],
    'Anhalter Bahnhof':['station',34,null,depot(22.8,[[0,30,34,-85,84,15]],[[84,96,-32,32,25],[-85,84,-38,-30,13],[-85,84,30,38,13]])],
    'Stettiner Bahnhof':['station',26,null,depot(146.5,[[-20,19,24,-68,52,9],[20,19,24,-68,52,9]],[[52,68,-46,46,20]])],
    'Lehrter Bahnhof':['station',27,null,depot(180.5,[[0,22,27,-98,80,10]],[[80,99,-34,34,22],[-98,80,22,34,12],[-98,80,-34,-22,12]])],
    'Görlitzer Bahnhof':['station',22,null,depot(301,[[0,19,22,-90,76,9]],[[76,92,-22,22,16],[-90,60,-29,-19,13],[-90,60,19,29,13]])],
    'Ostbahnhof (Küstriner Platz)':['station',20,null,depot(305,[[0,14,19,-62,50,8]],[[50,64,-19,19,17]])],
    'Schlesischer Bahnhof (Ostbahnhof)':['station',21,null,depot(124.6,[[-19,18,21,-100,100,9],[19,18,21,-100,100,9]],[])],
    'Friedrichstraße Station':['halt',20,null,{turn:103,long:145,wide:32}],'Börse station (Hackescher Markt)':['halt',19,known.survey,{turn:73.1,long:100,wide:30}],'Alexanderplatz Station':['halt',24,known.survey,{turn:136.3,long:160,wide:38}],
    'City railway viaduct':['viaduct',6.4,null,{keep:true,shade:false}],
    'Moabit Cell Prison':['bricks',16]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Houses of about 1910</b> follow Straube’s plan of Berlin, which draws every house, side wing and rear building. A program read 27,859 plots from it by colour. Where a house still stands, its height was measured from the air; all other heights are estimated, at most the 22 metres to the eaves that the building code allowed. The button “Which houses are known?” colours each house by this.</p>
    <p><b>Before about 1862</b> the same plots carry lower, older houses. That a house stood there then is derived from when the city plan says a street was laid out; its shape is a guess. Streets that were widened or cut later, such as Kaiser-Wilhelm-Straße, therefore appear too early.</p>
    <p><b>The great buildings</b> were drawn by hand after the plan of 1910, today’s survey and photographs, simplified: storeys, columns, gables and domes follow each building, but not always the exact number of windows, and the figures on roofs and gables are plain. The memorial church on the north side of the cathedral, pulled down in 1975, is drawn freely, and older states of rebuilt houses are estimated. Buildings that are gone stand on their outline of 1910; their heights are published figures or estimates.</p>
    <p><b>The palace before 1698</b> is a free sketch of the Renaissance house, and Schlüter’s and Eosander’s building appears at once in the year when it was largely finished. Building sites, and the damage of 1848, 1919 and 1933 to 1940, are not shown.</p>
    <p><b>Fortress:</b> the line of walls and moats of 1662 to 1740 follows plans of 1652 and 1737; how high the ramparts were is estimated.</p>
    <p><b>Trees, fields, people and colours are invented.</b> The rows of trees on Unter den Linden follow the plan. Carts, carriages, market stalls and awnings, gardens and hedges, and the boats on the river, are invented too; they only follow the customs of the time.</p>
    <p><b>Ground:</b> today’s surface without buildings, so later fillings can show.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Die Häuser um 1910</b> folgen Straubes Übersichtsplan von Berlin, der jedes Haus, jeden Seitenflügel und jedes Hinterhaus zeigt. Ein Programm las daraus nach der Farbe 27.859 Grundstücke. Wo ein Haus noch steht, ist seine Höhe aus der Luft vermessen; alle anderen Höhen sind geschätzt, höchstens die 22 Meter Traufhöhe der Bauordnung. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach.</p>
    <p><b>Vor etwa 1862</b> tragen dieselben Grundstücke niedrigere, ältere Häuser. Dass dort schon ein Haus stand, ist daraus abgeleitet, wann der Stadtplan eine Straße zeigt; seine Form ist geraten. Später verbreiterte oder durchgebrochene Straßen wie die Kaiser-Wilhelm-Straße erscheinen deshalb zu früh.</p>
    <p><b>Die großen Bauten</b> sind nach dem Plan von 1910, heutiger Vermessung und Fotografien von Hand gezeichnet, vereinfacht: Geschosse, Säulen, Giebel und Kuppeln folgen jedem Gebäude, aber nicht immer der genauen Zahl der Fenster, und die Figuren auf Dächern und Giebeln sind schlicht. Die 1975 abgerissene Denkmalskirche an der Nordseite des Doms ist frei gezeichnet, ältere Zustände umgebauter Häuser sind geschätzt. Verschwundene Gebäude stehen auf ihrem Umriss von 1910; ihre Höhen sind veröffentlichte Angaben oder Schätzungen.</p>
    <p><b>Das Schloss vor 1698</b> ist eine freie Skizze des Renaissancebaus; Schlüters und Eosanders Bau erscheint auf einmal in dem Jahr, in dem er weitgehend fertig war. Baustellen und die Schäden von 1848, 1919 und 1933 bis 1940 sind nicht gezeigt.</p>
    <p><b>Festung:</b> Die Linie der Wälle und Gräben von 1662 bis 1740 folgt Plänen von 1652 und 1737; die Höhe der Wälle ist geschätzt.</p>
    <p><b>Bäume, Felder, Menschen und Farben sind erfunden.</b> Die Baumreihen Unter den Linden folgen dem Plan. Auch Fuhrwerke, Kutschen, Marktstände und Markisen, Gärten und Hecken sowie die Boote auf dem Fluss sind erfunden; sie folgen nur dem Brauch der Zeit.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne Gebäude, spätere Aufschüttungen können also sichtbar sein.</p>`],
  sources:[['Geoportal Berlin: Straube’s plan of about 1910, 3D buildings, DGM1, dl-de/zero-2-0','https://gdi.berlin.de/'],['Overture Maps','https://docs.overturemaps.org/attribution/'],known.dom,known.palace]
}
