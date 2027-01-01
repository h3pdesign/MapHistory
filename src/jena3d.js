import {jena} from './jenaModels.js'
import {thuringianHouse} from './thuringianHouses.js'

// Jena from the years of Goethe and Schiller to today, in the valley of the Saale between the Landgrafen, the Jenzig and the Kernberge. See
// src/rome3d.js, src/paris3d.js and src/dresden3d.js for what each entry means. The outlines and years come from data/plans/jena.txt, houses and
// trees from data/plans/jena-town.txt.
const known={
  michael:['Stadtkirche St. Michael','https://www.stadtkirche-jena.de/'],
  gate:['Burgenwelt: Stadtmauer Jena','https://www.burgenwelt.org/deutschland/jena_sm/burgenwelt-jena_sm-deutschland.pdf'],
  high:['Stadtmuseum Jena: Bauen und Wohnen','https://www.stadtmuseum-jena.de/fm/2316/Stadtrundgang_Bauen_und_Wohnen_Jena_Zentrum-1.pdf'],
  tower:['Stadtmuseum Jena: Bauen und Wohnen','https://www.stadtmuseum-jena.de/fm/2316/Stadtrundgang_Bauen_und_Wohnen_Jena_Zentrum-1.pdf']
}
const pale=[.88,.85,.76],tile=[.6,.33,.25],slate=[.33,.37,.42]
export const jena3d={
  id:'jena',name:['Jena','Jena'],span:[1775,2026],usual:1799,shapes:jena,town:true,timed:true,fields:true,hedges:true,labels:'light',pack:[1530,2,8,8],
  ground:{file:'plans/jena.dem',west:11.545,south:50.905,east:11.630,north:50.955,nx:426,ny:397,far:{cells:48,reach:130}},
  river:139.6,water:'Saale',waterName:['Saale','Saale'],waterAt:[11.5934,50.9270],beyond:'plans/jena-river',heart:[11.5872,50.9286],country:'#9aa565',haze:'#d3dacd',fog:[6000,28000],
  bridges:'^(Camsdorf Bridge|Paradise Bridge)$',gates:/^-$/,groves:/^-$/,houses:()=>({kind:'northern'}),house:thuringianHouse,clear:[],
  hour:16,windows:.42,lamps:year=>year<1862?.4:year<1902?.75:1,
  known:[
    ['#2f7d6b','stands today, and on a plan of 1836 or 1914','steht heute und auf einem Plan von 1836 oder 1914'],
    ['#3f74b5','stands today, year estimated','steht heute, Baujahr geschätzt'],
    ['#d79a2b','gone, its ground on an old plan, its division into houses derived','verschwunden, Grund auf einem alten Plan, Teilung in Häuser abgeleitet']
  ],
  moved:['Jena Palace|1471','University Church|1594','Zeiss Building 15|1916','Zeiss Building 36|1935','Zeiss Building 59|1965','Weigel’s house|1667','University library|1858','Hanfried monument|1858','Napoleon’s Stone|1806','Landgrafen|1909','JenTower|1972','Zeiss main works|1880','Schott glass works|1884','Goethe Galerie|1996','Johannistor|1304','Löbdertor|1319','Saaltor|1354','Zwätzentor|1300','Pulverturm|1430','Anatomieturm|1430','Roter Turm|1430','Schlossturm|1430'],
  walls:{default:[7,null,'limestone',0]},roofed:['house'],
  common:Object.fromEntries([...'aknoxbstmfpj'].map(k=>[k,['none',0]])),
  paved:[
    [1775,2026,'#c9bfa8',[[11.58406,50.92930],[11.58440,50.92995],[11.58710,50.92994],[11.58850,50.92988],[11.59030,50.92980],[11.59038,50.92900],[11.59032,50.92800],[11.59010,50.92716],[11.58780,50.92709],[11.58680,50.92710],[11.58420,50.92788]]],
    [1896,2026,'#c4baa6',[[11.58020,50.92880],[11.58180,50.92945],[11.58360,50.92915],[11.58355,50.92790],[11.58280,50.92745],[11.58080,50.92760],[11.58040,50.92810]]]
  ],
  table:[11.5866,50.9285,430,155],
  // Every sight opens in the year it shows, one of the periods.
  dated:true,
  sights:[
    [['Whole town','Ganze Stadt'],11.5870,50.9290,2300,340,,.95],
    [['Old town from the hills','Altstadt von den Höhen'],11.5868,50.9287,560,20,1799,1.05],
    [['Market and Town Hall','Markt und Rathaus'],11.58755,50.92805,210,262,1799,1.15],
    [['Town church of St Michael','Stadtkirche St. Michael'],11.58780,50.92900,230,330,1799,1.12],
    [['Palace','Schloss'],11.58970,50.92945,250,150,1799,1.08],
    [['Johannistor and town wall','Johannistor und Stadtmauer'],11.58415,50.92960,150,110,1799,1.18],
    [['Old university','Alte Universität'],11.58455,50.92800,210,20,1799,1.08],
    [['Schiller’s Garden House','Schillers Gartenhaus'],11.58324,50.92551,110,80,1799,1.18],
    [['House of the Romantics','Romantikerhaus'],11.58966,50.92732,110,10,1799,1.15],
    [['Napoleon’s camp in 1806','Napoleons Lager 1806'],11.57150,50.94508,190,150,1806,1.22],
    [['Zeiss works','Zeiss-Werk'],11.58180,50.92820,480,30,1944,1.05],
    [['Volkshaus and Abbe Monument','Volkshaus und Abbe-Denkmal'],11.58020,50.92740,240,205,1914,1.1],
    [['University Main Building','Universitätshauptgebäude'],11.58970,50.92945,260,330,1914,1.08],
    [['Planetarium','Planetarium'],11.58690,50.93184,170,285,1944,1.12],
    [['After the war','Nach dem Krieg'],11.58680,50.92860,520,20,1950,1.02],
    [['JenTower','JenTower'],11.58500,50.92890,560,200,2026,1.1],
    [['Fuchsturm','Fuchsturm'],11.62140,50.92360,220,250,2026,1.18],
    [['Valley of the Saale','Saaletal'],11.59300,50.92500,3600,0,2026,1.1]
  ],
  periods:[[1775,['Goethe comes to the Saale','Goethe kommt an die Saale']],[1799,['Goethe, Schiller and the Romantics','Goethe, Schiller und die Romantiker']],[1806,['Battle of Jena','Schlacht bei Jena']],[1848,['Carl Zeiss’s workshop','Werkstatt von Carl Zeiß']],[1914,['Town of Zeiss and Schott','Stadt von Zeiss und Schott']],[1944,['Before the air raids','Vor den Luftangriffen']],[1950,['After the war','Nach dem Krieg']],[1975,['The tower of the GDR','Der Turm der DDR']],[2026,['Today','Heute']]],
  models:{
    'Market':['none',1],
    'St. Michael':['michael',75,known.michael,{turn:181,at:[11.58799,50.92906]}],
    'Town Hall':['townhall',36,null,{turn:101,at:[11.587332,50.927952]}],
    'Johannistor':['portal',31,known.gate,{turn:279,at:[11.58407,50.92939],stone:true}],'Löbdertor':['portal',26,null,{turn:189,at:[11.58535,50.92746]}],'Saaltor':['portal',25,null,{turn:95,at:[11.59036,50.92875]}],'Zwätzentor':['portal',24,null,{turn:5,at:[11.5892,50.92987]}],
    'Pulverturm':['rondel',14,null,{at:[11.58432,50.93006],r:4.6,open:1775}],'Anatomieturm':['rondel',13,null,{at:[11.58368,50.92792],r:4.7,theatre:true,ruin:true}],
    'Roter Turm':['rondel',22,null,{at:[11.59007,50.92716],r:6,red:true}],'Schlossturm':['rondel',15,null,{at:[11.59026,50.92978],r:5.2,open:1900}],
    'Jena Palace':['palace',27,null,{turn:185,at:[11.5897,50.92948]}],
    'Collegium Jenense':['collegium',23,null,{turn:194,at:[11.5844,50.92805]}],
    'University Church':['parish',34,null,{turn:104,at:[11.58492,50.92793],ridge:21,eave:.55,towers:[[-15,0,2.6,34,'cap']],tint:pale,roof:tile}],
    'University Main Building':['university',43,null,{turn:185,at:[11.58973,50.92946]}],
    'University and State Library':['library',24,null,{turn:185,at:[11.58779,50.93057]}],
    'University library':['home',18,null,{turn:185,at:[11.58772,50.93062],l:23,w:8.5,n:3,dorm:0,roof:slate}],
    'Weigel’s house':['home',27,null,{turn:182,at:[11.58712,50.92948],l:8,w:5.5,n:6,dorm:3,ink:pale,roof:tile}],
    'House of the Romantics':['home',15,null,{turn:180,at:[11.589669,50.927331],l:6.2,w:7.5,n:3,dorm:1,ink:[.93,.87,.68]}],
    'Griesbach’s garden house':['home',12,null,{turn:180,at:[11.586476,50.932308],l:7.5,w:6,n:2,dorm:3,ink:[.92,.86,.66],roof:slate}],
    'Frommann House':['home',14,null,{turn:185,at:[11.588508,50.930279],l:16,w:6.4,n:2,dorm:6,ink:pale}],
    'Schiller’s Garden House':['schiller',10,null,{turn:282,at:[11.583244,50.925512]}],
    'Observatory':['observatory',9.6,null,{turn:180,at:[11.58289,50.92526]}],
    'Friedenskirche':['parish',36,null,{turn:95,at:[11.582654,50.930706],round:true,ridge:18,eave:.52,towers:[[12,0,3.6,36,'cap']],tint:pale}],
    'St. Johannes Baptist':['parish',27,null,{turn:90,at:[11.582357,50.930172],ridge:19,eave:.5,cross:-6,arm:3,towers:[[-6,0,1.1,27,'spire']],tint:pale}],
    'Schiller Church (Wenigenjena)':['parish',22,null,{turn:80,at:[11.600424,50.932486],ridge:15,eave:.45,towers:[[-1,0,1.2,22,'cap']],tint:pale,roof:tile}],
    'Villa Medusa (Ernst Haeckel House)':['home',13,null,{turn:200,at:[11.581774,50.9246],l:7.4,w:6.4,n:2,dorm:0,ink:[.93,.8,.5],roof:slate}],
    'Phyletic Museum':['phyletic',20,null,{turn:119,at:[11.5837,50.9242]}],
    'Volkshaus':['volkshaus',33,null,{turn:33,at:[11.58014,50.92718]}],'Volksbad':['volksbad',28,null,{turn:160,at:[11.58645,50.9253]}],
    'Stoy School':['home',24,null,{turn:185,at:[11.58984,50.926167],l:29,w:11,n:4,dorm:7,ink:[.82,.72,.6],roof:slate}],
    'Theatre':['playhouse',13,null,{turn:11,at:[11.5836,50.9254]}],'House Auerbach':['cubes',9.4,null,{turn:180,at:[11.574209,50.933298]}],
    'Zeiss main works':['works',24,null,{turn:191,at:[11.5823,50.92795],shade:false}],
    'Zeiss Building 15':['first',42,known.high,{turn:191,at:[11.58277,50.92817]}],'Zeiss Building 36':['second',66,known.high,{turn:191,at:[11.58081,50.92808]}],'Zeiss Building 59':['third',67,known.high,{turn:101,at:[11.58334,50.92878]}],
    'Ernst Abbe Monument':['abbe',9.6,null,{turn:0,at:[11.580103,50.927932]}],'German Optical Museum':['optical',20,null,{turn:26,at:[11.5792,50.92778]}],
    'Zeiss Planetarium':['planetarium',16.4,null,{turn:93,at:[11.58678,50.93184]}],
    'Schott glass works':['glassworks',44,null,{turn:180,at:[11.5757,50.92135]}],
    'Zeiss South Works':['southworks',26,null,{turn:150,at:[11.565413,50.916011]}],'Test dome of Zeiss':['testdome',24,null,{turn:150,at:[11.568257,50.917387]}],
    'JenTower':['jentower',144.5,known.tower,{turn:185,at:[11.584636,50.928788]}],'Goethe Galerie':['arcade',23,null,{turn:188,at:[11.58229,50.92767],l:68,w:7}],
    'Higher Regional Court':['justice',23,null,{turn:203,at:[11.578992,50.930356]}],'Inselplatz campus':['campus',50,null,{turn:63,at:[11.592564,50.929976]}],
    'Saale station':['halt',16,null,{turn:211,at:[11.59261,50.936605],shade:false}],'West station':['halt',16,null,{turn:98,at:[11.5781,50.92321],l:18,w:7.5,ink:[.75,.6,.46],shade:false}],
    'Hanfried monument':['hanfried',8.4,null,{turn:280,at:[11.58805,50.9281]}],'Napoleon’s Stone':['boulder',1.7,null,{turn:180,at:[11.5715,50.94508]}],
    'Fuchsturm':['keep',30,null,{turn:120,at:[11.621519,50.923654]}],'Bismarck Tower':['bismarck',20,null,{turn:225,at:[11.55952,50.929345]}],'Landgrafen':['lookout',17,null,{turn:200,at:[11.5783,50.93708]}]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Houses that stand today</b> have the outline and the number of storeys of the land register of Thuringia. The year of most is not written there. A house counts as old where the plan of 1836 or that of 1914 already shows houses, otherwise its year follows from its quarter, its use and its form. Yards, windows, colours and the pitch of the roofs are made by rule.</p>
    <p><b>Lost houses</b> stand on ground that the plan of 1836 (surveyed from 1813 on) or the plan of 1914 shows as built. How that ground was divided into houses is derived, not measured. The air raids of 1945 and the clearing of 1968 for the round tower took most of them. For the years before 1813 the plan of 1836 is used too, so some houses may stand a few years too early.</p>
    <p><b>The great buildings</b> are drawn by hand after photographs, with their place and size from the land register and the picture from the air. Heights of the towers come from the town museum and other published figures, all others are estimated. The palace, pulled down until 1904, the gates and towers that are gone, the old university church and Weigel’s house are simplified after descriptions and old plans.</p>
    <p><b>Hills and river</b>: the bare ground was worked out from the light and shade, the height lines and the printed heights of the maps of the state survey, right to about a metre on average. The Saale runs in its bed of today. Woods on the slopes are set from 1885 on, the year is estimated; before that the slopes were vineyards and pasture.</p>`,
    `<h2>Was bekannt ist, was nachgebaut ist</h2>
    <p><b>Häuser, die heute stehen</b>, haben Grundriss und Geschosszahl aus dem Liegenschaftskataster Thüringens. Das Baujahr der meisten steht dort nicht. Als alt gilt ein Haus, wo schon der Plan von 1836 oder der von 1914 Häuser zeigt, sonst folgt das Jahr aus Viertel, Nutzung und Form. Höfe, Fenster, Farben und Dachneigungen entstehen nach Regeln.</p>
    <p><b>Verschwundene Häuser</b> stehen auf Grund, den der Plan von 1836 (vermessen ab 1813) oder der Plan von 1914 als bebaut zeigt. Wie sich dieser Grund auf Häuser verteilte, ist abgeleitet und nicht gemessen. Die meisten verschwanden durch die Luftangriffe von 1945 und den Abriss von 1968 für den runden Turm. Auch für die Jahre vor 1813 dient der Plan von 1836, einzelne Häuser stehen darum wohl einige Jahre zu früh.</p>
    <p><b>Die großen Bauten</b> sind von Hand nach Fotografien gezeichnet, Ort und Größe stammen aus Kataster und Luftbild. Die Höhen der Türme nennen das Stadtmuseum und andere Veröffentlichungen, alle anderen sind geschätzt. Das bis 1904 abgebrochene Schloss, die verschwundenen Tore und Türme, die alte Kollegienkirche und das Weigelsche Haus sind nach Beschreibungen und alten Plänen vereinfacht.</p>
    <p><b>Berge und Fluss</b>: Das nackte Gelände ist aus Schummerung, Höhenlinien und gedruckten Höhen der Landeskarten errechnet und stimmt im Mittel auf etwa einen Meter. Die Saale fließt in ihrem heutigen Bett. Wälder an den Hängen stehen ab 1885, das Jahr ist geschätzt; davor waren dort Weinberge und Weiden.</p>`],
  sources:[
    ['Land register, maps and aerial pictures, © GDI-Th, CC BY 4.0','https://www.geoportal-th.de/'],['Plan of Jena, 1836, Wikimedia Commons, public domain','https://commons.wikimedia.org/wiki/File:Plan-Jena-1836-CTH.jpg'],['Plan of Jena, 1914, Wikimedia Commons, public domain','https://commons.wikimedia.org/wiki/File:Jena_1914.jpg'],
    ['Stadtmuseum Jena: walk through the centre','https://www.stadtmuseum-jena.de/fm/2316/Stadtrundgang_Bauen_und_Wohnen_Jena_Zentrum-1.pdf'],['Burgenwelt: town wall and palace of Jena','https://www.burgenwelt.org/deutschland/jena_sm/burgenwelt-jena_sm-deutschland.pdf'],['Göttingen Academy: seats of courts and residences, Jena','https://adw-goe.de/fileadmin/forschungsprojekte/resikom/dokumente/pdfs/HBI/C_2_Jena.pdf'],
    ['Overture Maps, OpenStreetMap contributors, ODbL','https://overturemaps.org/'],['Copernicus GLO-30','https://doi.org/10.5270/ESA-c5d3d65']
  ]
}
