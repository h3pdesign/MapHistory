import {parisian} from './parisModels.js'
import {parisHouse} from './parisHouses.js'
import {inCity} from './castles/inCity.js'
import {cathedral} from './castles/notredameChurch.js'

// Paris from above between Henri IV and the Revolution, first of all around 1700. See src/rome3d.js for what each entry means.
// The outlines and years come from data/plans/paris.txt, what the plan leaves out from data/plans/paris-town.txt, the ground
// from scripts/city3d.py. A city drawn in this way also has:
//   town    its houses and trees come from scripts/cityhouses.py, each house on a street
//   fields  the country is drawn as striped fields, see fields() in src/cityView.js
//   labels  'light' writes the names in white with a dark edge
//   models  as in Rome; more: axis  direction of the choir, clockwise from north
//                             towers [along, across, width, height, top, since]: along and across as parts of the length and width
//                             front  see src/parisModels.js     block  [half width, height] of the church below a dome     round  windows with round heads
//                             rider  first year of a king on horseback at `at`, ride his direction, tall his height
//                             dome   [longitude, latitude, radius, height]     tint  colour of the walls     roof  'slate' or 'tile'
const known={
  notredame:['Ville de Paris','https://www.paris.fr/pages/a-chacun-sa-tour-notre-dame-de-paris-33196'],
  invalides:['Musée de l’Armée','https://www.musee-armee.fr/fileadmin/user_upload/Documents/Support-Visite-Fiches-Objets/Fiches-periode-louis-XIV/dome-presentation-GB.pdf'],
  jacques:['Ville de Paris','https://www.paris.fr/pages/sept-choses-a-savoir-sur-la-tour-saint-jacques-23432'],
  bastille:['Ville de Paris','https://www.paris.fr/pages/petites-et-grandes-histoires-de-la-bastille-15995']
}
const tile={roof:'tile'},parish=(axis,towers=[],more)=>({axis,towers,...more})
export const paris3d={
  id:'paris',name:['Paris','Paris'],boats:[4.6,23,40],span:[1610,1789],usual:1700,shapes:{...parisian,notredame:inCity(k=>cathedral(k,{fine:false}))},town:true,fields:true,labels:'light',
  ground:{file:'plans/paris.dem',west:2.275,south:48.815,east:2.405,north:48.897,nx:394,ny:377,far:{cells:72,reach:110}},
  river:26.5,water:'',waterName:['Seine','Seine'],waterAt:[2.3735,48.8437],beyond:'plans/paris-river',heart:[2.3470,48.8580],country:'#a9ad6c',haze:'#d3d8c8',fog:[9000,30000],
  streams:{'Bièvre':5},
  bridges:'^(Pont |Petit Pont)',
  // Bridges that carried houses, and the year when the last were gone.
  housed:{'Pont Notre-Dame':1786,'Pont au Change':1788,'Pont Saint-Michel':1809,'Pont Marie':1788,'Petit Pont':1718},
  // Bridges with bays for people on foot, and a king on horseback beside one: his first year, place, height and direction.
  refuges:/^Pont Neuf$/,riders:{'Pont Neuf':[1614,2.34083,48.85722,11,105]},
  gates:/^Porte /,squareGates:true,
  // Lanterns with candles hung over the streets from 1667, oil lamps with mirrors from 1766.
  hour:16.25,windows:.4,lamps:year=>year<1667?0:year<1766?.28:.45,
  houses:()=>({kind:'northern'}),house:parisHouse,
  known:[
    ['#2f7d6b','still stands: ground plan surveyed 1810–1836, height measured today','steht noch: Grundriss 1810–1836 aufgenommen, Höhe heute vermessen'],
    ['#3f74b5','ground plan surveyed 1810–1836; year, height and look derived','Grundriss 1810–1836 aufgenommen; Jahr, Höhe und Aussehen abgeleitet'],
    ['#b5543c','invented along a known street','an einer bekannten Straße erfunden']
  ],
  // The western tip of the island beyond the Pont Neuf, with the place around the king.
  clear:[[1607,null,'#c9ba96',[[2.3394,48.8573],[2.3398,48.8578],[2.3414,48.8575],[2.34145,48.8571],[2.3411,48.85665],[2.3402,48.8566]]]],
  // Paved streets and trodden yards take the place of grass where the houses stand close.
  paved:[
    [1500,2000,'#b3a686',[[2.3330,48.8612],[2.3355,48.8632],[2.3415,48.8659],[2.3442,48.8669],[2.3525,48.8694],[2.3554,48.8691],[2.3633,48.8674],[2.3673,48.8607],[2.3685,48.8558],[2.3685,48.8531],[2.3622,48.8511],[2.3614,48.8508],[2.3560,48.8496],[2.3527,48.8475],[2.3506,48.8459],[2.3492,48.845],[2.3454,48.8449],[2.3430,48.8461],[2.3409,48.8473],[2.3405,48.8521],[2.3384,48.8537],[2.3378,48.8553],[2.3368,48.8578]]],
    [1500,2000,'#b3a686',[[2.3330,48.8612],[2.3355,48.8632],[2.3415,48.8659],[2.3442,48.8669],[2.3525,48.8694],[2.3479,48.8707],[2.3431,48.8712],[2.3400,48.8715],[2.3310,48.8702],[2.3256,48.8689],[2.3245,48.8664],[2.3300,48.8648]]],
    [1500,2000,'#b3a686',[[2.3409,48.8473],[2.3405,48.8521],[2.3384,48.8537],[2.3378,48.8553],[2.3368,48.8578],[2.3270,48.8601],[2.3250,48.855],[2.3275,48.8512],[2.3325,48.8487],[2.3380,48.849]]],
    // The esplanade of the Invalides.
    [1704,2000,'#c4b78e',[[2.3117,48.8571],[2.3137,48.8570],[2.3141,48.8603],[2.3121,48.8604]]]
  ],
  // Quays of stone: since when, from where to where along the shore. Without a second point the whole shore of an island. The years are rounded.
  quays:[[1600,[2.3228,48.8633],[2.3424,48.8587]],[1369,[2.3426,48.8586],[2.3466,48.8573]],[1643,[2.3468,48.8572],[2.3488,48.8566]],[1675,[2.3490,48.8565],[2.3510,48.8559]],
    [1611,[2.3413,48.8574],[2.3466,48.8566]],[1643,[2.3413,48.8567],[2.3447,48.8547]],[1650,[2.3563,48.8509]],[1670,[2.3305,48.8593],[2.3400,48.8567]],[1313,[2.3406,48.8566],[2.3440,48.8541]],[1720,[2.3195,48.8627],[2.3297,48.8596]]],
  // The houses around this square, the Place Dauphine, are of brick and stone.
  brick:[[2.34196,48.85676],[2.34300,48.85655],[2.34283,48.85625]],
  walls:{default:[8,null,'limestone',70],'Wall of the Farmers-General':[3.3,null,'limestone',0]},
  table:[2.3468,48.8557,500,230],
  sights:[
    [['Whole city','Ganze Stadt'],2.3415,48.8570,6900,-3,,.82],
    [['Île de la Cité','Île de la Cité'],2.3470,48.8553,900,40],
    [['Notre-Dame','Notre-Dame'],2.3497,48.8530,420,75],
    [['Louvre and Tuileries','Louvre und Tuilerien'],2.3335,48.8617,1250,20],
    [['Pont Neuf','Pont Neuf'],2.3415,48.8572,480,110],
    [['Place Vendôme','Place Vendôme'],2.32944,48.86747,520,20,1702],
    [['Champs-Élysées','Champs-Élysées'],2.3165,48.8665,1500,-70,1670],
    [['Invalides','Invalides'],2.3127,48.8558,900,15,1676],
    [['Luxembourg','Luxembourg'],2.3370,48.8472,800,0,1625],
    [['Val-de-Grâce','Val-de-Grâce'],2.3420,48.8404,480,60,1667],
    [['Place Royale (des Vosges)','Place Royale (des Vosges)'],2.36549,48.8556,520,20,1612],
    [['Bastille','Bastille'],2.3692,48.8531,480,-50],
    [['Les Halles','Les Halles'],2.3465,48.8622,560,30],
    [['Salpêtrière','Salpêtrière'],2.3643,48.8389,700,-20,1656],
    [['Montmartre','Montmartre'],2.3412,48.8862,900,170]
  ],
  periods:[[1615,['Henri IV and Marie de Médicis','Heinrich IV. und Maria von Medici']],[1650,['Mazarin','Mazarin']],[1700,['Louis XIV','Ludwig XIV.']],[1750,['Louis XV','Ludwig XV.']],[1789,['Revolution','Revolution']]],
  models:{
    'Notre-Dame':['notredame',69,known.notredame,{at:[2.34991,48.85297]}],
    'Sainte-Chapelle':['chapelle',42],
    'Palais de la Cité':['cite',48],
    'Saint-Germain-des-Prés':['church',44,null,parish(99,[[-.42,0,.3,1,'spire']],{ridge:24})],
    'Saint-Pierre de Montmartre':['church',22,null,parish(95,[[-.4,.3,.25,1,'spire']],{ridge:16})],
    'Saint-Martin-des-Champs':['church',28,null,parish(112,[[.1,.4,.2,1,'spire']],{ridge:21})],
    'Saint-Julien-le-Pauvre':['church',15,null,parish(121,[],{ridge:15})],
    'Saint-Séverin':['church',52,null,parish(110,[[-.4,-.34,.2,1,'spire']],{ridge:26})],
    'Saint-Germain-l’Auxerrois':['church',40,null,parish(103,[[.05,.36,.18,1,'flat']],{ridge:24})],
    'Collège des Bernardins':['palace',17,null,tile],
    'Saint-Merri':['church',34,null,parish(116,[[-.42,-.36,.18,1,'flat']],{ridge:25})],
    'Saint-Gervais':['church',57,null,parish(124,[[.08,.36,.18,1,'flat']],{ridge:40,front:[9.5,[17,14.5,11],1621]})],
    'Saint-Nicolas-des-Champs':['church',36,null,parish(112,[[-.42,.34,.18,1,'flat']],{ridge:25})],
    'Saint-Médard':['church',30,null,parish(68,[[-.4,.36,.2,1,'spire']],{ridge:20})],
    'Saint-Laurent':['church',32,null,parish(95,[[-.1,.38,.18,1,'flat']],{ridge:24})],
    'Saint-Eustache':['church',48,null,parish(98,[],{ridge:42,buttress:true,spire:[.1,58]})],
    'Saint-Étienne-du-Mont':['church',56,null,parish(104,[[-.36,-.36,.17,1,'dome']],{ridge:36,front:[9.5,[14,9,7],1622]})],
    'Samaritaine':['samaritaine',28],
    'Tour Saint-Jacques':['tower',54,known.jacques],
    'Hôtel de Cluny and Roman baths':['palace',17],'Hôtel de Sens':['palace',18],'Hôtel Carnavalet':['palace',15],'Hôtel de Sully':['palace',17],'Hôtel de Soubise':['palace',18],
    'Cordeliers':['palace',19,null,tile],'Luxembourg Palace':['luxembourg',30],'Palais-Royal':['palace',20,null,{more:'royal'}],'Louvre':['louvre',44],'Tuileries Palace':['tuileries',36],
    'Saint-Paul-Saint-Louis':['church',59,null,parish(203,[],{ridge:34,front:[11.5,[17,14.5,9]],dome:[2.36117,48.85458,8.6,59]})],
    'Carmes':['church',38,null,parish(173,[],{ridge:20,dome:[2.33272,48.84858,6,38]})],
    'Saint-Sulpice':['church',71,null,parish(83,[[-.46,-.38,.24,.94,'flat',1749],[-.46,.38,.24,1,'flat',1749]],{ridge:42,round:true})],
    'Saint-Roch':['church',31,null,parish(36,[],{ridge:31,round:true,front:[11,[14,10],1739]})],'Saint-Thomas-d’Aquin':['church',24,null,parish(34,[],{ridge:24,round:true})],
    'Val-de-Grâce':['church',62,null,parish(113,[],{ridge:29,front:[10.5,[15,10]],dome:[2.34196,48.84057,10.8,62]})],
    'Salpêtrière':['domed',45,null,{dome:[2.36414,48.83894,12,45]}],
    'Collège des Quatre-Nations (Institut)':['palace',44,null,{ridge:18,more:'institute',dome:[2.33707,48.85735,9,44]}],
    'Observatory':['block',27],'Gallows of Montfaucon':['block',11],
    'Invalides':['palace',101,known.invalides,{ridge:20,dome:[2.31257,48.85506,14,101],block:[27,33],more:'invalides'}],
    'Abbey of Sainte-Geneviève':['church',45,null,parish(115,[[-.1,.42,.25,1,'spire']],{ridge:22})],
    'Abbey of Saint-Victor':['church',40,null,parish(115,[[-.4,0,.3,1,'spire']],{ridge:22})],
    'Jacobins (Saint-Jacques)':['church',24,null,parish(115,[],{ridge:20,spire:[0,34]})],
    'Hôtel de Ville':['hotelville',42],
    'Bastille':['bastille',24,known.bastille],'Temple':['keep',48],'Grand Châtelet':['chatelet',26],'Petit Châtelet':['block',20],
    'Abbaye prison':['palace',16],'La Force prison':['palace',14],
    'Porte Saint-Denis':['arch',24],'Porte Saint-Martin':['arch3',17],
    'Halle au Blé':['rotunda',30],'Mint':['palace',24],'Hôtel de la Marine':['palace',24],'Rotonde de la Villette':['rotunda',22],
    'Jacobin Club':['palace',12],'Salle du Manège (National Assembly)':['palace',12],
    'Palais Bourbon (National Assembly)':['palace',17],'Élysée':['palace',17],'Hôtel de Salm':['palace',16],'Odéon':['palace',22],
    'Pavilions of the Place Royale':['royale',18,null,{rider:1639,ride:180}],'Hôtels of the Place Vendôme':['vendome',23,null,{at:[2.32944,48.86747],rider:1699,ride:200,tall:14}],
    'Halle of the Foire Saint-Germain':['palace',18,null,tile],'Hôtel-Dieu':['palace',19,null,tile],'Arsenal':['palace',14],
    'Hôpital Saint-Louis':['palace',17],'Hospital of the Salpêtrière':['palace',19],'Convent of the Val-de-Grâce':['palace',19],'Sorbonne':['palace',18],
    'Chapel of the Sorbonne':['church',51,null,parish(115,[],{ridge:25,front:[9.5,[12.5,9]],dome:[2.34322,48.84842,7.6,51]})],
    'Port-Royal':['church',22,null,parish(100,[],{ridge:20,spire:[0,28]})],'Gobelins':['palace',14],'École militaire':['palace',22],
    'Abbey of Montmartre':['palace',14],'Priory of Saint-Martin-des-Champs':['palace',16],'Abbey of Saint-Germain':['palace',16],'Saint-Lazare':['palace',16],'Charterhouse':['palace',9]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Streets, river and landmarks</b> stand on the lines of the city plan. In the old city and most quarters around it, streets and houses follow the plans that Philibert Vasserot drew of every block from 1810 to 1836, long before Haussmann’s boulevards. Walls, squares and buildings that are gone were placed after old plans, to about 30 metres. The Louvre, the Luxembourg, the Invalides, Notre-Dame, the Sainte-Chapelle and the large churches have the widths and heights that the laser survey of today measured, where the old building still stands. The Tuileries, the old town hall, the palace on the island before the fire of 1776 and the pump of the Pont Neuf are gone; they follow old plans and views and are simplified. Windows, dormers, chimneys and statues follow what was usual, not a survey. Parts of the Louvre stood without a roof until 1755, but are shown roofed. The years of the quays are rounded.</p>
    <p><b>Houses</b> of the old city stand on the ground plans of that survey, simplified to rectangles. About a thousand of them still stand and have their measured height. Of the others, the year, the height and the look are derived from the quarter, the width of the plot and the building rules of 1607 and 1667. In the outer quarters, houses are invented along the streets. The button “Which houses are known?” shows each group in its own colour.</p>
    <p><b>Light:</b> the position of the sun is that of a day in May. How many windows and street lanterns are lit is invented; Paris had lanterns from 1667.</p>
    <p><b>Trees and fields are invented.</b> They show how far the city reached, not single trees or fields. People in the streets and the wear on walls and ground are invented too. Carts, carriages, market stalls and awnings, and the boats on the river, are invented too; they only follow the customs of the time.</p>
    <p><b>Ground:</b> today’s surface without buildings, with cuttings and quays smoothed away.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Straßen, Fluss und Wahrzeichen</b> stehen auf den Linien des Stadtplans. In der alten Stadt und den meisten Vierteln ringsum folgen Straßen und Häuser den Plänen, die Philibert Vasserot von 1810 bis 1836 von jedem Block zeichnete, lange vor Haussmanns Boulevards. Verschwundene Mauern, Plätze und Gebäude sind nach alten Plänen auf etwa 30 Meter genau platziert. Louvre, Palais du Luxembourg, Invalidendom, Notre-Dame, Sainte-Chapelle und die großen Kirchen haben die Breiten und Höhen der heutigen Laservermessung, soweit der alte Bau noch steht. Die Tuilerien, das alte Rathaus, der Palast auf der Insel vor dem Brand von 1776 und das Pumpwerk am Pont Neuf sind verschwunden; sie folgen alten Plänen und Ansichten und sind vereinfacht. Fenster, Gauben, Schornsteine und Statuen folgen dem, was üblich war, nicht einer Aufnahme. Teile des Louvre standen bis 1755 ohne Dach, sind hier aber gedeckt. Die Jahre der Uferstraßen sind gerundet.</p>
    <p><b>Häuser</b> der alten Stadt stehen auf den Grundrissen dieser Aufnahme, vereinfacht zu Rechtecken. Etwa tausend von ihnen stehen noch und haben ihre gemessene Höhe. Bei den anderen sind Jahr, Höhe und Aussehen aus dem Viertel, der Breite des Grundstücks und den Bauvorschriften von 1607 und 1667 abgeleitet. In den äußeren Vierteln sind die Häuser entlang der Straßen erfunden. Der Knopf „Welche Häuser sind belegt?“ zeigt jede Gruppe in einer eigenen Farbe.</p>
    <p><b>Licht:</b> Der Sonnenstand ist der eines Tages im Mai. Wie viele Fenster und Laternen leuchten, ist erfunden; Laternen hatte Paris ab 1667.</p>
    <p><b>Bäume und Felder sind erfunden.</b> Sie zeigen, wie weit die Stadt reichte, nicht einzelne Bäume oder Felder. Auch Menschen auf den Straßen und die Spuren des Alters an Wänden und Boden sind erfunden. Auch Fuhrwerke, Kutschen, Marktstände und Markisen sowie die Boote auf dem Fluss sind erfunden; sie folgen nur dem Brauch der Zeit.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne Gebäude, Einschnitte und Uferdämme sind geglättet.</p>`],
  sources:[['ALPAGE, Vasserot 1810–1836 (ODbL)','https://purl.stanford.edu/kk239hv5615'],['IGN, RGE ALTI, LiDAR HD, BD TOPO (Licence Ouverte 2.0)','https://www.data.gouv.fr/datasets/rge-alti']]
}
