import {lisbon} from './lisbonModels.js'
import {lisbonHouse} from './lisbonHouses.js'
import {inside} from './cityModel.js'
import {elbeGround} from './elbe.js'
import {harbourQuay} from './harbour.js'

// Lisbon from the years of the voyages to 1910, before and after the earthquake of 1 November 1755; it opens around 1900. See
// src/rome3d.js, src/paris3d.js and src/dresden3d.js for what each entry means. `standing`: the houses stand on the outlines of
// today, see outlines() in scripts/cityhouses.py. The river has an outline for each state of its bank.
const source={
  belem:['getLISBON','https://getlisbon.com/discovering/belem-tower-the-landmark-of-lisbon/'],
  palace:['Paulo Pereira, Deutsches Historisches Museum','https://www.dhm.de/archiv/ausstellungen/neue-welten/pt/docs/Paulo_Pereira.pdf'],
  arch:['getLISBON','https://getlisbon.com/discovering/triumphal-arch-praca-comercio'],
  water:['Turismo de Portugal','https://www.visitportugal.com/en/node/137369']
}
const square=part=>({turn:343.6,at:[-9.136457,38.707524],part,base:4.2}),pink={ink:[.87,.66,.6]},ochre={ink:[.89,.77,.52]}
// The quays: first year, where they begin and end, the height of their edge, and what src/harbour.js puts on them. Their heights are estimated.
const quays=[[1520,[-9.1440,38.7055],[-9.1290,38.7078],3.2,{rail:9999,granite:1756,ships:.8,goods:.7,flag:false}]]
export const lisbon3d={
  id:'lisbon',name:['Lisbon','Lissabon'],hedges:true,span:[1520,1910],usual:1900,shapes:{...lisbon,quay:harbourQuay},town:true,timed:true,standing:true,fields:true,labels:'light',
  ground:{file:'plans/lisbon.dem',west:-9.226,south:38.682,east:-9.112,north:38.734,nx:394,ny:230,far:{cells:72,reach:110}},
  river:1,water:'Tagus',waterName:['Tagus','Tejo'],waterAt:[-9.1500,38.6975],beyond:'plans/lisbon-river',heart:[-9.1375,38.7105],country:'#b0ab72',haze:'#d5dde0',fog:[5500,30000],
  // The landing of the kings before the Praça do Comércio stays free.
  quays,quiet:[[-9.1365,38.7068,120]],bridges:'^-$',gates:/^-$/,houses:()=>({kind:'northern'}),house:lisbonHouse,clear:[],
  hour:16,windows:.4,lamps:year=>year<1780?0:year<1848?.4:.85,
  walls:{default:[9,null,'sandstone',0]},common:{a:['none',0],k:['none',0],n:['none',0],x:['casa',14],b:['casa',14],s:['casa',16],t:['none',0],f:['none',0]},
  known:[
    ['#2f7d6b','outline of today, height surveyed','heutiger Umriss, Höhe vermessen'],
    ['#3f74b5','outline of today, height estimated','heutiger Umriss, Höhe geschätzt'],
    ['#d79a2b','fell in 1755: streets and outline of today, height estimated','1755 zerstört: Straßen und Umriss von heute, Höhe geschätzt'],
    ['#b5543c','lanes lost in 1755: block and houses invented','1755 verschwundene Gassen: Block und Häuser erfunden']
  ],
  // Lanes of the old city, the filled bank by the Rua 24 de Julho, the harbour, and the quarters of Belém and Alcântara.
  paved:[
    [1520,1910,'#c8bda3',[[-9.1437,38.7060],[-9.1400,38.7062],[-9.1350,38.7070],[-9.1290,38.7092],[-9.1232,38.7122],[-9.1236,38.7150],[-9.1268,38.7160],[-9.1300,38.7182],[-9.1362,38.7166],[-9.1390,38.7186],[-9.1420,38.7160],[-9.1450,38.7158],[-9.1484,38.7138],[-9.1492,38.7100],[-9.1478,38.7072]]],
    [1760,1910,'#c8bda3',[[-9.1478,38.7072],[-9.1492,38.7100],[-9.1484,38.7138],[-9.1450,38.7158],[-9.1440,38.7192],[-9.1480,38.7190],[-9.1540,38.7155],[-9.1592,38.7110],[-9.1600,38.7062],[-9.1540,38.7060]]],
    [1867,1910,'#c1b596',[[-9.1437,38.7062],[-9.1480,38.7068],[-9.1540,38.7062],[-9.1610,38.7052],[-9.1740,38.7030],[-9.1738,38.7012],[-9.1600,38.7036],[-9.1500,38.7050],[-9.1437,38.7050]]],
    [1890,1910,'#bdb193',[[-9.1352,38.7072],[-9.1330,38.7082],[-9.1230,38.7125],[-9.1160,38.7190],[-9.1115,38.7180],[-9.1200,38.7090],[-9.1330,38.7045],[-9.1445,38.7030],[-9.1445,38.7060]]],
    [1890,1910,'#bdb193',[[-9.1437,38.7050],[-9.1600,38.7036],[-9.1740,38.7012],[-9.1960,38.6966],[-9.2040,38.6960],[-9.2040,38.6938],[-9.1900,38.6948],[-9.1740,38.6985],[-9.1600,38.7012],[-9.1437,38.7038]]],
    [1520,1910,'#cbbf9f',[[-9.2095,38.6972],[-9.2095,38.6961],[-9.1985,38.6965],[-9.1985,38.6978]]]
  ],
  roofed:['casa','praca','ajuda','bento','hall','estrela','igreja'],
  table:[-9.1368,38.7095,480,163],
  sights:[
    [['Whole city','Ganze Stadt'],-9.1400,38.7095,3600,345,,.95],
    [['Praça do Comércio from the river','Praça do Comércio vom Fluss'],-9.1365,38.7075,520,343,1777,1.16],
    [['Palace of the kings on the river','Königspalast am Fluss'],-9.1380,38.7072,520,318,,1.14],
    [['Baixa','Baixa'],-9.1378,38.7110,900,343,1770,.9],
    [['Rossio','Rossio'],-9.1394,38.7140,420,350,1846,1.05],
    [['Castle of São Jorge','Burg São Jorge'],-9.1332,38.7138,520,35,,1.05],
    [['Cathedral and Alfama','Kathedrale und Alfama'],-9.1320,38.7100,420,60,,1.12],
    [['Carmo and the lift','Carmo-Kirche und Aufzug'],-9.1400,38.7121,300,300,,1.0],
    [['São Vicente and Santa Engrácia','São Vicente und Santa Engrácia'],-9.1262,38.7146,520,335,1700,1.1],
    [['Estrela Basilica','Basilica da Estrela'],-9.1606,38.7133,330,215,1790,1.1],
    [['Aqueduct over the Alcântara valley','Aquädukt über dem Alcântara-Tal'],-9.1697,38.7296,900,330,1748,1.18],
    [['Ajuda Palace','Palast von Ajuda'],-9.1975,38.7076,480,290,1826,1.1],
    [['Jerónimos Monastery','Hieronymitenkloster'],-9.2065,38.6977,480,335,1540,1.14],
    [['Belém Tower','Turm von Belém'],-9.21592,38.6916,190,330,,1.28]
  ],
  periods:[[1550,['Lisbon of the voyages','Lissabon der Entdecker']],[1750,['Before the earthquake','Vor dem Erdbeben']],[1757,['After the earthquake','Nach dem Erdbeben']],[1800,['The new Baixa','Die neue Baixa']],[1900,['Around 1900','Um 1900']]],
  models:{
    'Belém Tower':['belem',35,null,{at:[-9.21595,38.69155],base:1,keep:true}],
    'Jerónimos Monastery':['jeronimos',50,null,{turn:71.8,at:[-9.2055,38.6978]}],'Cloister and dormitory of the Jerónimos':['none',0],'Portico of the theatre':['none',0],'Front of the Rossio station':['none',0],
    'Lisbon Cathedral':['se',30,null,{turn:84,at:[-9.1328,38.709818]}],
    'Monastery of São Vicente de Fora':['vicente',44,null,{turn:83.5,at:[-9.12749,38.714729]}],
    'Church of Santa Engrácia':['engracia',30,null,{turn:59,at:[-9.124683,38.714978]}],
    'Estrela Basilica':['estrela',66,null,{turn:14,at:[-9.16054,38.71317]}],
    'Carmo Convent':['carmo',26,null,{turn:64,at:[-9.14016,38.712177]}],
    'Castle of Saint George':['castelo',13,null,{turn:0,at:[-9.1332,38.7139],keep:true}],
    'Palace of Ajuda':['ajuda',26,null,{turn:88,at:[-9.197833,38.707631]}],
    'São Bento Monastery, since 1834 Parliament':['bento',21,null,{turn:26,at:[-9.153836,38.712671]}],
    'Ribeira Palace':['ribeira',44,null,{turn:345.3,at:[-9.138,38.70665]}],
    'Ministries on the Praça do Comércio, west wing':['praca',28,null,square('west')],'Ministries on the Praça do Comércio, east wing':['praca',28,null,square('east')],'Ministries on the Praça do Comércio, north side':['praca',21,null,square('north')],
    'Rua Augusta Arch':['arch',33,null,{turn:343.6,at:[-9.13682,38.708448],base:4.2}],
    'Statue of King Joseph I':['king',14,null,{turn:343.6,at:[-9.136457,38.707524]}],
    'Column of King Pedro IV':['pillar',27.5,null,{turn:163}],'Monument to the Restorers':['pillar',30,null,{turn:153,obelisk:true}],
    'Teatro Nacional D. Maria II':['theatre',22,null,{turn:161.8,at:[-9.13977,38.71478]}],
    'Rossio railway station':['station',29,null,{turn:56,at:[-9.140749,38.714445]}],
    'Santa Justa Lift':['lift',45,null,{turn:75,at:[-9.13934,38.71213],keep:true}],
    'Market hall of the Praça da Figueira':['market',18,null,{corners:true}],'Ribeira Market':['market',15,null,{corners:true}],'Coliseu dos Recreios':['market',20,null,{halls:1}],
    'Águas Livres Aqueduct':['aqueduct',65,source.water,{keep:true}],
    'City Hall':['hall',34,null,{turn:252.8,at:[-9.13855,38.7082],reach:23.5}],
    'Belém Palace':['casa',13,null,pink],'Necessidades Palace':['casa',17,null,pink],'Royal Ropeworks (Cordoaria)':['casa',10,null,ochre],'Teatro Nacional de São Carlos':['casa',20,null,ochre],
    'Santa Apolónia Station':['casa',14],'Astronomical Observatory of Lisbon':['casa',10],'All Saints\' Hospital':['casa',15],'Estaus Palace (seat of the Inquisition)':['casa',16],'Hotel Avenida Palace':['casa',24],
    'São Roque':['igreja',19,null,{turn:177,towers:0}],'Church of Our Lady of the Martyrs':['igreja',22,null,{turn:354,towers:0}],'Igreja da Encarnação':['igreja',22,null,{turn:6,towers:0}],'Igreja do Loreto':['igreja',21,null,{turn:187,towers:0}],
    'Igreja de São Paulo':['igreja',20,null,{turn:114}],'Igreja de Santa Catarina':['igreja',21,null,{turn:186}],'Igreja de São Nicolau':['igreja',20,null,{turn:343,towers:0}],'Igreja da Graça':['igreja',20,null,{turn:286,towers:1}],
    'Igreja de Santo Estêvão':['igreja',19,null,{turn:240,towers:1}],'Igreja de Santos-o-Velho':['igreja',18,null,{turn:256}],'Igreja de Santa Isabel':['igreja',20,null,{turn:150}],'Igreja de São José':['igreja',16,null,{turn:55,towers:0}],
    'Igreja da Penha de França':['igreja',19,null,{turn:287,towers:1}],'Igreja de Santa Cruz do Castelo':['igreja',16,null,{turn:78,towers:1}],'Igreja de São Domingos':['igreja',22,null,{turn:294,towers:0}],'Igreja do Menino Deus':['igreja',19,null,{turn:223,towers:0}],
    'Igreja da Memória':['igreja',17,null,{turn:182,towers:0,cupola:[-16,5.2],high:36}]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Streets, squares and landmarks</b> stand on the lines of the city plan. Buildings that still stand have their outline of today. The great ones are drawn by hand from ground plans and pictures, but simplified: windows, figures and ornament follow the kind of the building, not a count. A card names the source of a height; heights without one are estimates.</p>
    <p><b>Houses:</b> outside the lower city Lisbon has kept most of its streets. So the houses stand on the outlines of today, some with a surveyed height, most with an estimated one. When each of them was built is a guess within the years in which its quarter grew. The button “Which houses are known?” colours each house by this.</p>
    <p><b>The lower city before 1755 is invented.</b> Old views show crooked lanes in the valley between the hills, but no plan is exact enough to follow. The palace of the kings on the river was lost in the earthquake; its place, its wing along the square and its domed tower follow old views, everything else is estimated. The opera house, opened and destroyed in 1755, is left out.</p>
    <p><b>1755:</b> earthquake, sea wave and fire. In the years after it the lower city lies empty, and the new one grows until about 1805. Ruins are only shown at the Carmo church.</p>
    <p><b>River:</b> the shore up to 1866 follows a map of 1833, to about 50 metres, and is shown alike for the centuries before. The bank by the Rua 24 de Julho and the harbour of 1887 were built into the river later.</p>
    <p><b>Castle of São Jorge:</b> its walls and towers stand in the state of today, which goes back to the rebuilding of 1938 to 1940. <b>Trees, fields, people and the ships and goods on the quays are invented.</b> Carts, carriages, market stalls and awnings, gardens and hedges are invented too; they only follow the customs of the time.</p>
    <p><b>Ground:</b> today’s surface without buildings, so later embankments can show.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Straßen, Plätze und Wahrzeichen</b> stehen auf den Linien des Stadtplans. Gebäude, die noch stehen, haben ihren heutigen Umriss. Die großen sind nach Grundrissen und Bildern von Hand gezeichnet, aber vereinfacht: Fenster, Figuren und Schmuck folgen der Art des Gebäudes und sind nicht abgezählt. Die Karte eines Bauwerks nennt die Quelle seiner Höhe; Höhen ohne Quelle sind geschätzt.</p>
    <p><b>Häuser:</b> Außerhalb der Unterstadt hat Lissabon die meisten seiner Straßen behalten. Die Häuser stehen deshalb auf den heutigen Umrissen, einige mit vermessener, die meisten mit geschätzter Höhe. Wann jedes einzelne entstand, ist geraten, innerhalb der Jahre, in denen sein Viertel wuchs. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach.</p>
    <p><b>Die Unterstadt vor 1755 ist erfunden.</b> Alte Ansichten zeigen krumme Gassen im Tal zwischen den Hügeln, aber kein Plan ist genau genug, um ihm zu folgen. Der Königspalast am Fluss ging im Erdbeben unter; sein Ort, sein Flügel am Platz und sein Turm mit der Kuppel folgen alten Ansichten, alles andere ist geschätzt. Das Opernhaus, 1755 eröffnet und zerstört, fehlt.</p>
    <p><b>1755:</b> Erdbeben, Flutwelle und Feuer. In den Jahren danach liegt die Unterstadt leer, die neue wächst bis etwa 1805. Ruinen sind nur an der Carmo-Kirche gezeigt.</p>
    <p><b>Fluss:</b> Das Ufer bis 1866 folgt einer Karte von 1833 auf etwa 50 Meter genau und ist für die Jahrhunderte davor gleich gezeigt. Das Ufer an der Rua 24 de Julho und der Hafen von 1887 wurden später in den Fluss gebaut.</p>
    <p><b>Burg São Jorge:</b> Mauern und Türme zeigen den heutigen Zustand, der auf den Wiederaufbau von 1938 bis 1940 zurückgeht. <b>Bäume, Felder, Menschen sowie Schiffe und Waren an den Kais sind erfunden.</b> Auch Fuhrwerke, Kutschen, Marktstände und Markisen, Gärten und Hecken sind erfunden; sie folgen nur dem Brauch der Zeit.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne Gebäude, spätere Aufschüttungen können also sichtbar sein.</p>`],
  sources:[['Overture Maps, OpenStreetMap (ODbL)','https://docs.overturemaps.org/attribution/'],['Copernicus DEM GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],['UNESCO: Lisbonne Pombaline','https://whc.unesco.org/fr/listesindicatives/6226/'],['FormaUrbis Lab, Universidade de Lisboa','https://formaurbislab.fa.ulisboa.pt/the-city-lisboa'],source.palace,source.belem,source.arch,source.water],
  form(o){
    const {heights,nx,ny,dx,dz,x1,z1,river}=o
    // Where the river still ran, the ground of today lies too high.
    for(const {ring} of river.parts){
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),i0=Math.max(0,Math.floor((Math.min(...xs)+x1)/dx)),i1=Math.min(nx-1,Math.ceil((Math.max(...xs)+x1)/dx)),j0=Math.max(0,Math.floor((Math.min(...zs)+z1)/dz)),j1=Math.min(ny-1,Math.ceil((Math.max(...zs)+z1)/dz))
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(heights[j*nx+i]<9&&inside(ring,i*dx-x1,j*dz-z1))heights[j*nx+i]=1
    }
    return elbeGround(o,{level:1,quays})
  }
}
