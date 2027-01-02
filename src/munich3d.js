import {munichShapes,LIMESTONE,YELLOW,CREAM,BRICK} from './munichModels.js'
import {saxonHouse} from './saxonHouses.js'

// Munich from the residence of the electors to the last year before the great raids. See src/rome3d.js, src/paris3d.js and
// src/dresden3d.js for what each entry means. The outlines and years come from data/plans/munich.txt, what that plan leaves out from
// data/plans/munich-town.txt, and the houses from the survey of Bavaria, read by scripts/munichhouses.py.
const known={
  survey:['Bayerische Vermessungsverwaltung: LoD2, DGM1, CC BY 4.0','https://geodaten.bayern.de/opengeodata/'],
  residence:['Residenz München','https://www.residenz-muenchen.de/'],
  hall:['muenchen.de','https://www.muenchen.de/']
}
// The houses of Dresden's file, but four in five of them under red tiles.
const munichHouse=(m,h,...rest)=>saxonHouse(m,h.tint*7%1<.8?{...h,tiled:true}:h,...rest)
const tile={roof:'tile'},copper={roof:'copper'}
const gothic=(turn,ridge,towers,more)=>({turn,ridge,towers,...more}),round=(turn,ridge,towers,more)=>({turn,ridge,towers,round:true,...tile,...more})
export const munich3d={
  id:'munich',name:['Munich','München'],hedges:true,span:[1700,1942],usual:1910,shapes:munichShapes,town:true,timed:true,fields:true,labels:'light',
  ground:{file:'plans/munich.dem',west:11.540,south:48.119,east:11.612,north:48.164,nx:420,ny:392,far:{cells:48,reach:90}},
  river:505,water:'',waterName:['Isar','Isar'],waterAt:[11.5905,48.1365],beyond:'plans/munich-river',heart:[11.5755,48.1385],country:'#9fa869',haze:'#d3dbdc',fog:[5000,26000],
  bridges:'brücke$|^Kabelsteg$',gates:/^-$/,groves:/friedhof/i,houses:()=>({kind:'northern'}),house:munichHouse,clear:[],
  // Buildings and labels of the city plan that data/plans/munich-town.txt sets with an outline, with their first year.
  moved:['New Town Hall|1908','Feldherrnhalle|1844','Siegestor|1852','Karlstor|1302','Isartor|1337','Sendlinger Tor|1308','Propylaea|1862','Mariensäule|1638','Maxburg|1596','Old Academy|1501','Old main synagogue|1887','Brown House|1930','Ehrentempel|1935','Munich Central Station|1849','Hofbräuhaus|1589','Künstlerhaus am Lenbachplatz|1900','Ramparts of Maximilian I|1645','Maximilian Bridge|1905','Wittelsbacherbrücke|1875','Ludwig bridge Munich|1935','Luitpoldbrücke Munich|1901','Max-Joseph Bridge|1902','Cornelius bridge|1903','Mariannenbrücke|1888','Kabelsteg|1898','Hackerbrücke|1894'],
  // Oil lamps, then gas from 1850, then electric light from 1893.
  hour:16.5,windows:.42,lamps:year=>year<1850?.45:year<1893?.8:1,
  known:[
    ['#2f7d6b','outline and height of today, as surveyed','Umriss und Höhe von heute, vermessen'],
    ['#3f74b5','outline of today, height estimated','Umriss von heute, Höhe geschätzt'],
    ['#d79a2b','an earlier house on the same plot, derived','älteres Haus auf demselben Grundstück, abgeleitet'],
    ['#b5543c','invented','erfunden']
  ],
  paved:[
    [1700,1942,'#c4b793',[[11.5660,48.1391],[11.5688,48.1405],[11.5714,48.1415],[11.5738,48.1424],[11.5776,48.1427],[11.5797,48.1421],[11.5814,48.1408],[11.5821,48.1385],[11.5819,48.1350],[11.5785,48.1343],[11.5745,48.1339],[11.5722,48.1326],[11.5700,48.1321]]],
    [1830,1942,'#c4b793',[[11.5560,48.1400],[11.5600,48.1450],[11.5650,48.1490],[11.5750,48.1510],[11.5810,48.1500],[11.5820,48.1440],[11.5780,48.1427],[11.5688,48.1408],[11.5655,48.1391],[11.5640,48.1290],[11.5570,48.1340]]],
    [1885,1942,'#bfb396',[[11.5450,48.1530],[11.5560,48.1620],[11.5700,48.1638],[11.5840,48.1620],[11.5845,48.1510],[11.5815,48.1440],[11.5700,48.1290],[11.5750,48.1200],[11.5600,48.1220],[11.5450,48.1380]]],
    [1840,1942,'#c4b793',[[11.5814,48.1408],[11.5850,48.1428],[11.5905,48.1420],[11.5890,48.1375],[11.5860,48.1338],[11.5800,48.1290],[11.5745,48.1262],[11.5640,48.1290],[11.5700,48.1321],[11.5785,48.1343],[11.5819,48.1350]]],
    [1885,1942,'#bfb396',[[11.5930,48.1350],[11.6000,48.1400],[11.6080,48.1350],[11.6000,48.1250],[11.5920,48.1200],[11.5870,48.1240],[11.5900,48.1300]]]
  ],
  walls:{default:[7.5,null,'brickwork',44]},
  roofed:['house','hall','bricks','technology'],
  common:{f:['earthwork',5],a:['none',0],k:['none',0],n:['none',0],x:['house',16],b:['house',17,null,tile],s:['house',18],t:['parish',24,null,{ridge:20,round:true,tint:'plaster',...tile}]},
  table:[11.5760,48.1390,480,335],
  sights:[
    [['Whole city','Ganze Stadt'],11.5765,48.1405,2600,200,,.9],
    [['Marienplatz','Marienplatz'],11.5757,48.1373,330,335,,1.12],
    [['Frauenkirche','Frauenkirche'],11.5733,48.1385,360,235,,1.18],
    [['Residence and court garden','Residenz und Hofgarten'],11.5792,48.1418,560,150,,1.08],
    [['Odeonsplatz','Odeonsplatz'],11.5772,48.1422,330,200,,1.16],
    [['National Theatre','Nationaltheater'],11.5785,48.1397,300,75,1818,1.12],
    [['Königsplatz','Königsplatz'],11.5650,48.1459,430,310,1830,1.1],
    [['Ludwigstraße and Siegestor','Ludwigstraße und Siegestor'],11.5808,48.1492,760,205,1844,1.12],
    [['Maximilianstraße','Maximilianstraße'],11.5890,48.1375,760,107,1864,1.15],
    [['Three old gates: Isartor','Isartor'],11.5815,48.1352,240,320,,1.14],
    [['Sendlinger Tor','Sendlinger Tor'],11.5678,48.1341,240,45,,1.12],
    [['Stachus and Palace of Justice','Stachus und Justizpalast'],11.5655,48.1396,420,330,,1.08],
    [['Central Station','Hauptbahnhof'],11.5600,48.1402,520,300,1849,1.02],
    [['English Garden','Englischer Garten'],11.5905,48.1505,620,330,1790,1.02],
    [['Theresienwiese and Bavaria','Theresienwiese und Bavaria'],11.5464,48.1308,330,265,1850,1.16],
    [['Isar and its museum','Isar und Deutsches Museum'],11.5845,48.1308,620,330,,1.05],
    [['Au and Haidhausen','Au und Haidhausen'],11.5890,48.1285,760,60,,1.02]
  ],
  periods:[[1705,['Walled city of the electors','Ummauerte Stadt der Kurfürsten']],[1780,['The walls are about to fall','Kurz vor dem Fall der Mauern']],[1835,['Building site of Ludwig I','Baustelle Ludwigs I.']],[1870,['Before the Empire','Vor der Reichsgründung']],[1910,['Prince Regent’s time','Prinzregentenzeit']],[1938,['Before the destruction','Vor der Zerstörung']]],
  models:{
    // Squares: the holes in their outlines are monuments and fountains, not courts.
    ...Object.fromEntries(['Marienplatz','Viktualienmarkt','Stachus','Odeonsplatz','Max-Joseph-Platz'].map(n=>[n,['none',1]])),
    'Frauenkirche':['cathedral',98.6,known.survey,{turn:88.8,at:[11.573602,48.138602]}],
    'Munich Residence':['residence',47,known.residence,{turn:16.1,at:[11.579153,48.141074]}],
    'New Town Hall, first part':['newhall',41,null,{turn:18.2,at:[11.575947,48.137766],part:true}],'New Town Hall':['newhall',85,known.hall,{turn:18.2,at:[11.575947,48.137766]}],
    'Old Town Hall':['oldhall',55,known.survey,{turn:42.9,at:[11.577055,48.136814]}],
    'St. Peter\'s Church':['peter',91,known.hall,{turn:103.3,at:[11.576031,48.136472]}],
    'Theatine Church':['theatine',71,known.survey,{turn:104.7,at:[11.576567,48.142093]}],
    'St. Michael\'s Church':['michael',50,known.survey,{turn:18.8,at:[11.570437,48.138963]}],
    'Heilig-Geist-Kirche':['ghost',68,known.survey,{turn:121.3,at:[11.577403,48.136177]}],
    'Old Academy':['house',19,known.survey,tile],'Maxburg':['hall',30,null,{turn:104,ridge:16,tint:CREAM,...tile,towers:[[-34,-34,4.4,42,'crown']]}],
    'Asam Church':['asam',32,known.survey,{turn:136.4,flip:true,at:[11.569521,48.13521]}],
    'Feldherrnhalle':['loggia',23,known.survey,{turn:18,at:[11.5773,48.1417]}],
    'Siegestor':['victory',27,known.survey,{turn:18,at:[11.582158,48.152343]}],
    'National Theatre Munich':['nationaltheatre',41,known.survey,{turn:105.7,at:[11.579494,48.139571]}],
    'Glyptothek':['glyptothek',18,known.survey,{turn:23,at:[11.565831,48.146568]}],
    'Staatliche Antikensammlungen':['antiken',21,known.survey,{turn:22.9,at:[11.564922,48.145176]}],
    'Propylaea':['propylaea',27,known.survey,{turn:21.6,at:[11.564261,48.146068]}],
    'Obelisk':['obelisk',29,null,{turn:22,shade:false}],'Monument to King Max Joseph':['king',11,null,{turn:285,shade:false,at:[11.578,48.13978]}],'Mariensäule':['mary',14,null,{turn:18,shade:false}],
    'Isartor':['isartor',33,known.survey,{turn:55.5,at:[11.581762,48.135141]}],'Sendlinger Tor':['sendling',19,known.survey,{turn:62.8,at:[11.567694,48.134038]}],
    'Karlstor':['karlstor',19,known.survey,{turn:20,at:[11.566771,48.139006]}],'Schwabinger Tor':['schwabing',34,null,{turn:108,at:[11.57745,48.1419]}],
    'Palace of Justice':['justice',67,known.survey,{turn:25.5,at:[11.564606,48.1405]}],
    'Maximilianeum':['maximilianeum',39,known.survey,{turn:106.4,at:[11.594556,48.136318]}],
    'Government of Upper Bavaria':['arches',22,known.survey,{turn:107,l:37,w:8.5}],'Old National Museum':['arches',20,known.survey,{turn:107,l:37,w:8.5,tint:[.76,.62,.46]}],
    'Ludwigskirche':['ludwig',68,known.survey,{turn:107.9,at:[11.581234,48.148811]}],'Bavarian State Library':['library',30,known.survey,{turn:17.5,at:[11.581026,48.147308]}],
    'St. Lukas':['lukas',63.5,known.survey,{turn:122.4,at:[11.587357,48.135211]}],'St. Paul\'s Church':['paul',97,known.survey,{turn:90.5,at:[11.552244,48.136417]}],
    'New St. John\'s Church':['parish',90.5,known.survey,gothic(116.2,32,[[-29,0,5,90.5,'spire'],[20,-12,2.4,46,'spire'],[20,12,2.4,46,'spire']],{tint:'brickwork',cross:14,half:.36,roof:'slate'})],
    'Mariahilfkirche':['parish',93,known.survey,gothic(120.2,34,[[-30,0,4.8,93,'stone']],{tint:BRICK,...tile,eave:.72})],
    'Parish Church of St. Anna':['parish',51,known.survey,round(79.3,28,[[-30,0,6,51,'spire'],[26,-8,2.2,34,'spire'],[26,8,2.2,34,'spire']],{tint:LIMESTONE,cross:8,half:.34})],
    'St. Benno\'s Church':['parish',57,known.survey,round(219.9,28,[[24,-10,4,57,'spire'],[24,10,4,57,'spire'],[-10,0,5,44,'spire']],{tint:'limestone',cross:-10,half:.34})],
    'St. Maximilian':['parish',58,known.survey,round(50.2,30,[[-26,-13,5,52,'spire'],[-26,13,5,52,'spire']],{tint:'limestone'})],
    'St. Ursula':['parish',64,known.survey,round(13.6,28,[[-14,-20,4,64,'cap']],{tint:'brickwork',cross:12,half:.34,...copper})],
    'St. Joseph':['parish',63,known.survey,round(101.7,28,[[-22,-14,4.6,63,'cap']],{tint:'plaster'})],
    'St. Markus':['parish',53,known.survey,gothic(23,26,[[-16,0,3.6,53,'spire']],{tint:'plaster',...tile})],
    'St. Boniface’s Abbey':['parish',26,known.survey,round(113.2,24,[],{tint:BRICK,half:.24})],
    'Church of Saint Salvator':['parish',66,known.survey,gothic(111.6,26,[[-14,-5,2.7,66,'spire']],{tint:'brickwork',...tile,eave:.6})],
    'Kreuzkirche':['parish',65.8,known.survey,gothic(16.7,24,[[-12,0,3,65.8,'spire']],{tint:'plaster',...tile})],
    'St. Jakob\'s Church':['parish',34,known.survey,gothic(101.8,24,[[18,-6,1.6,34,'spire']],{tint:'plaster',...tile})],
    'Trinity Church':['rotunda',30,known.survey,{turn:18,r:9.4,arms:1}],'Bürgersaalkirche':['parish',23,known.survey,round(20,22.6,[],{tint:[.80,.62,.54]})],
    'Augustinerkirche':['parish',34,known.survey,gothic(112.3,34,[],{tint:'plaster',...tile,eave:.6})],'Karmelitenkirche':['parish',30,known.survey,round(109.5,28,[],{tint:'plaster',cross:6,half:.34})],
    'St. Anna Damenstiftskirche':['parish',25,known.survey,round(110,24,[],{tint:'plaster'})],'Herzogspitalkirche':['parish',32,known.survey,round(110,18,[[8,3,2,32,'bulb']],{tint:'plaster'})],
    'Abbey Church of St. Anna':['parish',22,known.survey,round(80,20,[],{tint:'plaster'})],'St. Georg (Bogenhausen)':['parish',30,known.survey,round(100,13,[[-9,0,2,30,'bulb']],{tint:'plaster'})],
    'Old St Matthew’s Church':['parish',45,null,round(10,18,[[18,0,3.4,45,'cap']],{tint:YELLOW})],'Old main synagogue':['shul',46,null,{turn:110}],
    'Alte Pinakothek':['pinakothek',28,known.survey,{turn:112.5,at:[11.569965,48.148287]}],'Old Neue Pinakothek':['newpinakothek',27,null,{turn:112.5}],
    'Bavarian National Museum':['hall',56,known.survey,{turn:107,at:[11.590671,48.143283],ridge:20,tint:CREAM,...tile,towers:[[32,18,5,56,'crown']]}],
    'Army Museum':['army',62,null,{turn:18.1}],'Glaspalast':['glasspalace',25,null,{turn:107}],'Munich Central Station':['station',24,null,{turn:100.5}],
    'Deutsches Museum':['technology',69.8,known.survey,{turn:55,at:[11.583209,48.129786]}],'Haus der Kunst':['art',19,known.survey,{turn:16.4,at:[11.585964,48.144119]}],'Ehrentempel':['halls',11,null,{turn:113}],
    'Ruhmeshalle':['fame',33,known.survey,{turn:10.2,at:[11.545787,48.130704]}],'Angel of Peace':['angel',38,known.survey,{turn:106,at:[11.596993,48.141344]}],
    'Chinese Tower':['pagoda',25,known.survey,{turn:0,shade:false,at:[11.592099,48.152561]}],'Monopteros':['temple',16,null,{turn:0,shade:false}],'Temple of Diana':['temple',15,null,{turn:17,shade:false,r:7,walls:8}],
    'Hofgarten arcades':['arcade',6,null,{turn:107.6,long:216}],'Müllersches Volksbad':['bath',46,known.survey,{turn:23.7,at:[11.588355,48.132241]}],
    'University':['house',21,known.survey,{tint:LIMESTONE,...copper}],'Technical University of Munich':['house',21,known.survey,{tint:YELLOW}],'Odeon':['house',19,known.survey,{tint:YELLOW,...copper}],'Palais Leuchtenberg':['house',19,known.survey,{tint:YELLOW,...copper}],'Bazar':['house',13,null,{tint:YELLOW,...tile}],
    'Palais Moy':['house',18,known.survey,{tint:YELLOW,...tile}],'Hotel Vier Jahreszeiten':['house',23,known.survey],'Maximilianstraße 2, Loggia':['house',17,null,{tint:[.80,.55,.38],...tile}],'Prinz-Carl-Palais':['house',14,null,{tint:YELLOW,...copper}],
    'Court riding school (Marstall)':['house',15,null,{tint:YELLOW,...copper}],'Alter Hof':['house',15,known.survey,tile],'Hofbräuhaus':['house',14,known.survey,tile],'Armoury (City Museum)':['house',14,known.survey,{tint:'brickwork',...tile}],
    'Wittelsbach Palace':['bricks',20,null],'Türken Barracks':['house',14,null,tile],'Palais Barlow (Brown House)':['house',15,null,copper],'Villa Stuck':['house',12,known.survey],'Künstlerhaus':['house',14,known.survey,tile],'Lenbachhaus':['house',11,known.survey,{tint:YELLOW,...tile}],
    'Staatstheater am Gärtnerplatz':['house',22,known.survey],'Prinzregententheater':['house',18,known.survey,{tint:YELLOW,...copper}],'Circus Krone':['domed',16],'Führerbau':['block',20,known.survey],'Münchner Haus der Kulturinstitute':['block',20,known.survey],
    'Old Technical Town Hall':['high',46,known.survey],'Bernheimer-Haus':['house',23,known.survey,tile],'Hotel Königshof':['house',20],'Ruffinihaus':['house',18,known.survey,tile]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Houses:</b> no freely usable plan shows every house of old Munich. After 1945 the city was largely rebuilt on its old plots, streets and building lines, so the houses of today stand here for those of about 1910, with the outline, eaves and roof that the survey of Bavaria measured. A single house can therefore be a copy, a simplified rebuilding or a new house. Large flat-roofed buildings were left out, and the gaps along their streets are filled with invented houses. The button “Which houses are known?” colours each house by this.</p>
    <p><b>In which year a house came</b> is a guess from when the city reached its quarter. Before about 1862 the same plots carry lower houses, derived. Streets have today’s course in all years.</p>
    <p><b>The great buildings</b> were drawn by hand after today’s survey and photographs, but simplified: windows, columns and figures follow the kind of the building, not always the exact number. Buildings that are gone, among them the Glaspalast, the army museum, the first Neue Pinakothek, the synagogue of 1887 and the old station, stand near their place; their size and height are estimates. So is the Residence before 1826.</p>
    <p><b>City walls:</b> their line is known, height and number of towers are estimated. The moat is left out. The ramparts of 1645 are drawn as a plain bank.</p>
    <p><b>Trees, fields, people and colours are invented.</b> Carts, carriages, market stalls and awnings, gardens and hedges are invented too; they only follow the customs of the time.</p>
    <p><b>Ground:</b> today’s surface without buildings. The Isar falls by 14 metres within the view; the ground is tilted by that slope, so that its water can lie level. The river has today’s banks in all years, although it ran wild in many arms until the 19th century.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Häuser:</b> Kein frei nutzbarer Plan zeigt jedes Haus des alten München. Nach 1945 wurde die Stadt weitgehend auf alten Grundstücken, Straßen und Baulinien wieder aufgebaut. Darum stehen hier die Häuser von heute für die um 1910, mit Umriss, Traufe und Dach aus der bayerischen Vermessung. Ein einzelnes Haus kann also Kopie, vereinfachter Wiederaufbau oder Neubau sein. Große Bauten mit Flachdach sind weggelassen; die Lücken an ihren Straßen füllen erfundene Häuser. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach.</p>
    <p><b>In welchem Jahr ein Haus entstand,</b> ist daraus geschätzt, wann die Stadt sein Viertel erreichte. Vor etwa 1862 tragen dieselben Grundstücke niedrigere, abgeleitete Häuser. Die Straßen verlaufen in allen Jahren wie heute.</p>
    <p><b>Die großen Bauten</b> sind nach heutiger Vermessung und Fotografien von Hand gezeichnet, aber vereinfacht: Fenster, Säulen und Figuren folgen der Art des Gebäudes, nicht immer der genauen Zahl. Verschwundene Bauten, darunter Glaspalast, Armeemuseum, erste Neue Pinakothek, die Synagoge von 1887 und der alte Bahnhof, stehen nahe ihrem Ort; Größe und Höhe sind geschätzt. Das gilt auch für die Residenz vor 1826.</p>
    <p><b>Stadtmauer:</b> Ihr Verlauf ist bekannt, Höhe und Zahl der Türme sind geschätzt. Der Graben fehlt. Die Wälle von 1645 sind als einfacher Damm gezeichnet.</p>
    <p><b>Bäume, Felder, Menschen und Farben sind erfunden.</b> Auch Fuhrwerke, Kutschen, Marktstände und Markisen, Gärten und Hecken sind erfunden; sie folgen nur dem Brauch der Zeit.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne Gebäude. Die Isar fällt im Ausschnitt um 14 Meter; das Gelände ist um dieses Gefälle gekippt, damit ihr Wasser eben liegen kann. Der Fluss hat in allen Jahren die heutigen Ufer, obwohl er bis ins 19. Jahrhundert in vielen Armen wild floss.</p>`],
  sources:[known.survey,['Overture Maps','https://docs.overturemaps.org/attribution/'],['Copernicus DEM GLO-30','https://dataspace.copernicus.eu/'],known.residence,known.hall]
}
