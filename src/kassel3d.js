import {kassel,wires} from './kasselModels.js'
import {kasselHouse} from './kasselHouses.js'
import {readPark} from './kasselPark.js'

// Kassel from the landgraves of the Enlightenment to the last year before the night of 22 October 1943, with the avenue to Wilhelmshöhe, the
// palace, its park and the Hercules above. See src/rome3d.js, src/paris3d.js and src/dresden3d.js for what each entry means. The outlines and
// years come from data/plans/kassel.txt, houses and trees from data/plans/kassel-town.txt.
//   load    what the models need besides the plan, read before the city is drawn
const known={
  city:['Stadt Kassel','https://www.kassel.de/buerger/kunst_und_kultur/geschichte/index.php'],
  castles:['www.alleburgen.de','https://www.alleburgen.de/'],
  luther:['www.nordhessen.online','https://www.nordhessen.online/'],
  water:['UNESCO World Heritage List','https://whc.unesco.org/en/list/1413/']
}
const gothic=(turn,ridge,towers,more)=>({turn,ridge,towers,...more}),round=(turn,ridge,towers,more)=>({turn,ridge,towers,round:true,...more})
const spot=[9.405,51.315]
export const kassel3d={
  id:'kassel',name:['Kassel','Kassel'],boats:[4,17,50],span:[1770,1943],usual:1930,shapes:kassel,load:readPark,town:true,timed:true,fields:true,hedges:true,labels:'light',
  ground:{file:'plans/kassel.dem',west:9.385,south:51.290,east:9.527,north:51.335,nx:618,ny:314,far:{cells:48,reach:130}},
  river:136.3,water:'Fulda',waterName:['Fulda','Fulda'],waterAt:[9.5030,51.3075],beyond:'plans/kassel-river',heart:[9.4985,51.3150],country:'#9ba366',haze:'#d2d9cc',fog:[6500,30000],
  crossings:{Drahtbrücke:wires},
  bridges:'^(Fulda Bridge|Drahtbrücke)$',gates:/^-$/,groves:/^-$/,houses:()=>({kind:'northern'}),house:kasselHouse,clear:[],
  hour:15.5,windows:.42,lamps:year=>year<1850?.45:year<1890?.8:1,
  known:[
    ['#2f7d6b','measured today, and on the plan of 1925','heute vermessen und auf dem Plan von 1925'],
    ['#3f74b5','drawn one by one on the plan of 1925, height estimated','einzeln auf dem Plan von 1925 gezeichnet, Höhe geschätzt'],
    ['#d79a2b','block and street from the plan of 1925, its division into houses derived','Block und Straße vom Plan von 1925, Teilung in Häuser abgeleitet']
  ],
  paved:[
    [1770,1943,'#c4b894',[[9.4949,51.3139],[9.4964,51.3149],[9.4992,51.3126],[9.4979,51.3118]],true]
  ],
  walls:{default:[7,null,'sandstone',0]},roofed:['house'],
  common:{a:['none',0],k:['none',0],n:['none',0],o:['none',0],x:['house',14],b:['house',15],s:['house',17],t:['parish',24,null,{ridge:16}]},
  table:[9.5008,51.3145,480,125],
  sights:[
    [['Whole city','Ganze Stadt'],9.4985,51.3140,3000,300,,.9],
    [['Old Town over the Fulda','Altstadt über der Fulda'],9.5030,51.3155,720,305,,1.25],
    [['Friedrichsplatz','Friedrichsplatz'],9.4972,51.3134,420,30,,1.08],
    [['White and Red Palace','Weißes und Rotes Palais'],9.4967,51.3142,230,20,1826,1.2],
    [['Königsplatz','Königsplatz'],9.4979,51.3157,330,10,,.95],
    [['St Martin’s and the Freiheit','Martinskirche und Freiheit'],9.5010,51.3172,420,60,,1.1],
    [['Unterneustadt','Unterneustadt'],9.5085,51.3138,520,60,,1.05],
    [['Oberneustadt and gallery','Oberneustadt und Galerie'],9.4930,51.3110,520,330,,1.05],
    [['Town Hall','Rathaus'],9.4927,51.3122,330,150,1909,1.15],
    [['Central Station','Hauptbahnhof'],9.4893,51.3180,520,300,1856,1.0],
    [['Orangerie and Karlsaue','Orangerie und Karlsaue'],9.5005,51.3095,520,340,,1.1],
    [['Vorderer Westen','Vorderer Westen'],9.4735,51.3150,900,300,1890,.95],
    [['Wilhelmshöher Allee','Wilhelmshöher Allee'],9.4560,51.3135,2100,278,,1.2],
    [['Wilhelmshöhe Palace','Schloss Wilhelmshöhe'],9.4160,51.3150,420,275,1798,1.15],
    [['Löwenburg','Löwenburg'],9.4083,51.3113,260,240,1801,1.05],
    [['Cascades and Hercules','Kaskaden und Herkules'],9.3965,51.3160,620,275,,1.15],
    [['From the Hercules over the city','Vom Herkules über die Stadt'],9.4180,51.3152,2700,93,,1.18]
  ],
  periods:[[1775,['City of the landgraves','Stadt der Landgrafen']],[1808,['Capital of King Jérôme','Hauptstadt König Jérômes']],[1840,['Seat of the electors','Residenz der Kurfürsten']],[1890,['Growing city','Wachsende Stadt']],[1930,['Before the destruction','Vor der Zerstörung']]],
  models:{
    'Fridericianum':['fridericianum',21,null,{turn:221.7,at:[9.497566,51.313748]}],
    'White Palace':['white',21,known.castles,{turn:226.9,at:[9.49644,51.31454]}],
    'Red Palace':['red',22,known.castles,{turn:226.9,at:[9.49684,51.31427]}],
    'St Elizabeth’s Church':['elisabeth',30,null,{turn:233,at:[9.498623,51.313087]}],
    'Government and law courts':['government',30,null,{turn:60.9,at:[9.503002,51.314015]}],
    'Landgraves’ castle':['castle',36,known.city,{turn:60.9,at:[9.5030,51.3140]}],
    'Chattenburg, never finished':['ruin',8,known.city,{turn:60.9,at:[9.5030,51.3140]}],
    'Statue of Landgrave Frederick II':['figure',10,null,{turn:317,at:[9.49665,51.31318]}],
    'Friedrichstor (Auetor)':['auegate',14,null,{turn:317,at:[9.49835,51.31205]}],
    'Royal Theatre':['theatre',30,known.city,{turn:317.5,at:[9.498727,51.311886]}],
    'Court Theatre':['courttheatre',20,known.city,{turn:322,at:[9.4952,51.31438]}],
    'Church of the Huguenots':['octagon',35,null,{turn:137,at:[9.494767,51.311747]}],
    'Town Hall':['townhall',62,null,{turn:316.9,at:[9.492742,51.312167]}],
    'Hessian State Museum':['museum',45,null,{turn:8.6,at:[9.489886,51.310772]}],
    'Picture gallery (Neue Galerie)':['gallery',19,null,{turn:136.8,at:[9.493081,51.309537]}],
    'Stadthalle':['concert',24,null,{turn:180,at:[9.460795,51.316725]}],
    'Orangerie':['orangery',26,known.castles,{turn:209.2,at:[9.500794,51.310271]}],
    'Marble Bath':['cube',14,null,{turn:209.2,at:[9.499539,51.310435]}],
    'Kitchen Pavilion':['cube',14,null,{turn:210,at:[9.501675,51.309661]}],
    'Church of the Unterneustadt':['temple',30,null,{turn:241.9,at:[9.50933,51.31343]}],
    'Synagogue':['synagogue',24,null,{turn:291.4,at:[9.50198,51.31976]}],
    'Kassel Central Station':['station',22,null,{shade:false,turn:106.3,at:[9.489276,51.318305]}],
    'Ottoneum, first theatre building':['gabled',27,known.city,{shade:false,turn:164.6,at:[9.498939,51.313289],l:16,w:11}],
    'Marstall':['gabled',22,null,{turn:197.9,at:[9.503086,51.315297],l:24,w:14,court:true}],
    'Arsenal':['gabled',25,null,{turn:150,at:[9.50561,51.31786],l:38,w:9}],
    'Zwehrenturm':['tower',42,null,{turn:221.7,at:[9.498262,51.31372]}],
    'Druselturm':['tower',44,null,{round:true,at:[9.499446,51.316429]}],
    'Bellevue Palace':['bellevue',20,known.castles,{turn:136,at:[9.493906,51.309908]}],
    'Ständehaus Kassel':['estates',22,null,{turn:226,at:[9.490784,51.315743]}],
    'Henschel works':['works',34,null,{turn:180.9,at:[9.5048,51.321815]}],
    'St. Martin’s Church':['parish',71,null,gothic(91,32,[[-31,8,4.6,71,'stone',1892],[-31,-8,4.6,71,'stone',1892],[-31,-8,4.4,48,'cap']])],
    'Luther Church':['parish',76,known.luther,gothic(86,30,[[-30,0,4.4,76,'spire']],{cross:10})],
    'Garrison Church':['parish',24,null,round(108.8,19,[])],'Lutheran Church':['parish',24,null,round(60,19,[[-14,0,2,24,'cap']])],
    'Brüderkirche':['parish',30,null,gothic(64.6,26,[[4,0,1.2,30,'spire']])],
    'Rosary Church':['parish',44,null,gothic(90,24,[[-16,0,3.6,44,'spire']])],'Friedenskirche':['parish',58,null,gothic(90,24,[[-16,0,4,58,'spire']])],
    'Kreuzkirche':['parish',44,null,gothic(90,22,[[-14,0,3.6,44,'cap']])],'Christuskirche':['parish',44,null,gothic(90,22,[[-13,0,3.4,44,'spire']])],'Church of Kirchditmold':['parish',38,null,round(90,16,[[-12,0,2.8,38,'cap']])],
    'Main post office':['house',22,null,{tint:'sandstone'}],'Oberpostdirektion':['house',19],'Railway directorate':['house',21,null,{tint:'sandstone'}],'Trade hall':['house',17],'Art house (Kunsthaus)':['house',14],
    'Wilhelm Gymnasium':['house',19],'Murhard Library':['house',19,null,{tint:'sandstone'}],'Renthof':['house',15],'Orphanage':['house',14],'Prison Elwe':['house',17],'Schloss Schönfeld':['house',12],
    'Wilhelmshöhe Palace':['bergpark',null,null,{keep:true,shade:false,castle:'wilhelmshoehe',at:[9.41606,51.31497]}],
    'Hercules':['bergpark',null,known.water,{keep:true,shade:false,castle:'herkules',at:[9.395564,51.315984]}],
    'Löwenburg':['bergpark',null,null,{keep:true,shade:false,castle:'bergpark',at:spot}]
  },
about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Streets, blocks and single houses</b> follow the city plan of 1925. Houses that still stand have the outline, eaves and roof measured today. Most of the inner city burnt in the night of 22 October 1943: there the edges of the blocks are known, but how they were divided into houses, and how high these were, is derived. The button “Which houses are known?” colours each house by this. That houses of the Old Town were timber-framed is known, the pattern of the beams on a single one is not.</p>
    <p><b>The great buildings</b> are drawn by hand after old views and photographs, with their length and place from the plan of 1925. They are simplified, and backs, courts and most heights are estimated. The landgraves’ castle, the court theatre and the gate on Friedrichsplatz stand at their place, but their form is free drawing after its time.</p>
    <p><b>Wilhelmshöhe Palace, the park and the Hercules</b> are the models of the castle museum, made from today’s survey.</p>
    <p><b>Before 1925</b> the plan only says when the city reached a place; in which year a house came is a guess. The course of the streets is that of 1925 in all years.</p>
    <p><b>Fields, gardens, hedges, people and most trees in the town are invented.</b> The woods of the park are those of today. The ground is today’s surface without buildings, the river has today’s banks. Carts, carriages, market stalls and awnings, and the boats on the river, are invented too; they only follow the customs of the time.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Straßen, Blöcke und einzelne Häuser</b> folgen dem Stadtplan von 1925. Häuser, die noch stehen, haben Umriss, Traufe und Dach der heutigen Vermessung. Der größte Teil der Innenstadt verbrannte in der Nacht des 22. Oktober 1943: Dort sind die Ränder der Blöcke bekannt; ihre Teilung in Häuser und deren Höhe sind abgeleitet. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach. Dass die Häuser der Altstadt aus Fachwerk waren, ist bekannt, das Muster der Balken am einzelnen Haus nicht.</p>
    <p><b>Die großen Bauten</b> sind nach alten Ansichten und Fotografien von Hand gezeichnet, Länge und Ort stammen vom Plan von 1925. Sie sind vereinfacht; Rückseiten, Höfe und die meisten Höhen sind geschätzt. Landgrafenschloss, Hoftheater und das Tor am Friedrichsplatz stehen an ihrem Ort, ihre Form ist aber frei nach ihrer Zeit gezeichnet.</p>
    <p><b>Schloss Wilhelmshöhe, der Bergpark und der Herkules</b> sind die Modelle des Burgenmuseums nach der heutigen Vermessung.</p>
    <p><b>Vor 1925</b> sagt der Plan nur, wann die Stadt einen Ort erreichte; in welchem Jahr ein Haus entstand, ist geschätzt. Die Straßen verlaufen in allen Jahren wie 1925.</p>
    <p><b>Felder, Gärten, Hecken, Menschen und die meisten Bäume der Stadt sind erfunden.</b> Die Wälder des Parks sind die von heute. Das Gelände ist die heutige Oberfläche ohne Gebäude, der Fluss hat die heutigen Ufer. Auch Fuhrwerke, Kutschen, Marktstände und Markisen sowie die Boote auf dem Fluss sind erfunden; sie folgen nur dem Brauch der Zeit.</p>`],
  sources:[['Plan der Stadt Cassel, 1925, ORKA (Universitätsbibliothek Kassel)','https://orka.bibliothek.uni-kassel.de/'],['HVBG: LoD2, DGM1','https://gds.hessen.de/'],['Overture Maps','https://docs.overturemaps.org/attribution/'],known.city,known.castles,known.water]
}
