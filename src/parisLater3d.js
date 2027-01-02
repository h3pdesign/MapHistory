import {paris3d} from './paris3d.js'
import {laterParis} from './parisLaterModels.js'
import {laterHouse} from './parisLaterHouses.js'
import {shapeHill} from './castles/montmartre.js'

// Paris from the world's fair of 1889 to today, the second age of the city in src/paris3d.js. src/parisAges.js joins the two.
// The houses come from scripts/parislater.py, what the plan leaves out from data/plans/paris-later-town.txt. pack says how the
// years and heights of the houses are written: from which year on, how many years a step has, steps of height and of length in a metre.
const {models,ground,river,water,waterName,waterAt,beyond,heart,country,haze,fog,streams,bridges,refuges,gates,squareGates,quays}=paris3d
// What still stands from before 1789 keeps its measured model. The palace on the island has become the courts of law.
const kept=['Sainte-Chapelle','Saint-Germain-des-Prés','Saint-Pierre de Montmartre','Saint-Martin-des-Champs','Saint-Julien-le-Pauvre','Saint-Séverin','Saint-Germain-l’Auxerrois','Collège des Bernardins','Saint-Merri','Saint-Gervais','Saint-Nicolas-des-Champs','Saint-Médard','Saint-Laurent','Saint-Eustache','Saint-Étienne-du-Mont','Tour Saint-Jacques','Hôtel de Cluny and Roman baths','Hôtel de Sens','Hôtel Carnavalet','Hôtel de Sully','Hôtel de Soubise','Cordeliers','Luxembourg Palace','Palais-Royal','Saint-Paul-Saint-Louis','Carmes','Saint-Sulpice','Saint-Roch','Saint-Thomas-d’Aquin','Val-de-Grâce','Salpêtrière','Collège des Quatre-Nations (Institut)','Observatory','Invalides','Porte Saint-Denis','Porte Saint-Martin','Mint','Hôtel de la Marine','Rotonde de la Villette','Palais Bourbon (National Assembly)','Élysée','Hôtel de Salm','Odéon','Pavilions of the Place Royale','Hôtels of the Place Vendôme','Hôpital Saint-Louis','École militaire','Notre-Dame']
const measured=['IGN, LiDAR HD','https://geoservices.ign.fr/lidarhd'],tower=['Tour Eiffel','https://www.toureiffel.paris/en/news/history-and-culture/300-330-meters-story-towers-height']
// The dome of Sacré-Cœur, from which its hill is measured.
const hill=[2.343029,48.886672]
export const parisLater3d={
  id:'paris',name:['Paris','Paris'],boats:[5,30,46],span:[1889,2026],usual:2026,shapes:laterParis,town:true,town_:'paris-later',pack:[1800,1,2,4],fields:true,labels:'light',
  ground,river,water,waterName,waterAt,beyond,heart,country,haze,fog,streams,bridges,refuges,gates,squareGates,quays,riders:paris3d.riders,
  hour:14.5,windows:.45,lamps:()=>1,houses:()=>({kind:'northern'}),house:laterHouse,// The houses of today's map where the stations of the funicular stand.
  clear:[[1889,3000,'#8d8a82',[[2.34247,48.88575],[2.34265,48.88575],[2.34265,48.88559],[2.34247,48.88559]]],[1889,3000,'#8d8a82',[[2.34256,48.88481],[2.34276,48.88481],[2.34276,48.88461],[2.34256,48.88461]]]],
  form:o=>shapeHill(o,hill),
  known:[
    ['#2f7d6b','outline, height and year surveyed','Umriss, Höhe und Baujahr vermessen'],
    ['#3f74b5','outline and height surveyed, year taken from a neighbour','Umriss und Höhe vermessen, Baujahr vom Nachbarn übernommen'],
    ['#b5543c','gone since: an older house is assumed on this ground','seither ersetzt: hier ist ein älteres Haus angenommen']
  ],
  paved:[
    // The city within the wall of 1844, and since the 1950s the suburbs too.
    [1955,3000,'#aaa995',[[2.2752,48.8152],[2.4048,48.8152],[2.4048,48.8968],[2.2752,48.8968]]],
    [1889,3000,'#b9b3a1',[[2.2752,48.8779],[2.2834,48.8819],[2.2919,48.8861],[2.3131,48.8952],[2.3200,48.8968],[2.3900,48.8968],[2.3969,48.8901],[2.4048,48.8810],[2.4048,48.8340],[2.3950,48.8280],[2.3630,48.8165],[2.3440,48.8155],[2.3310,48.8175],[2.3010,48.8250],[2.2790,48.8325],[2.2752,48.8345]]]
  ],
  walls:{default:[7,null,'limestone',0]},common:{x:['none',0],b:['none',0],s:['none',0],a:['none',0],t:['none',0],k:['none',0],n:['none',0],f:['none',0]},
  roofed:['opera','palais','bastion'],
  table:[2.2950,48.8575,480,315],
  sights:[
    [['Whole city','Ganze Stadt'],2.3300,48.8590,6900,-3,,.84],
    [['Eiffel Tower','Eiffelturm'],2.29449,48.85826,900,315,,1.2],
    [['Eiffel Tower from Chaillot','Eiffelturm von Chaillot'],2.2925,48.8596,760,135,,1.33],
    [['Louvre','Louvre'],2.3345,48.8612,900,105,,1.0],
    [['Notre-Dame','Notre-Dame'],2.3497,48.8530,420,75,,1.08],
    [['Sacré-Cœur','Sacré-Cœur'],2.3432,48.8856,365,354,,1.27],
    [['Arc de Triomphe','Arc de Triomphe'],2.29504,48.87378,620,300,,.95],
    [['Champs-Élysées','Champs-Élysées'],2.3080,48.8690,1500,300,,1.05],
    [['Opera','Oper'],2.3317,48.8716,560,345,,1.05],
    [['Invalides','Invalides'],2.3127,48.8558,900,15,,1.05],
    [['Trocadéro','Trocadéro'],2.2888,48.8620,520,315,,1.1],
    [['Panthéon','Panthéon'],2.34610,48.84620,480,90,,1.08],
    [['Centre Pompidou','Centre Pompidou'],2.35244,48.86053,380,60,1977,1.05],
    [['Tour Montparnasse','Tour Montparnasse'],2.32198,48.84211,900,150,1973,1.15]
  ],
  periods:[[1889,['World’s fair','Weltausstellung']],[1900,['World’s fair of 1900','Weltausstellung 1900']],[1930,['Between the wars','Zwischen den Kriegen']],[2026,['Today','Heute']]],
  models:{
    ...Object.fromEntries(kept.map(name=>[name,models[name]])),
    'Eiffel Tower':['eiffel',330,tower,{at:[2.29449982,48.85826067],stages:[[1937,312],[1957,318],[2000,321],[2022,324]]}],
    'Louvre':['louvre',44,measured,{at:[2.3372,48.8607]}],
    'Notre-Dame':['notredame',96,models['Notre-Dame'][2],{at:[2.34991,48.85297],stages:[[2019,96],[2025,66]]}],
    'Sacré-Cœur':['sacrecoeur',91,null,{at:hill,base:123.5,keep:true,stages:[[1896,45],[1912,83]]}],
    'Palais de la Cité':['palais',28,null,{ridge:24}],
    'Panthéon':['church',83,null,{axis:115,towers:[],ridge:27,round:true,dome:[2.34604,48.84622,12.2,83]}],
    'Halle au Blé':['rotunda',38],
    'Stock Exchange':['temple',24],'Madeleine':['temple',30],
    'Arc de Triomphe':['triumph',50],'Arc de Triomphe du Carrousel':['arch3',19],
    'Notre-Dame-de-Lorette':['church',28,null,{axis:0,towers:[],ridge:20}],'Saint-Vincent-de-Paul':['church',54,null,{axis:20,towers:[[-.45,-.33,.2,1,'flat'],[-.45,.33,.2,1,'flat']],ridge:26}],
    'Saint-Augustin':['church',80,null,{axis:315,towers:[],ridge:28,round:true,dome:[2.31905,48.87615,11.5,80]}],
    'Opera':['opera',56],'Grand Palais':['nave',44],'Petit Palais':['palais',22,null,{ridge:20}],
    'Gare d’Orsay (Musée d’Orsay)':['station',32],'Gare Saint-Lazare':['station',26],'Gare du Nord':['station',30],'Gare de l’Est':['station',28],'Gare de Lyon':['station',28,null,{at:[2.37285,48.84475]}],'Gare d\'Austerlitz':['station',26],
    'Palais de Chaillot':['terrace',24],'Palais de Tokyo':['terrace',20],'Trocadéro Palace':['trocadero',76],
    'Centre Pompidou':['pompidou',42],'Tour Montparnasse':['glass',210],'Louvre Pyramid':['none',21],'Institut du monde arabe':['glass',32],
    // The plan has the town hall turned the wrong way; the town file gives its measured outline.
    'Hôtel de Ville':['none',0],'City Hall (Hôtel de Ville)':['palais',50,null,{ridge:32,at:[2.35210,48.85655]}],'Les Halles (Baltard)':['halles',18],'Vélodrome d’Hiver':['terrace',22],
    'Vendôme Column':['column',44],'July Column':['column',50],'Opéra Bastille':['glass',46],'National Library':['library',79]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Houses</b> stand on the outlines that the French mapping agency measured, simplified to rectangles, with their measured height. About six in ten have a year of building in that survey; the others take the year of a neighbour. Where a house was built after 1889, an older one stands on its ground before. Those older houses are invented. So the city of 1889 shows the houses that still stand, and guesses the rest. Their fronts and roofs follow what was usual in their time, not a survey.</p>
    <p><b>The Eiffel Tower, the Louvre and the other great monuments</b> are simplified forms of measured buildings. The tower is a lighter version of the one in the gallery of castles and towers. The buildings of the world’s fairs are missing, apart from the Trocadéro Palace, the Grand Palais and the Petit Palais.</p>
    <p><b>The fronts of the stone houses</b> are typical for Paris after Haussmann, with a gate, shops, balconies of iron and roofs of zinc. They are not drawn after each single house.</p>
    <p><b>The slope below Sacré-Cœur</b> follows the laser survey. Its garden with stairs and basin stands from 1927 on, the funicular from 1900. How the slope looked before is estimated.</p>
    <p><b>Trees</b> are single trees of today’s map, thinned out. They stand in the same places in every year.</p>
    <p><b>Streets</b> are those of the city plan. The years 1790 to 1888 have no view in 3D.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Die Häuser</b> stehen auf den Umrissen, die der französische Kartendienst vermessen hat, vereinfacht zu Rechtecken, mit ihrer gemessenen Höhe. Etwa sechs von zehn haben dort ein Baujahr; die übrigen bekommen das eines Nachbarn. Wo ein Haus erst nach 1889 gebaut wurde, steht vorher ein älteres auf seinem Grund. Diese älteren Häuser sind erfunden. Die Stadt von 1889 zeigt also, was noch steht, und errät den Rest. Fassaden und Dächer folgen dem, was in ihrer Zeit üblich war, nicht einer Aufnahme.</p>
    <p><b>Eiffelturm, Louvre und die anderen großen Bauten</b> sind vereinfachte Formen vermessener Gebäude. Der Turm ist eine leichtere Fassung des Modells in der Galerie der Burgen und Türme. Die Bauten der Weltausstellungen fehlen, bis auf den Trocadéro-Palast, das Grand Palais und das Petit Palais.</p>
    <p><b>Die Fassaden der Steinhäuser</b> sind typisch für Paris nach Haussmann, mit Einfahrt, Läden, eisernen Balkonen und Zinkdächern. Sie sind nicht Haus für Haus nachgezeichnet.</p>
    <p><b>Der Hang unter Sacré-Cœur</b> folgt der Laservermessung. Sein Garten mit Treppen und Becken steht ab 1927, die Standseilbahn ab 1900. Wie der Hang davor aussah, ist geschätzt.</p>
    <p><b>Die Bäume</b> sind einzelne Bäume der heutigen Karte, ausgedünnt. Sie stehen in jedem Jahr an denselben Stellen.</p>
    <p><b>Die Straßen</b> sind die des Stadtplans. Für die Jahre 1790 bis 1888 gibt es keine Ansicht in 3D.</p>`],
  sources:[['IGN, BD TOPO, RGE ALTI, LiDAR HD (Licence Ouverte 2.0)','https://geoservices.ign.fr/bdtopo'],['Overture Maps','https://overturemaps.org'],tower,['Ville de Paris: Square Louise-Michel','https://www.paris.fr/lieux/square-louise-michel-1762'],['BnF, Passerelles: immeuble haussmannien','https://passerelles.essentiels.bnf.fr/fr/article/1dfc82f6-39e2-4322-a81c-301e580f4a37-quoi-reconnait-on-un-immeuble-haussmannien']]
}
