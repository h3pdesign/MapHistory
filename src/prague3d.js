import {readPark} from './kasselPark.js'
import {prague} from './pragueModels.js'
import {pragueHouse} from './pragueHouses.js'
import {elbeGround} from './elbe.js'
import {harbourQuay} from './harbour.js'

// Prague from the baroque city of 1760 to today; it opens today. See src/rome3d.js, src/paris3d.js, src/dresden3d.js and src/lisbon3d.js for
// what each entry means. The houses come from the survey of today with the years of its register, see registered() in scripts/cityhouses.py;
// the castle is that of the museum of castles, see src/kasselPark.js.
// Models: `site` leaves a building to the houses of the survey, `towers` sets towers and domes on those (see src/pragueModels.js).
const source={
  towers:['Prague City Tourism','https://prague.eu/en/2024/04/08/the-towers-of-prague'],belfry:['Prague City Tourism','https://prague.eu/en/objevujte/st-nicholas-bell-tower-svatomikulasska-mestska-zvonice'],
  survey:['ČÚZK','https://geoportal.cuzk.gov.cz/'],stalin:['archiweb.cz','https://archiweb.cz/en/n/home/stalinuv-pomnik-vydrzel-na-letne-sedm-let']
}
const SAND='#9b8a6c',SLATE='#50565c'
const on=(lon,lat,turn,more)=>({at:[lon,lat],turn,...more}),known=source.survey
const towers=(height,lon,lat,turn,list,more)=>['towers',height,known,{at:[lon,lat],turn,list,...more}]
const VYSEHRAD=[[-154.1,-172.4],[-153.4,-135.7],[-155.6,-77.8],[-147.7,-30],[-169.1,24.5],[-189.8,77.8],[-157,92.3],[-136.3,157.9],[-46.4,146.8],[-37.8,111.2],[93.5,144.6],[84.9,181.2],[165.5,234.6],[189.8,167.9],[168.4,150.1],[224.8,84.5],[244.8,102.3],[299.7,66.7],[244.8,15.6],[224.8,24.5],[189.8,-56.7],[210.5,-65.6],[199.8,-134.5],[123.4,-139],[112,-102.3],[-77.1,-155.7],[-65.6,-190.1],[-154.8,-236.8],[-154.1,-172.4]]
const NEGRELLI=[[-44.2,500.4],[-25.7,460.3],[20,326.9],[22.8,299.1],[18.6,230.2],[6.4,172.4],[-8.6,70.1],[-37.1,-112.3],[-104.9,-532.6]]
// The quays: first year, where they begin and end, the height of their edge, and what src/harbour.js puts on them. Their heights are estimated.
const quays=[[1845,[14.4132,50.0815],[14.4160,50.0903],189.4,{rail:9999,granite:1845,ships:.12,goods:0,barge:true,flag:false}]]
export const prague3d={
  id:'prague',name:['Prague','Prag'],span:[1760,2026],usual:2026,pack:[1760,2,8,8],shapes:{...prague,quay:harbourQuay},load:()=>readPark('prague'),town:true,timed:true,fields:true,labels:'light',
  ground:{file:'plans/prague.dem',west:14.383,south:50.0605,east:14.4545,north:50.0985,nx:426,ny:353,far:{cells:72,reach:110}},
  river:185.2,water:'Vltava',waterName:['Vltava','Moldau'],waterAt:[14.4120,50.0840],beyond:'plans/prague-river',heart:[14.4175,50.0862],country:'#9ca76a',haze:'#d3dadd',fog:[6000,30000],
  quays,form:o=>elbeGround(o,{level:185.2,quays}),bridges:'^(Bridge of the Legions|(Palacký|Čech|Hlávka|Mánes|Jirásek|Štefánik|Railway) Bridge)$',gates:/^-$/,groves:/^-$/,houses:()=>({kind:'northern'}),house:pragueHouse,clear:[],
  // The plan has these as points or as part of a wall; the text file of the city gives them their ground.
  moved:['|null','|None','Powder Tower|1475','Hunger Wall|1360','Vyšehrad fortress|1070','Stalin monument|1955','National Monument in Vitkov|1929','Nusle Bridge|1973','Negrelli Viaduct|1850'],
  hour:16,windows:.4,lamps:year=>year<1850?.4:1,
  walls:{default:[8,null,'brick',0],'Hunger Wall':[6,null,'sooty',0]},common:{a:['none',.1],k:['none',0],n:['none',0],o:['none',0],x:['site',18],b:['site',18],s:['site',20],t:['site',24],f:['none',0]},
  known:[
    ['#2f7d6b','outline, height and roof surveyed, year in the register','Umriss, Höhe und Dach vermessen, Jahr im Register'],
    ['#3f74b5','outline, height and roof surveyed, year estimated','Umriss, Höhe und Dach vermessen, Jahr geschätzt'],
    ['#d79a2b','outline of today, the lower house before it invented','heutiger Umriss, das niedrigere Haus davor erfunden'],
    ['#b5543c','lanes of the Jewish Town, block and houses invented','Gassen der Judenstadt, Block und Häuser erfunden']
  ],
  // Lanes and yards inside the walls, then the suburbs as they fill up.
  paved:[
    [1760,2026,'#bdb29c',[[14.4125,50.0813],[14.4125,50.0865],[14.4140,50.0895],[14.4165,50.0918],[14.4205,50.0925],[14.4270,50.0922],[14.4350,50.0915],[14.4355,50.0880],[14.4330,50.0840],[14.4300,50.0797],[14.4285,50.0765],[14.4210,50.0735],[14.4150,50.0745],[14.4130,50.0790]]],
    [1760,2026,'#bdb29c',[[14.4108,50.0865],[14.4100,50.0890],[14.4060,50.0905],[14.4000,50.0885],[14.3920,50.0885],[14.3895,50.0893],[14.3895,50.0877],[14.3960,50.0874],[14.4020,50.0862],[14.4035,50.0835],[14.4050,50.0812],[14.4075,50.0812],[14.4072,50.0845]]],
    [1885,2026,'#b3aa99',[[14.4285,50.0765],[14.4300,50.0797],[14.4330,50.0840],[14.4355,50.0880],[14.4430,50.0905],[14.4543,50.0935],[14.4543,50.0855],[14.4480,50.0850],[14.4543,50.0830],[14.4543,50.0715],[14.4440,50.0720],[14.4330,50.0715],[14.4300,50.0690]]],
    [1885,2026,'#b3aa99',[[14.4020,50.0800],[14.4078,50.0800],[14.4088,50.0750],[14.4095,50.0690],[14.4070,50.0640],[14.4020,50.0660],[14.4000,50.0720]]],
    [1905,2026,'#b3aa99',[[14.4210,50.0984],[14.4430,50.0984],[14.4400,50.0965],[14.4290,50.0962],[14.4210,50.0968]]]
  ],
  roofed:[],
  table:[14.4068,50.0886,540,125],
  sights:[
    [['Whole city','Ganze Stadt'],14.4130,50.0840,2600,310,,.95],
    [['Charles Bridge and the castle','Karlsbrücke und Burg'],14.4070,50.0884,560,305,,1.29],
    [['Castle and Saint Vitus','Burg und Veitsdom'],14.4015,50.0903,560,345,,1.08],
    [['Lesser Town and Saint Nicholas','Kleinseite und St. Niklas'],14.4035,50.0880,420,300,1780,1.1],
    [['Old Town Square and Týn Church','Altstädter Ring und Teynkirche'],14.4214,50.0875,330,75,,1.08],
    [['Old Town Bridge Tower','Altstädter Brückenturm'],14.4138,50.0862,260,55,,1.2],
    [['Jewish Town before its clearance','Judenstadt vor dem Abriss'],14.4185,50.0899,520,20,1880,.95],
    [['Wenceslas Square and National Museum','Wenzelsplatz und Nationalmuseum'],14.4293,50.0797,480,140,1930,1.08],
    [['Powder Tower and Municipal House','Pulverturm und Gemeindehaus'],14.4277,50.0875,300,300,1930,1.12],
    [['National Theatre and the river','Nationaltheater und Moldau'],14.4130,50.0812,420,130,1930,1.12],
    [['Dancing House','Tanzendes Haus'],14.4142,50.0755,130,135,,1.2],
    [['Vyšehrad','Vyšehrad'],14.4185,50.0645,700,60,,1.02],
    [['Main Station','Hauptbahnhof'],14.4350,50.0830,480,115,1930,1.02],
    [['Žižkov Television Tower','Fernsehturm Žižkov'],14.4508,50.0808,620,70,,1.2],
    [['Petřín hill','Laurenziberg (Petřín)'],14.3955,50.0835,520,330,1900,1.1],
    [['Letná with the Stalin monument','Letná mit dem Stalindenkmal'],14.4158,50.0943,360,5,1958,1.14]
  ],
  periods:[
    [1780,['Baroque Prague','Barockes Prag']],
    [1850,['Railway and first suburbs','Eisenbahn und erste Vorstädte']],
    [1890,['Before the clearance of the Jewish Town','Vor dem Abriss der Judenstadt']],
    [1930,['Capital of the First Republic','Hauptstadt der Ersten Republik']],
    [1958,['Under Stalin’s monument','Unter dem Stalindenkmal']],
    [2026,['Today','Heute']]
  ],
  models:{
    'Prague Castle':['castle',null,null,{keep:true,shade:false,castle:'praguecastle',at:[14.4015,50.0907]}],'St. Vitus Cathedral':['none',0],
    'Charles Bridge':['charles',12,null,on(14.41032,50.08667,103.2,{keep:true})],
    'Old Town Bridge Tower':['bridgeTower',47,known,on(14.413607,50.086171,105.4)],
    'Lesser Town Bridge Towers':['bridgeGate',43,known,on(14.4071,50.0872,105)],
    'Old Town Hall':['townhall',66,source.towers,on(14.4205,50.0870,90)],'North wing of the Old Town Hall':['none',0],'Prague Astronomical Clock':['none',0],
    'Church of Our Lady before Týn':['tyn',80,null,on(14.4227,50.08772,74.5)],
    'St. Nicholas (Lesser Town)':['nicholas',79,source.belfry,on(14.403204,50.087977,90.5)],
    'St. Nicholas (Old Town)':['nicholasOld',46,known,on(14.419906,50.087903,79)],
    'Powder Tower':['powder',65,source.towers,on(14.427763,50.087252,16.7)],
    'Municipal House':['municipal',42,known,on(14.427819,50.087670,77)],
    'National Theatre':['theatre',49,known,on(14.413512,50.080870,353.6)],
    'National Museum':['museum',70,null,on(14.430929,50.078913,48.3)],
    'Rudolfinum':['rudolfinum',29,known,on(14.415459,50.089925,15.3)],
    'Old New Synagogue':['synagogue',19,known,on(14.418594,50.090069,86)],
    'Praha hlavní nádraží':['station',39.5,known,on(14.436007,50.083017,25.3)],
    'Dancing House':['dancing',35,known,on(14.414159,50.075421,86)],
    'Žižkov Television Tower':['television',216,null,on(14.45106,50.08106,0)],
    'Petřín Lookout Tower':['petrin',58.7,source.towers,on(14.395092,50.083509,0)],
    'Royal Summer Palace':['belvedere',22.5,known,on(14.405338,50.093704,170.6)],
    'Church of the Most Sacred Heart of Our Lord':['heart',42,known,on(14.450712,50.078021,85.4)],
    'National Monument on Vítkov':['vitkov',28,known,on(14.449957,50.08852,75.9)],
    'Vyšehrad fortress':['rampart',null,null,{keep:true,shade:false,at:[14.419,50.0642],line:VYSEHRAD}],
    'Negrelli Viaduct':['viaduct',9,known,{keep:true,shade:false,at:[14.442,50.0934],line:NEGRELLI}],
    'Nusle Bridge':['nusle',43,known,on(14.4305,50.06565,0,{keep:true,shade:false})],
    'Jan Hus Monument':['figure',9,null,on(14.421122,50.087718,0,{stand:[2.4,3.4],group:true})],
    'Marian Column':['figure',16,null,on(14.42117,50.08737,0,{stand:[3.6,1.5]})],'Marian Column, rebuilt':['figure',16,null,on(14.42117,50.08737,0,{stand:[3.6,1.5]})],
    'Statue of Saint Wenceslas':['figure',12,null,on(14.429724,50.079772,48,{stand:[2.6,2.2],rider:true})],
    'Stalin monument':['stalin',15.5,source.stalin,on(14.41558,50.094629,190)],'Metronome':['stalin',23,null,on(14.41558,50.094629,190)],
    // Vyšehrad and the churches whose bodies the survey draws.
    'Church of Saints Peter and Paul on Vyšehrad':['peterpaul',58,known,on(14.417775,50.064425,93)],
    'Jindřišská Tower':towers(65.7,14.43008,50.085113,45,[[0,0,5.5,42,65.7,'gothic']]),
    'Church of St. Giles':towers(52,14.41839,50.08495,97,[[0,0,4.7,42,47,'tent',{ink:SAND}],[0,-17,4.7,42,52,'tent',{ink:SAND}]]),
    'Church of St. Procopius':towers(73,14.45027,50.08413,0,[[0,0,4,46,73,'spire',{ink:SAND,glass:22}]]),
    'Loreta':towers(33,14.39166,50.08928,80,[[-21,0,3,22,33]]),
    'Emmaus Monastery':towers(52,14.417344,50.071985,85,[[-14,-38,3.4,30,46,'spire',{ink:SAND}]]),
    'Basilica of St. Ludmila':towers(60,14.437135,50.075473,82.6,[[-22,-4.5,3.6,42,60,'spire',{ink:SAND,glass:22}],[-22,10,3.6,42,60,'spire',{ink:SAND,glass:22}]]),
    'Church of Saints Cyril and Methodius':towers(78,14.448083,50.091295,71.4,[[-13,14.6,4,50,78,'spire',{ink:SAND}],[13,14.6,4,50,78,'spire',{ink:SAND}]]),
    'Church of Saint Wenceslaus':towers(50,14.40437,50.0733,0,[[0,0,3,36,50,'tent'],[18.5,0,3,36,50,'tent']]),
    'New Town Hall':towers(70,14.421169,50.078347,92.5,[[10.3,20.4,5.6,48,70,'tent',{ink:SAND,roof:SLATE}]]),
    'Church of Saint Ignatius of Loyola':towers(44,14.4211,50.075418,98.9,[[26,-14,3.4,32,44]]),
    'St. Stephen\'s Church':towers(46,14.424841,50.076374,49.6,[[-19,-6,3.8,32,48,'spire',{ink:SAND,roof:SLATE}]]),
    'Church of St. Apollinaire':towers(38,14.423828,50.070848,84.6,[[-16.4,7,3,26,38,'spire',{ink:SAND,roof:SLATE}]]),
    'Church of St. James the Greater':towers(50,14.425113,50.088338,84.7,[[-34,9.3,4,34,50]]),
    'Church of St. Gall':towers(47,14.422389,50.085658,55.2,[[-14,-8,3.6,33,47],[-14,9,3.6,33,47]],{ink:SAND}),
    'Church of Our Lady of Victories':towers(53,14.403489,50.085642,81.6,[[-10,.6,3.5,38,53]]),
    'Cathedral of Saint Lawrence':towers(21,14.396102,50.083085,99,[[-4.5,-.6,4,14,21,'cupola',{drum:4}],[6,-5,1.7,14,21]]),
    'Church of St John Nepomucene of the Rock':towers(33.5,14.418575,50.072276,88.7,[[-10.3,-5.8,2.5,22,33.5],[-10.3,6.8,2.5,22,33.5]]),
    'Straka Academy':towers(39.5,14.41195,50.092053,130,[[5,1.5,4.5,25,39.5,'cupola',{drum:5}]]),
    'Strahov Monastery':towers(44.5,14.389604,50.086164,60,[[22.7,-49,2.6,30,44.5],[14,-21.5,2.6,30,44.5]]),
    'Clementinum':towers(52,14.4157,50.0863,92,[[53,-39,3.5,39,52,'dome'],[-9,-25,2,24,33]]),
    'St. Salvator Church':towers(38,14.4157,50.0863,92,[[-41,19,5,24,38,'cupola',{}],[-20.5,11,2.4,26,38],[-20.5,27.5,2.4,26,38]]),
    'Church of Saint Francis of Assisi':towers(42.8,14.414313,50.086463,105.4,[[-.6,3.6,8,27,42.8,'cupola',{drum:7}]]),
    'Museum of Decorative Arts':['site',18]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Houses:</b> each of the about 13,000 buildings stands on its outline in the Czech register, with the height, slope and colour of its roof from the official survey. The register gives a year for those built since 1920. Of older ones it only knows that they are older: their years are estimated from the growth of each quarter. The button “Which houses are known?” colours each house by what is known of it. Windows, doors and wall colours follow the age of a house and are not those of the real one.</p>
    <p><b>Before the tenements</b> lower houses stood on many plots of the Old and the New Town. They are invented, on the outline of today.</p>
    <p><b>The Jewish Town</b> was torn down from 1896 on; only synagogues, the town hall and the cemetery stayed. Its lanes and houses are invented here in the manner of old views and follow no plan.</p>
    <p><b>Great buildings</b> were drawn by hand. Their ground plans and most heights come from the survey; windows, figures and ornament are simplified. The castle is that of the museum of castles. Saint Vitus had only its choir and the great tower until the building of 1873 to 1929; here nave and western towers appear in 1905. The thirty statues of Charles Bridge stand in all years, though a few are younger than 1760.</p>
    <p><b>Ground, river and streets</b> are those of today in every year. The river has one level, and the weirs are left out. The first bridges of the 19th century looked different from those that stand here for them. The city is only drawn within its frame; the suburbs beyond are missing.</p>
    <p><b>Trees</b> stand where the survey sees them today, in every year. <b>Fields, people and the boats at the quay are invented.</b> Carts, carriages, market stalls and awnings are invented too; they only follow the customs of the time.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Häuser:</b> Jedes der rund 13.000 Gebäude steht auf seinem Umriss im tschechischen Register, mit Höhe, Neigung und Farbe des Daches aus der amtlichen Vermessung. Für Gebäude seit 1920 nennt das Register ein Jahr. Von älteren weiß es nur, dass sie älter sind: Ihre Jahre sind nach dem Wachstum jedes Viertels geschätzt. Der Knopf „Welche Häuser sind bekannt?“ färbt jedes Haus danach, was man von ihm weiß. Fenster, Türen und Farben der Wände folgen dem Alter eines Hauses und sind nicht die des echten.</p>
    <p><b>Vor den Mietshäusern</b> standen auf vielen Grundstücken der Altstadt und Neustadt niedrigere Häuser. Sie sind erfunden, auf dem heutigen Umriss.</p>
    <p><b>Die Judenstadt</b> wurde ab 1896 abgerissen; nur Synagogen, Rathaus und Friedhof blieben. Ihre Gassen und Häuser sind hier nach Art alter Ansichten erfunden und folgen keinem Plan.</p>
    <p><b>Die großen Bauten</b> sind von Hand gezeichnet. Grundrisse und die meisten Höhen stammen aus der Vermessung; Fenster, Figuren und Schmuck sind vereinfacht. Die Burg ist die aus dem Burgenmuseum. Der Veitsdom hatte bis zum Bau von 1873 bis 1929 nur Chor und großen Turm; hier erscheinen Langhaus und Westtürme im Jahr 1905. Die dreißig Figuren der Karlsbrücke stehen in allen Jahren, obwohl einige jünger als 1760 sind.</p>
    <p><b>Gelände, Fluss und Straßen</b> sind in jedem Jahr die von heute. Der Fluss hat einen einzigen Wasserstand, die Wehre fehlen. Die ersten Brücken des 19. Jahrhunderts sahen anders aus als die, die hier für sie stehen. Gezeichnet ist die Stadt nur in ihrem Rahmen; die Vororte dahinter fehlen.</p>
    <p><b>Bäume</b> stehen in jedem Jahr dort, wo die Vermessung sie heute sieht. <b>Felder, Menschen und die Kähne am Kai sind erfunden.</b> Auch Fuhrwerke, Kutschen, Marktstände und Markisen sind erfunden; sie folgen nur dem Brauch der Zeit.</p>`],
  sources:[['State Administration of Land Surveying and Cadastre (ČÚZK), CC BY 4.0, changed','https://geoportal.cuzk.gov.cz/'],['Overture Maps, OpenStreetMap (ODbL)','https://docs.overturemaps.org/attribution/'],['Copernicus DEM GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],['Prague City Tourism: the towers of Prague','https://prague.eu/en/2024/04/08/the-towers-of-prague'],['Prague City Tourism: Charles Bridge','https://prague.eu/en/objevujte/charles-bridge/'],['archiweb.cz: the clearance of the Jewish Town','https://www.archiweb.cz/en/n/home/asanace-z-prelomu-19-a-20-stoleti-zasadne-zmenila-tvar-prahy'],['archiweb.cz: the Stalin monument','https://archiweb.cz/en/n/home/stalinuv-pomnik-vydrzel-na-letne-sedm-let']]
}
