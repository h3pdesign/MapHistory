import {flensburg} from './flensburgModels.js'
import {flensburgHouse} from './flensburgHouses.js'
import {inside} from './cityModel.js'
import {elbeGround} from './elbe.js'

// Flensburg from the last great years of the Baltic trade to 1939; it opens around 1900. See src/rome3d.js, src/paris3d.js and
// src/dresden3d.js for what each entry means. `standing`: the houses stand on the outlines of today, see outlines() in
// scripts/cityhouses.py. The fjord has an outline for each state of the harbour, see data/plans/flensburg-town.txt.
const known={
  nikolai:['Büchertürme','https://buechertuerme.de/flensburg-sankt-nikolai-kirche/'],
  duburg:['Lex.dk: Duborg Slot','https://lex.dk/Duborg_Slot'],
  trade:['Flensburger Förde: Rum & Zucker Meile','https://www.flensburger-foerde.de/fileadmin/content/images/subpages/natur-und-sport/rum-und-zucker-meile-flensburg.pdf'],
  harbour:['Hafenspitze, Kapitänsweg','https://www.bbb-tourguide.eu/poi/kapitaensweg-station-5-hafenspitze'],
  ships:['Thomas Overdick, University of Hamburg','https://www.kulturwissenschaften.uni-hamburg.de/vk/forschung/publikationen/vokus/vokus200902/media/overdick-vokus2009-2.pdf'],
  orphans:['The Historical Marker Database','https://www.hmdb.org/m.asp?m=124135'],
  photos:['Photochroms of about 1895, Library of Congress','https://www.loc.gov/pictures/related/?fi=subject&q=Germany--Flensburg'],
  view:['Braun and Hogenberg: Flensburg, 1588','https://www.davidrumsey.com/']
}
// The quays: first year, where they begin and end, and the height of their edge. On the west side from the Nordertor suburb round the tip of
// the harbour, later also on the east side.
const quays=[[1600,[9.4340,54.7952],[9.4378,54.7882],2.3],[1884,[9.4378,54.7882],[9.4385,54.7950],2.3]]
const brick={tint:[.6,.415,.345]}
export const flensburg3d={
  id:'flensburg',name:['Flensburg','Flensburg'],span:[1600,1939],usual:1900,shapes:flensburg,town:true,timed:true,standing:true,fields:true,hedges:true,labels:'light',
  ground:{file:'plans/flensburg.dem',west:9.410,south:54.768,east:9.464,north:54.820,nx:248,ny:414,far:{cells:48,reach:130}},
  quays,quiet:[[9.438,54.78855,30],[9.43555,54.78885,18]],bankWidth:.4,river:1,water:'Flensburg Fjord',waterName:['Flensburg Fjord','Flensburger Förde'],waterAt:[9.4362,54.7955],beyond:'plans/flensburg-river',heart:[9.4335,54.7885],country:'#93a565',haze:'#d3dce0',fog:[6500,32000],
  bridges:'^-$',gates:/^-$/,houses:()=>({kind:'northern'}),house:flensburgHouse,clear:[],
  hour:8.75,windows:.42,lamps:year=>year<1750?0:year<1854?.35:.85,
  // The town file has these with their outline, their years or their own name.
  moved:['Nordertor|1595','Kompagnietor|1604','Duborg Castle|1411','Old watertower of Flensburg|1902'],
  walls:{default:[5,null,'brickwork',0]},common:{a:['none',0],k:['none',0],n:['none',0],o:['none',0],x:['house',11],b:['house',10,null,brick],s:['house',14],t:['parish',22,null,{ridge:14,tint:[.6,.415,.345]}],f:['none',0]},roofed:['house'],
  known:[
    ['#2f7d6b','outline of today, height surveyed','heutiger Umriss, Höhe vermessen'],
    ['#3f74b5','outline of today, height estimated','heutiger Umriss, Höhe geschätzt'],
    ['#d79a2b','lower house that stood there before: outline of today, the rest invented','niedrigeres Haus davor: heutiger Umriss, sonst erfunden'],
    ['#b5543c','ground of today’s shops and car parks: houses invented','heute Geschäfte und Parkhäuser: Häuser erfunden']
  ],
  // The streets and yards of the old town, the quays, and the squares where the basin was filled.
  paved:[
    [1600,1939,'#a59d8e',[[9.4319,54.7958],[9.4300,54.7958],[9.4301,54.7925],[9.4304,54.7900],[9.4316,54.7872],[9.4333,54.7845],[9.4343,54.7824],[9.4358,54.7815],[9.4390,54.7823],[9.4392,54.7835],[9.4387,54.7845],[9.4381,54.7862],[9.4352,54.7894],[9.4349,54.7920],[9.4344,54.7940],[9.4330,54.7956]]],
    [1600,1939,'#a59d8e',[[9.4392,54.7826],[9.4430,54.7826],[9.4438,54.7838],[9.4420,54.7857],[9.4405,54.7874],[9.4394,54.7890],[9.4390,54.7868]]],
    [1884,1939,'#9f9789',[[9.4376,54.7862],[9.4385,54.7842],[9.4394,54.7836],[9.4394,54.7880],[9.4386,54.7895],[9.4385,54.7925],[9.4384,54.7955],[9.4370,54.7955],[9.4370,54.7900],[9.4355,54.7893]]],
    [1901,1939,'#9f9789',[[9.4302,54.8045],[9.4372,54.8045],[9.4385,54.8105],[9.4320,54.8110]]],
    [1923,1939,'#9f9789',[[9.4370,54.7955],[9.4386,54.7960],[9.4400,54.7990],[9.4412,54.8045],[9.4395,54.8055],[9.4368,54.8000]]]
  ],
  table:[9.4345,54.7893,480,102],
  sights:[
    [['Whole town and fjord','Ganze Stadt und Förde'],9.4348,54.7900,2300,352,,.98],
    [['Harbour from the east shore','Hafen vom Ostufer'],9.4348,54.7893,380,262,,1.3],
    [['Along the fjord to the town','Über die Förde zur Stadt'],9.4352,54.7912,900,190,,1.18],
    [['Nordertor','Nordertor'],9.43017,54.79554,150,152,,1.2],
    [['Kompagnietor and Schiffbrücke','Kompagnietor und Schiffbrücke'],9.4337,54.7902,230,275,1604,1.2],
    [['St Mary’s and North Market','St. Marien und Nordermarkt'],9.4322,54.7896,330,330,,1.12],
    [['St Nicholas and South Market','St. Nikolai und Südermarkt'],9.4358,54.7831,360,20,,1.14],
    [['St John’s, the oldest quarter','St. Johannis, das älteste Viertel'],9.4407,54.7836,330,310,,1.1],
    [['Yards of the merchants','Kaufmannshöfe'],9.4346,54.7866,330,280,,.95],
    [['Duburg Castle','Duburg'],9.4267,54.7928,330,290,1600,1.1],
    [['English Bridge and first railway','Englische Brücke und erste Eisenbahn'],9.4380,54.7876,430,200,1855,1.12],
    [['Town station and hotel','Stadtbahnhof und Hotel'],9.4372,54.7866,380,185,1890,1.12],
    [['Museum hill','Museumsberg'],9.4316,54.7862,360,262,1903,1.12],
    [['Shipyard','Werft'],9.4352,54.8084,480,60,1901,1.1],
    [['Naval School Mürwik','Marineschule Mürwik'],9.4590,54.8152,560,75,1910,1.14],
    [['Station of 1927','Bahnhof von 1927'],9.4368,54.7748,330,205,1927,1.1]
  ],
  periods:[[1605,['Port of the Baltic trade','Hafen des Ostseehandels']],[1780,['Rum, sugar and the West Indies','Rum, Zucker und Westindien']],[1860,['The first railway','Die erste Eisenbahn']],[1900,['Around 1900','Um 1900']],[1930,['The 1930s','Die 1930er Jahre']]],
  models:{
    'St. Nicholas':['nikolai',90,known.nikolai,{turn:68.9,at:[9.43565,54.783182]}],
    'St. Mary':['marien',64,null,{turn:83.2,at:[9.432105,54.789874]}],
    'St. John':['johannis',31,null,{turn:72.4,at:[9.440813,54.783549]}],
    'Church of the Holy Spirit':['heiliggeist',26,null,{turn:73.2,at:[9.432443,54.787692]}],
    'Nordertor':['nordertor',18,null,{turn:325.4,at:[9.430168,54.795541]}],
    'Kompagnietor':['kompagnietor',18,null,{turn:178.7,at:[9.433557,54.790205]}],
    'Schrangen':['schrangen',13,null,{turn:159.5,at:[9.432004,54.789461]}],
    'Duburg Castle':['duburg',36,null,{turn:75,at:[9.426642,54.792756]}],
    'Flensborghus':['flensborghus',16,null,{turn:177,at:[9.431493,54.79319]}],
    'West India Warehouse':['store',17,null,{turn:63,at:[9.433843,54.787693],l:13,w:5.5}],
    'Customs warehouse, today Shipping Museum':['customs',16,null,{turn:172.2,at:[9.433161,54.793054]}],
    'Harbour crane':['crane',15,null,{turn:80,at:[9.43395,54.79085]}],
    'First railway station':['station',12,null,{turn:340,at:[9.4379,54.7862],kind:'first'}],
    'Town station':['station',30,null,{turn:340,at:[9.4377,54.786],kind:'town'}],
    'Flensburg station':['station',21,null,{turn:108.9,at:[9.436625,54.774669],kind:'new'}],
    'English Bridge':['pier',2,null,{turn:2,at:[9.438,54.78855],l:257,shade:false}],
    'Hotel Flensburger Hof':['hotel',27,null,{turn:137,at:[9.4359,54.78775]}],
    'Old Post Office':['public',19,null,{turn:72,at:[9.436144,54.786835],l:23,w:8,wings:[[-23,-9,-20,-7,.9]],gables:[-14,14]}],
    'Town Theatre':['theatre',22,null,{turn:342.4,at:[9.43302,54.786314]}],
    'Heinrich-Sauermann-Haus':['public',24,null,{turn:161.6,at:[9.431741,54.785733],l:30,w:10,rows:3,gables:[-21,0,21]}],
    'Hans-Christiansen-Haus':['public',17,null,{turn:140,at:[9.430909,54.786444],l:25,w:8,wings:[[-25,-11,-24,-7]],gables:[0]}],
    'Duborg School (Danish)':['public',24,null,{turn:3,at:[9.429442,54.793397],l:24,w:9,rise:8,roof:'tile',wings:[[-24,-10,-19,-8,.9]],glass:null}],
    'Naval School Mürwik':['naval',62,null,{turn:200,at:[9.459576,54.815281],shade:false}],
    'Old watertower of Flensburg':['watertower',34,null,{turn:0,at:[9.42281,54.78419]}],
    'Bergmühle':['mill',22,null,{turn:235,at:[9.41938,54.801766]}],
    'St John\'s Mill':['mill',22,null,{turn:250,at:[9.44944,54.781796]}],
    'Windmill on the castle hill':['mill',20,null,{turn:240,at:[9.4256,54.794]}],
    'Steamer landing':['landing',15,null,{turn:137,at:[9.43555,54.78885],base:1.6,shade:false}],
    'Flensburg shipyard':['yard',42,null,{turn:85,at:[9.4355,54.8086],shade:false}],
    'Merchant ships':['ships',22,known.ships,{age:0,base:1,shade:false}],'West Indiamen and coasters':['ships',30,known.trade,{age:1,base:1,shade:false}],'Steamers and schooners':['ships',24,known.photos,{age:2,base:1,shade:false}],
    'Saint Peter Church':['parish',42,null,{turn:.1,at:[9.4215,54.800761],round:true,ridge:18,tint:[.6,.415,.345],roof:'tile',towers:[[-15,0,4,42,'cap']]}],
    'St. Jürgen-Kirche':['parish',46,null,{turn:86.7,at:[9.441607,54.791064],ridge:16,tint:[.6,.415,.345],roof:'tile',towers:[[13,6,3.2,46,'spire']]}],
    'Diako church':['parish',24,null,{turn:91.8,at:[9.427056,54.789444],ridge:13,tint:[.6,.415,.345],roof:'slate',towers:[[-11,0,1.6,24,'spire']]}],
    'Schmerzhafte Mutter St. Maria-Kirche':['parish',34,null,{turn:351,at:[9.431343,54.787559],ridge:15,tint:[.6,.415,.345],roof:'slate',towers:[[-13,0,2.8,34,'spire']]}],
    'Goods sheds':['house',7,null,brick],'Franciscan Friary':['none',0],'Hübsch-Speicher':['house',14,null,brick],'Schwarzer Walfisch':['house',7,null,{tint:'plaster'}],'Silberquell':['house',7,null,{tint:'plaster'}],'Piet Henningsen':['house',8,null,{tint:'plaster'}],
    'Logenhaus':['house',12,null,brick],'Burg Schöneck':['house',12,null,brick],'Feierabendheim Pniel':['house',13,null,brick],'Militärgerichtsgebäude':['house',10,null,brick],'St. Knudsborg':['house',9,null,{tint:'plaster'}]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Streets, houses and landmarks</b> stand on the lines of today. Flensburg came through the Second World War with little damage, so the main street from the South Market to the Nordertor and the yards behind it have mostly kept their form. Only some houses have a surveyed height, the others an estimated one. When each house was built is a guess within the years in which its quarter grew; in the old town most plots carry a lower house first. The button “Which houses are known?” colours each house by this.</p>
    <p><b>The great buildings</b> are drawn by hand after the view of 1588 by Braun and Hogenberg, photographs of about 1895 and today’s outlines. They are simplified, and their heights are estimated, except the tower of St Nicholas.</p>
    <p><b>Duburg Castle</b> stood on the hill from 1411, was left in 1703 and pulled down from 1719. Its place is known, its form here follows small old views and is a free drawing.</p>
    <p><b>Harbour:</b> its tip once reached to the foot of St John’s. It silted up and was filled in; the last part of the eastern basin was filled after 1883. The steps between are estimated, and so are the Great Mill Pond and the shore where the shipyard and the eastern harbour lie today.</p>
    <p><b>Invented:</b> the houses where shops and car parks stand today, the ships and goods, cranes, wagons and lamps on the quay, gardens, hedges, trees, fields and people. The line of the quays is that of the shore; the years in which they turned from timber to stone are estimated. Left out are most sugar works and rum houses, which cannot be told from other yards from outside.</p>
    <p><b>The West Indies trade</b> from 1755 on made Flensburg rich with sugar and rum from the Danish islands of the Caribbean, where enslaved Africans worked the fields.</p>
    <p><b>Ground:</b> today’s surface without buildings, measured from space, good to a few metres.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Straßen, Häuser und Wahrzeichen</b> stehen auf den heutigen Linien. Flensburg überstand den Zweiten Weltkrieg mit wenig Schäden; die Hauptstraße vom Südermarkt zum Nordertor und die Höfe dahinter haben ihre Form deshalb weitgehend behalten. Nur einige Häuser haben eine vermessene Höhe, die anderen eine geschätzte. Wann jedes einzelne entstand, ist geraten, innerhalb der Jahre, in denen sein Viertel wuchs; in der Altstadt steht auf den meisten Grundstücken zuerst ein niedrigeres Haus. Der Knopf „Welche Häuser sind belegt?“ färbt jedes Haus danach.</p>
    <p><b>Die großen Bauten</b> sind von Hand gezeichnet, nach der Ansicht von 1588 bei Braun und Hogenberg, Fotografien von etwa 1895 und den heutigen Umrissen. Sie sind vereinfacht, ihre Höhen geschätzt, außer beim Turm von St. Nikolai.</p>
    <p><b>Die Duburg</b> stand seit 1411 auf dem Berg, wurde 1703 verlassen und ab 1719 abgebrochen. Ihr Ort ist bekannt, ihre Form folgt hier kleinen alten Ansichten und ist frei gezeichnet.</p>
    <p><b>Hafen:</b> Seine Spitze reichte einst bis an den Fuß von St. Johannis. Sie verlandete und wurde zugeschüttet, der letzte Teil des östlichen Beckens nach 1883. Die Schritte dazwischen sind geschätzt, ebenso der Große Mühlenteich und das Ufer, wo heute Werft und Osthafen liegen.</p>
    <p><b>Erfunden</b> sind die Häuser, wo heute Geschäfte und Parkhäuser stehen, Schiffe und Waren, Kräne, Waggons und Laternen am Kai, Gärten, Hecken, Bäume, Felder und Menschen. Die Kais folgen der Uferlinie; wann sie von Holz zu Stein wurden, ist geschätzt. Die meisten Zuckerhäuser und Rumhäuser fehlen, denn von außen sind sie von anderen Höfen nicht zu unterscheiden.</p>
    <p><b>Der Westindienhandel</b> ab 1755 machte Flensburg reich, mit Zucker und Rum von den dänischen Inseln der Karibik, auf deren Feldern versklavte Afrikaner arbeiteten.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne Gebäude, aus dem All vermessen, auf einige Meter genau.</p>`],
  sources:[['Overture Maps, OpenStreetMap (ODbL)','https://docs.overturemaps.org/attribution/'],['Copernicus DEM GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],known.view,known.photos,known.harbour,known.ships,known.trade,known.duburg,known.orphans,known.nikolai],
  form(o){
    const {heights,nx,ny,dx,dz,x1,z1,river}=o
    // Where the fjord still ran, the ground of today lies too high.
    for(const {ring} of river.parts){
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),i0=Math.max(0,Math.floor((Math.min(...xs)+x1)/dx)),i1=Math.min(nx-1,Math.ceil((Math.max(...xs)+x1)/dx)),j0=Math.max(0,Math.floor((Math.min(...zs)+z1)/dz)),j1=Math.min(ny-1,Math.ceil((Math.max(...zs)+z1)/dz))
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(heights[j*nx+i]<12&&inside(ring,i*dx-x1,j*dz-z1))heights[j*nx+i]=1
    }
    return elbeGround(o,{level:1,quays})
  }
}
