import {viennaShapes} from './viennaModels.js'
import {viennaHouse} from './saxonHouses.js'
import {readPark} from './kasselPark.js'

// Vienna from the walled imperial seat of 1700 to the last year before the war. See src/rome3d.js, src/paris3d.js and src/dresden3d.js for
// what each entry means. Outlines and years come from data/plans/vienna.txt, what that plan leaves out from data/plans/vienna-town.txt, and
// the houses from the measured town of today, scripts/viennamap.py.
const known={
  survey:['BEV','https://data.bev.gv.at/'],
  dom:['Stephansdom','https://www.stephanskirche.at/'],
  wheel:['Wiener Riesenrad','https://wienerriesenrad.com/'],
  opera:['Wiener Staatsoper','https://www.wiener-staatsoper.at/']
}
const tile=[.50,.35,.28],slate=[.36,.38,.40]
const palace=(h,roof=tile,tint='plaster')=>['house',h,known.survey,{roof,tint}],lime=[.80,.76,.65],white=[.88,.85,.77],yellow=[.86,.74,.47],grey=[.70,.66,.58]
// A church: turn, tops of its bodies, towers and domes. See `church` in src/viennaModels.js.
const church=(h,turn,at,naves,more)=>['church',h,known.survey,{turn,at,naves,...more}]
const depot=(turn,halls,fronts)=>({turn,halls,fronts}),out=['none',0]
const inner=[[16.36265,48.21460],[16.36060,48.21450],[16.36190,48.21340],[16.36060,48.21030],[16.35850,48.20965],[16.36005,48.20905],[16.36070,48.20930],[16.36280,48.20640],[16.36720,48.20400],[16.36880,48.20360],[16.37330,48.20310],[16.37490,48.20320],[16.37840,48.20600],[16.37970,48.20710],[16.37960,48.21000],[16.37920,48.21130],[16.37500,48.21280],[16.36950,48.21560],[16.36880,48.21690]]
const belt=[[16.3556,48.2188],[16.3556,48.2025],[16.3610,48.2003],[16.3690,48.1992],[16.3765,48.1995],[16.3830,48.2040],[16.3860,48.2085],[16.3862,48.2117],[16.3795,48.2119],[16.3738,48.2141],[16.3705,48.2176],[16.3640,48.2197]]
export const vienna3d={
  id:'vienna',name:['Vienna','Wien'],boats:[5,24,46],hedges:true,span:[1700,1938],usual:1913,shapes:viennaShapes,load:()=>readPark('vienna'),town:true,timed:true,fields:true,labels:'light',
  ground:{file:'plans/vienna.dem',west:16.300,south:48.1745,east:16.4075,north:48.2285,nx:398,ny:300,far:{cells:72,reach:110}},
  river:156.5,water:'',waterName:['Danube Canal','Donaukanal'],waterAt:[16.3710,48.2183],beyond:'plans/vienna-river',heart:[16.3725,48.2085],country:'#a9ad6c',haze:'#d5dcd6',fog:[5500,30000],
  crossings:{},bridges:'brücke',gates:/^$/,squareGates:true,houses:()=>({kind:'northern'}),house:viennaHouse,clear:[],
  // Buildings of the city plan that data/plans/vienna-town.txt sets in their right place, with their first year.
  moved:['Wien (river)|null','Hofburg Palace|1279','Neue Burg|1913','Neue Burg museums|1913','Albertina|1744','Court library|1726','Belvedere|1723','City Hall|1883','University, main building|1884','Academy of Fine Arts Vienna|1877','Imperial Stables|1725','General Hospital (Narrenturm 1784)|1784','Arsenal|1856','Bastions|1561','Schottentor (gate)|1200','Kärntnertor (gate)|1200','Stubentor (gate)|1200','Rotenturmtor (gate)|1200','Old castle gate|1660','Nordbahnhof (first station)|1838','Nordbahnhof|1865','Kaiserin-Elisabeth-Westbahnhof|1858','Wien Südbahnhof|1841','Wien Franz-Josefs-Bahnhof|1872','Rotunda of the World\'s Fair|1873','Maria Theresa Monument|1888','Karlsplatz Stadtbahn Pavilions|1898','Leopoldstädter Tempel|1854','Theater am Kärntnertor|1708'],
  // Oil lamps from 1688, gas from the 1840s, then electric light.
  hour:10.5,windows:.42,lamps:year=>year<1842?.45:year<1885?.8:1,
  known:[
    ['#2f7d6b','stands today, height measured','steht heute, Höhe vermessen'],
    ['#3f74b5','on an outline of today, height estimated','auf heutigem Umriss, Höhe geschätzt'],
    ['#d79a2b','an earlier house on the same plot, derived','älteres Haus auf demselben Grundstück, abgeleitet'],
    ['#b5543c','invented','erfunden']
  ],
  paved:[[1700,1938,'#b9ae98',inner],[1858,1938,'#b9ae98',belt]],
  walls:{default:[4.2,null,'brickwork',0]},roofed:['house','castle','library','barracks','newcastle'],
  common:{f:out,a:out,k:out,n:out,x:['house',18],b:['house',18],s:['house',18],t:['parish',22,null,{ridge:19,round:true,tint:'plaster',roof:tile}]},
  table:[16.3668,48.2072,560,230],
  sights:[
    [['Whole city','Ganze Stadt'],16.3680,48.2075,3600,20,,.86],
    [['St Stephen’s','Stephansdom'],16.3730,48.2085,330,325,,1.12],
    [['Hofburg and Heldenplatz','Hofburg und Heldenplatz'],16.3650,48.2062,620,55,,1.02],
    [['The two great museums','Die beiden großen Museen'],16.3626,48.2056,470,48,1891,1.14],
    [['Ringstrasse with parliament and town hall','Ringstraße mit Parlament und Rathaus'],16.3592,48.2094,680,300,1883,1.04],
    [['State Opera','Staatsoper'],16.3691,48.2033,330,60,1869,1.1],
    [['St Charles’s','Karlskirche'],16.3716,48.1988,330,155,1737,1.14],
    [['Belvedere','Belvedere'],16.3805,48.1940,620,170,1723,1.06],
    [['Votive Church and university','Votivkirche und Universität'],16.3600,48.2142,520,330,1884,1.08],
    [['Graben and St Peter’s','Graben und Peterskirche'],16.3698,48.2090,260,340,,1.02],
    [['Walls and glacis','Basteien und Glacis'],16.3625,48.2095,900,75,1700,.98],
    [['Danube Canal','Donaukanal'],16.3765,48.2125,620,140,,1.1],
    [['Prater with the giant wheel','Prater mit dem Riesenrad'],16.3962,48.2155,620,320,1897,1.12],
    [['Schönbrunn','Schönbrunn'],16.3115,48.1833,780,200,,1.02],
    [['River Wien and Naschmarkt','Wienfluss und Naschmarkt'],16.3640,48.1990,560,235,,1.02]
  ],
  periods:[[1720,['Walled imperial seat','Ummauerte Kaiserstadt']],[1780,['Vienna of Maria Theresa','Wien Maria Theresias']],[1830,['Biedermeier','Biedermeier']],[1873,['The Ringstrasse rises','Die Ringstraße entsteht']],[1913,['Last year of peace of the Empire','Letztes Friedensjahr des Kaiserreichs']],[1937,['Before the war','Vor dem Krieg']]],
  models:{
    'St. Stephen\'s Cathedral':['stephan',136.4,known.dom,{turn:125.1,at:[16.373192,48.208462]}],
    // The Hofburg.
    'Amalienburg':['castle',24,known.survey,{tint:white}],'Leopoldine Wing':['castle',25,known.survey,{tint:white}],'Swiss Wing':['castle',22,known.survey,{tint:[.72,.55,.44]}],'Stallburg':['castle',20,known.survey,{tint:white}],
    'Imperial Chancellery Wing':['castle',26,known.survey,{tint:white}],'Court Library':['library',44,known.survey,{turn:37,at:[16.36666,48.20617],ridge:27}],'Winter Riding School':['castle',24,known.survey,{tint:white}],'Redoute Wing':['castle',22,known.survey,{tint:white}],
    'St Michael’s Wing':['castle',27,known.survey,{roof:[.45,.47,.48],turn:37,at:[16.3663,48.2072],tint:lime,domes:[[24.5,-46,10.4,20,29,53,1],[36,3,8,18,27,39]]}],
    'Hall of Ceremonies':['castle',24,known.survey,{tint:lime}],'Neue Burg':['newcastle',42,known.survey,{turn:48,at:[16.3645,48.2053]}],'Albertina':['castle',24,known.survey,{tint:yellow}],
    'Augustinian Monastery':['castle',20,known.survey,{tint:white}],'Palm House in the Burggarten':['palms',15,known.survey,{turn:126,long:110,wide:15,at:[16.36615,48.20525]}],
    'Old Burgtheater':['house',18],'Burgtor':['castlegate',12.6,known.survey,{turn:138.4,at:[16.362695,48.205652]}],'Temple of Theseus':['temple',11,known.survey,{turn:169.2,at:[16.361687,48.208411]}],
    // The Ringstrasse.
    'State Opera':['opera',40.6,known.opera,{turn:18.7,at:[16.369106,48.203247]}],
    'Kunsthistorisches Museum':['museum',64.6,known.survey,{turn:48.2,at:[16.361777,48.203743]}],'Natural History Museum':['museum',65.6,known.survey,{turn:228.4,at:[16.359743,48.205271]}],
    'Austrian Parliament Building':['parliament',26,known.survey,{turn:11,at:[16.358465,48.208088]}],'City Hall':['townhall',105,known.survey,{turn:10.9,at:[16.357376,48.210834]}],
    'Burgtheater':['burg',43.4,known.survey,{turn:10.8,at:[16.361473,48.210295]}],'University':['university',42,known.survey,{turn:11.1,at:[16.360137,48.213115]}],
    'Votive Church':['votive',99,known.survey,{turn:122.7,at:[16.35913,48.215438]}],'Stock Exchange':['exchange',30,known.survey,{turn:148.6,at:[16.366693,48.215058]}],
    'Rossauer Barracks':['barracks',26,known.survey,{turn:55.4,at:[16.367174,48.217945],towers:[[-142,-70,6,34],[-142,70,6,34],[142,-70,6,34],[142,70,6,34],[0,-72,8,37],[0,72,8,37]]}],
    'Palace of Justice':['house',33,known.survey,{tint:lime,roof:'lead'}],'Academy of Fine Arts':palace(33,'lead',lime),'Musikverein':['music',29,known.survey,{turn:18.6,at:[16.37275,48.200495]}],
    'Vienna Künstlerhaus':palace(20,'lead',lime),'MAK – Museum of Applied Arts':['house',26,known.survey,{tint:[.72,.42,.32],roof:'lead'}],'Kursalon':palace(20,'copper',yellow),'Government Building on the Stubenring':palace(36,'copper',lime),
    'Austrian Postal Savings Bank':palace(31,'lead',[.84,.83,.80]),'Urania':['house',28,known.survey,{tint:white,roof:'copper'}],'Konzerthaus':palace(26,'copper',white),'Volkstheater':palace(28,'copper',lime),
    'Secession Building':['secession',19,known.survey,{turn:136.7,at:[16.365771,48.200503]}],'TU Wien':palace(24,tile,yellow),'Hotel Metropole':palace(27,slate,lime),
    'Palais Epstein':palace(27,'lead',lime),'Palais Todesco':palace(27,'lead',lime),'Palais Equitable':palace(30,'copper',grey),'Café Landtmann':palace(28,slate,lime),'Deutschmeister-Palais':palace(30,'copper',lime),'Café Museum':palace(26),'Zacherlhaus':palace(30,'copper',[.42,.44,.46]),'Looshaus':palace(29,'copper',white),
    // Churches.
    'Karlskirche':['karl',72,known.survey,{turn:63.6,at:[16.37188,48.198274]}],'St. Peter\'s Church':['peter',58,known.survey,{turn:51.3,at:[16.369994,48.209441]}],
    'Church of Saint Mary of the Victory':['victory',68,known.survey,{turn:110.8,at:[16.337775,48.193169]}],
    'Maria am Gestade':church(56,100.8,[16.37058,48.212862],[[-26,0,-5,5,17,27],[0,26,-6,6,23,35]],{pointed:true,tint:grey,apse:[26,5.6,22,32],towers:[[-1,8,3.6,34,56,'stone']]}),
    'Minoritenkirche':church(60,112.6,[16.363817,48.209494],[[-23,18,-17,14,24,46]],{pointed:true,tint:grey,towers:[[17,-4,4,44,60,'cap']]}),
    'Augustinian Church':church(61,165.1,[16.367709,48.205694],[[-30,22,-10,10,20,33],[22,44,-5.5,5.5,20,31]],{pointed:true,tint:[.80,.77,.70],towers:[[29,-7,3,38,61,'spire']]}),
    'St. Michael\'s Church':church(78,108.1,[16.367417,48.207989],[[-24,14,-7,7,20,28],[14,36,-5,5,18,26],[-24,14,-13,13,10,12]],{front:[-24,10,20,5],towers:[[-20,9,3.2,44,78,'spire']]}),
    'Jesuit Church':church(54,29.9,[16.377708,48.209153],[[-26,26,-7,7,24,33],[-26,22,-13,13,14,17]],{front:[-26,13,25,4],towers:[[-23,-10,3.4,36,54,'cap'],[-23,10,3.4,36,54,'cap']]}),
    'Dominican Church':church(38,129,[16.379197,48.20875],[[-26,14,-8,8,20,29],[14,28,-7,7,18,24],[-26,14,-13,13,12,14]],{front:[-26,12,22,6],domes:[[10,0,6,6,20,30,38]]}),
    'Franciscan Church':church(50,123.6,[16.374654,48.206174],[[-18,14,-8,8,17,29]],{front:[-18,9,20,7],towers:[[17,6,2.6,30,50,'onion']]}),
    'Piarist Church':church(57,82.6,[16.349231,48.210571],[[-22,16,-12,12,19,30],[-32,-22,-6,6,17,24]],{front:[22,13,22,6],towers:[[22,-13,3.6,38,57,'cap',1858],[22,13,3.6,38,57,'cap',1858]],domes:[[2,0,9,9,22,26,34]]}),
    'Church of Mariahilf':church(47,145.5,[16.353177,48.198894],[[-22,22,-9,9,18,27]],{front:[-24,8,22,5],towers:[[-23,-8,3.6,31,47,'onion'],[-23,8,3.6,31,47,'onion']]}),
    'Servite Church':church(46,102.2,[16.363646,48.220696],[[-20,20,-7,7,16,23]],{front:[24,7,19,4],towers:[[23,-8,3.4,28,46,'cap',1756],[23,8,3.4,28,46,'cap',1756]],domes:[[5,0,12,9,16,21,34]],domed:'tile'}),
    'Schottenkirche':church(48,87.5,[16.364986,48.21202],[[-24,30,-8,8,20,30]],{front:[-26,9,22,5],towers:[[-23,-9,3.4,22,31,'cap'],[-23,9,3.4,22,31,'cap'],[35,0,3.4,32,48,'cap']]}),
    'Kirche am Hof':church(34,115,[16.368654,48.210883],[[-26,22,-9,9,24,34],[-26,18,-15,15,18,19]],{front:[-26,14,25,5]}),'Trinity Church on Alser Straße':church(43,2.4,[16.352814,48.214421],[[-24,30,-8,8,18,27]],{front:[33,8,19,5],towers:[[31,-8,3.4,29,43,'onion'],[31,8,3.4,29,43,'onion']]}),
    'Paulaner Church':church(44,8.3,[16.367452,48.196064],[[-20,16,-7,7,15,23]],{towers:[[-17,0,2.8,26,44,'onion']]}),'Carmelite Church':church(41,15.7,[16.380135,48.216055],[[-20,18,-8,8,17,26]],{front:[-20,8,19,5],towers:[[18,8,2.8,26,41,'onion']]}),
    'Lichtental Church':church(37,74.8,[16.358007,48.227383],[[-20,18,-8,8,15,23]],{front:[-20,8,18,4],towers:[[-18,-8,3,24,37,'cap',1830],[-18,8,3,24,37,'cap',1830]]}),
    'Guards’ Church':church(26,30.2,[16.379061,48.197839],[[-11,11,-9,9,12,15]],{front:[-11,7,13,4],domes:[[0,0,7,7,12,18,26]]}),'Greek Church':church(28,40,[16.377454,48.210721],[[-14,14,-9,9,17,22]],{tint:[.62,.32,.24]}),
    'St Elizabeth’s':church(66,68.8,[16.372531,48.188355],[[-20,22,-9,9,15,26]],{pointed:true,tint:'brickwork',roof:slate,towers:[[-24,0,3.8,38,66,'spire']]}),
    'Rudolfsheim Church':church(70,67.8,[16.323354,48.197057],[[-24,24,-9,9,17,30],[2,14,-18,18,17,29,1]],{pointed:true,tint:'brickwork',roof:slate,towers:[[20,12,3.8,42,70,'spire']]}),
    'Salesian Church':church(49,350,[16.381666,48.195883],[[-14,-8,-6,6,16,18],[6,17,-6,6,24,28]],{tint:white,front:[17,7,24,5],domes:[[0,0,10,9,0,25,49]]}),
    'Capuchin Church':church(31,108,[16.369967,48.205701],[[-13,11,-6,6,15,23],[-20,-13,-4,4,13,17]],{towers:[[-20,-4,1.4,21,31,'onion']]}),'St. Rochus':church(39,44,[16.390221,48.202197],[[-14,22,-9,9,16,27],[-28,-14,-6,6,14,22]],{front:[25,9,20,5],towers:[[24,-7.5,2.8,28,39,'onion'],[24,7.5,2.8,28,39,'onion']]}),'Saint Nicholas Cathedral':['russian',45,known.survey,{turn:92.5,at:[16.385033,48.197451]}],
    'Leopoldstadt Temple':['house',22,null,{tint:[.72,.45,.34]}],'Stadttempel':palace(18),'Church of the Teutonic Order':palace(21),'Lutheran City Church':palace(18),'Reformed City Church':palace(20),
    // Palaces and institutions beyond the walls.
    'Upper Belvedere':['belvedere',30.6,known.survey,{turn:81.8,at:[16.380903,48.191533]}],'Lower Belvedere':palace(15,tile,white),'Palais Schwarzenberg':palace(23,'copper',yellow),'Gartenpalais Liechtenstein':palace(28,tile,white),
    'Palais Trautson':palace(26,tile,white),'Palais Auersperg':palace(22,tile,white),'Palais Augarten':palace(17,tile,yellow),'Palais Razumovsky':palace(16,'lead',white),'Palais Schönborn':palace(17,tile,white),'Palais Clam-Gallas':palace(16,tile,yellow),'Josephinum':palace(19,tile,yellow),
    'Palais Kinsky':palace(24,tile,white),'Palais Lobkowitz':palace(24,tile,grey),'Palais Pallavicini':palace(25,tile,white),'Palais Coburg':palace(25,'lead',white),'Stadtpalais Liechtenstein':palace(27,tile,white),'Palais Ferstel':palace(28,'lead',lime),'Schottenstift':palace(24),
    'Schönbrunn Palace':['bergpark',null,known.survey,{keep:true,shade:false,castle:'schoenbrunn',lift:1.1,at:[16.31218,48.18473]}],'Gloriette':out,'Neptune Fountain':out,'Palmenhaus Schönbrunn':['palms',25,known.survey,{turn:20.2,long:111,wide:28,at:[16.302907,48.184215]}],
    'Vienna Technical Museum':palace(26,'lead',[.80,.78,.72]),'Imperial Stables':palace(17,tile,yellow),'Mint':palace(21,tile,yellow),'Narrenturm':['ring',18,known.survey],'Volksoper':palace(22),'Raimund Theater':palace(18),'Theater an der Wien':palace(20,tile,yellow),'Theater in der Josefstadt':palace(16,tile,yellow),'Carltheater':palace(20,tile,white),'Sofiensaal':palace(15,tile,yellow),'Theater am Kärntnertor':['house',16],
    'Army Museum in the Arsenal':['armoury',45,known.survey,{turn:50.4,at:[16.387948,48.185078]}],'Rotunda of the World’s Fair':['rotunda',84],'Wiener Riesenrad':['wheel',64.75,known.wheel,{turn:7,at:[16.395896,48.216683],shade:false}],
    // Stations.
    'Südbahnhof':['station',26,null,depot(146,[[0,18,26,-87,66,11]],[[66,87,-31,31,22],[-87,66,-31,-18,14],[-87,66,18,31,14]])],
    'Staatsbahnhof (Ostbahnhof)':['station',24,null,depot(56,[[0,14,24,-75,58,10]],[[58,75,-24,24,20],[-75,58,-24,-14,13],[-75,58,14,24,13]])],
    'Nordbahnhof':['station',28,null,depot(36,[[0,17,28,-80,80,13]],[[-85,85,-36,-17,20],[-85,85,17,36,20]])],
    'Westbahnhof':['station',25,null,depot(68,[[0,17,25,-85,66,11]],[[66,87,-36,36,20],[-87,66,-36,-17,14],[-87,66,17,36,14]])],
    'Franz-Josefs-Bahnhof':['station',25,null,depot(170,[[0,15,25,-73,56,11]],[[56,75,-31,31,20],[-75,56,-31,-15,14],[-75,56,15,31,14]])],
    // Walls, monuments and fountains.
    'Bastions':['bastion',9,null,{keep:true,shade:false}],
    ...Object.fromEntries([['Schottentor',14],['Kärntnertor',13],['Stubentor',13],['Rotenturmtor',14],['Neutor',12],['Fischertor',11],['Old Burgtor',12]].map(([n,h])=>[n+' (gate)',['gatehouse',h]])),
    'Plague column':['plague',18,null,{shade:false}],'Maria Theresa Monument':['empress',19.4,null,{shade:false,turn:138}],'Prince Eugene Monument':['monument',11,null,{shade:false,turn:140,horse:true}],'Archduke Charles Monument':['monument',11,null,{shade:false,turn:140,horse:true}],
    'Emperor Joseph II Monument':['monument',10,null,{shade:false,turn:125,horse:true}],'Emperor Francis Monument':['monument',12,null,{shade:false,turn:40}],'Schwarzenberg Monument':['monument',10,null,{shade:false,turn:18,horse:true}],
    'Tegetthoff Column':['prows',20,null,{shade:false}],'Providence Fountain (Donnerbrunnen)':['fountain',6,null,{shade:false,ink:'lead'}],'Wedding Fountain':['fountain',12,null,{shade:false}],'Athena Fountain':['fountain',13,null,{shade:false}],'Mozart Monument':['monument',7.5,null,{shade:false,turn:20}],
    'Karlsplatz Stadtbahn Pavilions':['pavilions',8,null,{turn:100,shade:false}]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Houses:</b> most of Vienna’s streets still run as around 1900, and many of its houses still stand. They have today’s outline and the height that a laser scan of the city measured. Tall modern blocks were brought down to the height that the old building code allowed, and quarters that came later were left out. The button “Which houses are known?” colours each house by this.</p>
    <p><b>When a single house was built is not known here.</b> Its year is drawn by lot from the decades in which its quarter grew. Before that, lower houses stand on the same plot; that a house stood there is derived, its shape is a guess. Houses that were torn down or bombed appear with the outline of what stands there today.</p>
    <p><b>The great buildings</b> were drawn by hand. Their walls, eaves, ridges and domes follow the laser scan, windows, columns and figures follow photographs, simplified. Schönbrunn is the model of the castle museum. The Neue Burg, St Charles’s and the other great houses appear at once in the year when they were largely finished; building sites are not shown.</p>
    <p><b>Buildings that are gone:</b> the old Burgtheater, the Rotunda of the World’s Fair, the great railway stations and the Leopoldstadt Temple stand on estimated outlines. Heights of the stations are estimates.</p>
    <p><b>Walls and glacis:</b> the bastions follow the line of the city plan in broad strokes. Their height, the gates and the avenues on the glacis are estimated; the ditch and the outer works are missing. The River Wien follows today’s course, its width before 1899 is estimated.</p>
    <p><b>Trees:</b> in the old parks they stand where they stand today. The Prater wood, the fields, the people and the colours are invented. Carts, carriages, market stalls and awnings, gardens and hedges, and the boats on the river, are invented too; they only follow the customs of the time.</p>
    <p><b>Ground:</b> today’s surface without buildings, so later fillings can show.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Häuser:</b> Die meisten Straßen Wiens verlaufen noch wie um 1900, und viele Häuser stehen noch. Sie haben ihren heutigen Umriss und die Höhe, die eine Laservermessung der Stadt ergab. Hohe moderne Blöcke wurden auf die Höhe der alten Bauordnung gekürzt, später entstandene Viertel weggelassen. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach.</p>
    <p><b>Wann ein einzelnes Haus gebaut wurde, ist hier nicht bekannt.</b> Sein Jahr ist aus den Jahrzehnten gelost, in denen sein Viertel wuchs. Davor stehen auf demselben Grundstück niedrigere Häuser; dass dort ein Haus stand, ist abgeleitet, seine Form ist geraten. Abgerissene oder zerbombte Häuser erscheinen mit dem Umriss dessen, was heute dort steht.</p>
    <p><b>Die großen Bauten</b> sind von Hand gezeichnet. Mauern, Traufen, Firste und Kuppeln folgen der Laservermessung, Fenster, Säulen und Figuren folgen vereinfacht Fotografien. Schönbrunn ist das Modell des Burgenmuseums. Neue Burg, Karlskirche und die anderen großen Häuser erscheinen auf einmal in dem Jahr, in dem sie weitgehend fertig waren; Baustellen sind nicht gezeigt.</p>
    <p><b>Verschwundene Bauten:</b> Das alte Burgtheater, die Rotunde der Weltausstellung, die großen Bahnhöfe und der Leopoldstädter Tempel stehen auf geschätzten Umrissen. Die Höhen der Bahnhöfe sind Schätzungen.</p>
    <p><b>Basteien und Glacis:</b> Die Basteien folgen in groben Zügen der Linie des Stadtplans. Ihre Höhe, die Tore und die Alleen auf dem Glacis sind geschätzt; Graben und Außenwerke fehlen. Der Wienfluss folgt dem heutigen Lauf, seine Breite vor 1899 ist geschätzt.</p>
    <p><b>Bäume:</b> In den alten Parks stehen sie, wo sie heute stehen. Der Wald des Praters, Felder, Menschen und Farben sind erfunden. Auch Fuhrwerke, Kutschen, Marktstände und Markisen, Gärten und Hecken sowie die Boote auf dem Fluss sind erfunden; sie folgen nur dem Brauch der Zeit.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne Gebäude, spätere Aufschüttungen können also sichtbar sein.</p>`],
  sources:[['BEV: laser scan of Austria, 1 m, CC BY 4.0, changed','https://data.bev.gv.at/'],['Overture Maps','https://docs.overturemaps.org/attribution/'],known.dom,known.opera,known.wheel]
}
