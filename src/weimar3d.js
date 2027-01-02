import {weimar} from './weimarModels.js'
import {thuringianHouse} from './thuringianHouses.js'

// Weimar from the year Goethe came, 1775, to today; it opens in 1804, when he and Schiller lived there. See src/lisbon3d.js and
// src/dresden3d.js for what each entry means. The outlines and years come from data/plans/weimar.txt, houses and trees from
// data/plans/weimar-town.txt. The Ilm falls by 20 metres on its way through the town, so it is painted on the ground and is no level river.
//   pack    first year of the counts in the file of the town, then steps, see scripts/cityhouses.py
const known={
  theatre:['Deutsches Nationaltheater Weimar','https://www.nationaltheater-weimar.de/'],
  heritage:['UNESCO World Heritage List','https://whc.unesco.org/en/list/846/'],
  bauhaus:['UNESCO World Heritage List','https://whc.unesco.org/en/list/729/']
}
const old=[.86,.8,.66],pale=[.9,.88,.8]
export const weimar3d={
  id:'weimar',name:['Weimar','Weimar'],span:[1775,2026],usual:1804,shapes:weimar,town:true,timed:true,fields:true,hedges:true,labels:'light',pack:[1530,2,8,8],
  ground:{file:'plans/weimar.dem',west:11.300,south:50.943,east:11.372,north:50.999,nx:421,ny:520,far:{cells:28,reach:105}},
  river:190,water:'-',heart:[11.3295,50.9800],country:'#a3aa6a',haze:'#d5dccf',fog:[5200,26000],
  bridges:/^-$/.source,gates:/^-$/,groves:/^-$/,houses:()=>({kind:'northern'}),house:thuringianHouse,clear:[],
  hour:15,windows:.4,lamps:year=>year<1860?.4:year<1900?.75:1,
  known:[
    ['#2f7d6b','stands today, year from the plans of 1840, 1894 and 1925','steht heute, Jahr nach den Plänen von 1840, 1894 und 1925'],
    ['#d79a2b','stands today, year estimated from its quarter and form','steht heute, Jahr nach Viertel und Form geschätzt'],
    ['#3f74b5','gone, block drawn on an old plan','verschwunden, Block auf einem alten Plan gezeichnet']
  ],
  paved:[
    [1775,2026,'#c9bfa8',[[11.32570,50.98060],[11.32590,50.98190],[11.32720,50.98210],[11.32980,50.98233],[11.33090,50.98250],[11.33240,50.98230],[11.33290,50.98130],[11.33250,50.97900],[11.33180,50.97810],[11.33030,50.97840],[11.32810,50.97880],[11.32640,50.97950]]],
    [1939,2026,'#cfc7b4',[[11.32626,50.98500],[11.32808,50.98500],[11.32808,50.98562],[11.32626,50.98562]]]
  ],
  walls:{default:[7,null,'stone',0]},roofed:[],moved:['|1435','|1453','Town ditch|1435','Kasseturm|1450','Library tower|1453','Erfurter Tor|1435','Frauentor|1372','Jakobstor|1333','Kegeltor|1435','Marienturm|1453','Goethe and Schiller Monument|1857','March Dead Monument|1922','Star Bridge|1654','Kegel Bridge|1435','Railway viaduct over the Ilm|1876','Borkenhäuschen|1778','Artificial ruin|1784','Snake stone|1787'],
  common:{a:['none',1],k:['none',0],n:['none',0],o:['none',0],x:['none',0],b:['none',0],s:['none',0],t:['none',0]},
  table:[11.3305,50.9790,340,160],
  sights:[
    [['Whole town','Ganze Stadt'],11.3300,50.9795,1350,20,,1.0],
    [['Market','Markt'],11.32975,50.97920,260,255,,1.12],
    [['Palace, tower and library','Schloss, Turm und Bibliothek'],11.33200,50.97970,430,10,1804,1.08],
    [['Goethe’s House','Goethes Wohnhaus'],11.32866,50.97775,190,155,1804,1.18],
    [['Schiller’s House','Schillers Wohnhaus'],11.32778,50.97885,115,20,1804,1.12],
    [['Theatre and the two poets','Theater und die zwei Dichter'],11.32520,50.97975,230,250,1908,1.18],
    [['Herder Church','Herderkirche'],11.32940,50.98110,280,330,,1.12],
    [['Park and Goethe’s Garden House','Park und Goethes Gartenhaus'],11.33560,50.97620,330,60,,1.15],
    [['Roman House','Römisches Haus'],11.33550,50.97130,230,40,1797,1.1],
    [['Historical Cemetery and Ducal Vault','Historischer Friedhof und Fürstengruft'],11.32566,50.97275,200,190,1862,1.12],
    [['Bauhaus','Bauhaus'],11.32880,50.97470,300,150,1919,1.05],
    [['Haus Am Horn','Haus Am Horn'],11.33942,50.97384,130,70,1923,1.1],
    [['Gauforum','Gauforum'],11.32760,50.98500,560,20,1943,1.0],
    [['Station and New Museum','Bahnhof und Neues Museum'],11.32640,50.98850,720,5,1890,1.08],
    [['Belvedere','Belvedere'],11.34900,50.94860,420,160,1776,1.12],
    [['Tiefurt','Tiefurt'],11.36350,50.99400,260,20,1781,1.05]
  ],
  periods:[[1775,['Goethe arrives','Goethe kommt an']],[1804,['Goethe and Schiller','Goethe und Schiller']],[1857,['Liszt’s Weimar','Weimar zur Zeit Liszts']],[1923,['Bauhaus and Republic','Bauhaus und Republik']],[1943,['Under National Socialism','Im Nationalsozialismus']],[2026,['Today','Heute']]],
  models:{
    'City Palace':['palace',26,known.heritage,{turn:194.2,at:[11.332368,50.980673]}],'Burnt ruin of the palace':['palace',14,null,{turn:194.2,at:[11.332368,50.980673]}],'Palace being rebuilt':['palace',18,null,{turn:194.2,at:[11.332368,50.980673]}],
    'Bastille and castle tower':['bastille',62,null,{turn:284,at:[11.331698,50.980119]}],
    'Duchess Anna Amalia Library':['library',22,known.heritage,{turn:261.5,at:[11.332178,50.978587]}],
    'Fürstenhaus':['princes',21,null,{turn:3.8,at:[11.331458,50.97838]}],
    'Red Palace':['redpalace',20,null,{turn:259,at:[11.331121,50.979026]}],'Yellow Palace':['yellow',18,null,{turn:246,at:[11.331238,50.979675]}],
    'Wittumspalais':['widow',15,known.heritage,{turn:153.3,at:[11.326608,50.979753]}],
    'Marstall':['stables',16,null,{turn:256,at:[11.331397,50.981754]}],'Riding house':['riding',14,null,{turn:259.5,at:[11.333284,50.979171]}],
    'Bertuch’s house':['bertuch',17,null,{turn:101.7,at:[11.325532,50.983502]}],
    'Goethe’s House':['goethe',14,known.heritage,{turn:337.5,at:[11.328655,50.977563]}],'Schiller’s House':['schiller',12.5,known.heritage,{turn:197.1,at:[11.327795,50.978962]}],
    'Goethe’s Garden House':['garden',11.6,known.heritage,{turn:246,at:[11.336746,50.976023]}],
    'Herder’s House':['home',15,known.heritage,{turn:168,at:[11.328867,50.981452],l:9.3,w:6.9,n:3,ink:[.87,.8,.62],roof:[.6,.33,.25],dorm:3}],
    'Wieland’s House':['home',12,null,{turn:71,at:[11.32544,50.98038],l:8,w:5.6,n:2,ink:pale,low:3,dorm:3}],
    'House of Frau von Stein':['home',12,null,{turn:349.8,at:[11.3318,50.977833],l:22.3,w:7,n:2,ink:old,dorm:6,porch:true}],
    'Kirms-Krackow House':['none',0],
    'Altenburg':['home',16,null,{turn:255,at:[11.335559,50.982647],l:11.9,w:7.2,n:3,ink:pale,dorm:3}],
    'Liszt House':['home',11,null,{turn:62,at:[11.329986,50.974877],l:5.9,w:5.8,n:2,ink:[.9,.83,.62],dorm:1}],
    'Church of St. Peter and Paul (Herder Church)':['church',60,known.heritage,{turn:172.2,at:[11.329264,50.981233]}],
    'St. James':['jacob',44,known.heritage,{turn:176.3,at:[11.327402,50.983419]}],
    'Herz-Jesu-Kirche':['heart',36,null,{turn:109.8,at:[11.320242,50.97885]}],
    'Court theatre':['theatre',19,known.theatre,{turn:65.9,at:[11.324723,50.979704]}],'German National Theatre':['theatre',27,known.theatre,{turn:65.9,at:[11.324723,50.979704]}],
    'Goethe and Schiller Monument':['poets',7.6,null,{turn:65.9,at:[11.325659,50.97984]}],
    'Herder Monument':['preacher',5,null,{turn:172,at:[11.32935,50.98095]}],'Monument to Grand Duke Charles Augustus':['duke',9,null,{turn:350,at:[11.33181,50.9787]}],
    'Old Town Hall':['townhall',26,null,{turn:84.9,at:[11.32913,50.979356]}],'Town Hall':['townhall',29,null,{turn:84.9,at:[11.32913,50.979356]}],
    'Stadthaus':['market',22,null,{turn:261,at:[11.330403,50.979512]}],'Cranach House':['none',0],
    'Hotel Elephant':['elephant',19,null,{turn:4,at:[11.330201,50.97895]}],
    'Wilhelm-Ernst-Gymnasium':['home',17,null,{turn:174,at:[11.329751,50.981455],l:10.6,w:9.4,n:3,ink:old,low:3.4,dorm:4}],
    'Bürgerschule':['none',0],'House of recreation':['none',0],
    'New Museum':['museum',24,null,{turn:180.1,at:[11.326348,50.98618]}],
    'Goethe and Schiller Archive':['archive',18,null,{turn:279.9,at:[11.333761,50.983078]}],
    'Thuringian State Archive':['home',18,null,{turn:167,at:[11.330442,50.976212],l:17,w:7.6,n:3,ink:[.8,.7,.52],dorm:4}],
    'Nietzsche Archive':['home',14,null,{turn:12,at:[11.318094,50.971648],l:8,w:7,n:2,ink:[.72,.42,.32],dorm:2,porch:true}],
    'Art School and Bauhaus':['bauhaus',17,known.bauhaus,{turn:331,at:[11.329109,50.974514]}],
    'School of Arts and Crafts':['crafts',15,known.bauhaus,{turn:331,at:[11.328342,50.974712]}],
    'Haus Am Horn':['horn',5,known.bauhaus,{turn:249,at:[11.339418,50.973835]}],'House Hohe Pappeln':['poplars',14,null,{turn:265,at:[11.341665,50.959357]}],
    'Bauhaus Museum':['cube',20,null,{turn:101.6,at:[11.324376,50.984772]}],
    'Weimarhalle':['hall',18,null,{turn:281,at:[11.325113,50.983689]}],
    'Gauforum':['forum',42,null,{turn:180.2,at:[11.3278,50.9852]}],'Hall of the Gauforum (Weimar Atrium)':['forumhall',21,null,{turn:180.2,at:[11.328937,50.985324]}],
    'Weimar station':['station',19,null,{turn:182.6,at:[11.326317,50.991222]}],
    'Roman House':['roman',9,known.heritage,{turn:258,at:[11.335499,50.971229]}],
    'Borkenhäuschen':['hut',4.6,null,{turn:110,at:[11.333387,50.975993]}],'Artificial ruin':['folly',7,null,{turn:110,at:[11.3333,50.97555]}],'Snake stone':['snake',1.9,null,{turn:110,at:[11.33376,50.97503]}],
    'Ducal Vault':['vault',15,known.heritage,{turn:18,at:[11.325666,50.972654]}],'Russian Orthodox Chapel':['chapel',22,null,{turn:18,at:[11.325615,50.972526]}],
    'March Dead Monument':['bolt',6,null,{turn:200,at:[11.3249,50.9707]}],'March Dead Monument, rebuilt':['bolt',6,null,{turn:200,at:[11.3249,50.9707]}],
    'Belvedere Palace':['belvedere',31,known.heritage,{turn:339,at:[11.349092,50.948278]}],'Orangery at Belvedere':['orangery',10,null,{turn:339,at:[11.346889,50.948673]}],
    'Tiefurt House':['tiefurt',13,known.heritage,{turn:197,at:[11.363611,50.9941]}],
    'Kasseturm':['drumtower',18,null,{r:7.5,at:[11.325992,50.981889]}],
    'Wall tower':['drumtower',11,null,{r:4}],
    'Erfurter Tor':['gatehouse',17,null,{turn:240,at:[11.3257,50.98075]}],'Frauentor':['gatehouse',17,null,{turn:180,at:[11.3292,50.97878]}],'Jakobstor':['gatehouse',17,null,{turn:350,at:[11.3297,50.98234]}],'Kegeltor':['gatehouse',17,null,{turn:60,at:[11.33295,50.9817]}],
    'Star Bridge':['arches',14,null,{turn:14,at:[11.3337,50.980345],l:33,n:3,w:3.9,deck:6,sharp:true}],'Kegel Bridge':['arches',12,null,{turn:164,at:[11.333412,50.981974],l:20,n:2,w:5.4,deck:4,flat:.5}],
    'Railway viaduct over the Ilm':['arches',24,null,{turn:87,at:[11.343572,50.987262],l:83,n:6,w:4.6,deck:18,pier:2.2,rail:true}]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>The houses</b> that stand today have the outline and the number of storeys of the land register. Plans of 1840, 1894 and 1925 tell which of them stood at the time; within the years between two plans, and before the first, the year is a guess. Houses that are gone today are read as blocks from these plans. The button “Which houses are known?” colours each house by this. Windows, colours and the forms of roofs follow what was usual for the time.</p>
    <p><b>The great buildings and the poets’ houses</b> are drawn by hand on their measured outlines after photographs, and simplified. Heights are mostly estimated. How the palace looked as a ruin, and the town gates that are gone, is free drawing after their time. Fronts stand as they are known best, also in earlier years: Schiller’s House, the Herder Church and the town hall changed more than the view shows.</p>
    <p><b>The Gauforum</b> was begun by the National Socialists in 1937 for marches and party offices; a whole quarter was pulled down for it. The view shows it because it still stands. The concentration camp Buchenwald on the Ettersberg, seven kilometres to the northwest, lies outside this view and has a plan of its own on the map.</p>
    <p><b>The air raids of 1945</b> are not shown: a house that was rebuilt keeps its place through the years.</p>
    <p><b>Fields, gardens, hedges, people and most trees are invented.</b> Woods and park have today’s edges. The ground is modelled from the heights and the shading of the state’s maps, the streets run as today in all years. Carts, carriages, market stalls and awnings are invented too; they only follow the customs of the time.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Die Häuser</b>, die heute stehen, haben Umriss und Zahl der Geschosse aus dem Liegenschaftskataster. Pläne von 1840, 1894 und 1925 zeigen, welche davon damals standen; zwischen zwei Plänen und vor dem ersten ist das Jahr geschätzt. Verschwundene Häuser sind als Blöcke aus diesen Plänen gelesen. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach. Fenster, Farben und Dachformen folgen dem, was zu ihrer Zeit üblich war.</p>
    <p><b>Die großen Bauten und die Häuser der Dichter</b> sind auf ihrem vermessenen Umriss nach Fotografien von Hand gezeichnet und vereinfacht. Die Höhen sind meist geschätzt. Die Brandruine des Schlosses und die verschwundenen Stadttore sind frei nach ihrer Zeit gezeichnet. Die Fassaden stehen so, wie sie am besten bekannt sind, auch in früheren Jahren: Schillers Wohnhaus, die Herderkirche und das Rathaus haben sich stärker verändert, als die Ansicht zeigt.</p>
    <p><b>Das Gauforum</b> begannen die Nationalsozialisten 1937 für Aufmärsche und Parteibüros; ein ganzes Viertel wurde dafür abgerissen. Die Ansicht zeigt es, weil es noch steht. Das Konzentrationslager Buchenwald auf dem Ettersberg, sieben Kilometer nordwestlich, liegt außerhalb dieser Ansicht und hat einen eigenen Plan auf der Karte.</p>
    <p><b>Die Luftangriffe von 1945</b> sind nicht dargestellt: Ein wiederaufgebautes Haus steht in allen Jahren an seinem Platz.</p>
    <p><b>Felder, Gärten, Hecken, Menschen und die meisten Bäume sind erfunden.</b> Wälder und Park haben die heutigen Ränder. Das Gelände ist aus den Höhen und der Schummerung der Landeskarten geformt, die Straßen verlaufen in allen Jahren wie heute. Auch Fuhrwerke, Kutschen, Marktstände und Markisen sind erfunden; sie folgen nur dem Brauch der Zeit.</p>`],
  sources:[['GDI-Th: ALKIS, DGM2, DTK (CC BY 4.0)','https://geoportal.thueringen.de/'],['Bechstein, Plan der Residenzstadt Weimar (1840)','https://commons.wikimedia.org/wiki/Category:Old_maps_of_Weimar'],['Overture Maps','https://docs.overturemaps.org/attribution/'],known.heritage,known.bauhaus,known.theatre]
}
