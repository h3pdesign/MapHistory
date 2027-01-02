import {greek} from './greekModels.js'
import {acropolis,form,origin} from './acropolis.js'

// The 3D view of ancient Athens, built like that of Rome: see src/rome3d.js for what each entry means. The outlines and
// years come from data/plans/athens.txt, the ground from scripts/city3d.py, the Greek models from src/greekModels.js.
//   models  English name in the plan: [model, height in metres, source of the height, more for the model]
//           base  height of its floor above the sea, for what lies in a slope
//           keep  true if the ground stays as it is, on the Acropolis
const RE=['Pauly-Wissowa','https://de.wikisource.org/wiki/RE:Athenai_1a'],known={
  walls:['Ancient Athens 3D','https://ancientathens3d.com/keramikos-tichi/'],
  winds:['World History Encyclopedia','https://www.worldhistory.org/article/1044/tower-of-the-winds'],
  arch:['Ancient History Sites','https://www.ancient-history-sites.com/sites/arch-of-hadrian/'],
  herodes:['Ancient History Sites','https://www.ancient-history-sites.com/sites/odeon-of-herodes-atticus/']
}
const wall=[9,known.walls,'plaster',52],wood='#b5b184',rock='#b9a982',square='#d8caa6'
export const athens3d={
  id:'athens',name:['Athens','Athen'],
  // Markets on the open ground of the Agora and on the Roman market, and trees in the place of the planes that Kimon had planted there; where each stands is free.
  fairs:[[-520,500,23.7236,37.9757,34],[-520,500,23.7231,37.9747,22],[-11,500,23.7264,37.97465,26]],planted:[[-470,400,23.7228,37.9752,62,26]],span:[-600,600],usual:-410,shapes:{...greek,...acropolis},form,
  // far: the grid of the country around, 24 cells over the fine ground and 100 more on every side.
  ground:{file:'plans/athens.dem',west:23.698,south:37.955,east:23.752,north:37.997,nx:394,ny:390,far:{cells:24,reach:100}},
  // Late in the afternoon the columns throw long shadows. There were no street lamps, and little light behind the windows.
  hour:17,windows:.14,
  heart:[23.7262,37.9738],country:'#b3b07f',fog:[6500,22000],
  // Brooks, by their width in metres.
  streams:{Ilissos:6,Eridanos:2.5},
  groves:/^Academy$/,
  gates:/Gate$|^Dipylon above/,squareGates:true,
  table:[23.7256,37.9722,340,235],
  sights:[
    [['Whole city','Ganze Stadt'],23.7258,37.9733,2050,25,,1.1],
    [['Acropolis','Akropolis'],23.7257,37.97165,300,42,,1.22],
    [['Parthenon','Parthenon'],23.7266,37.9715,230,125,-447],
    [['Propylaia','Propyläen'],23.7252,37.9717,190,75,-437],
    [['Erechtheion','Erechtheion'],23.72645,37.9721,120,-35,-421],
    [['Theatre of Dionysus','Dionysostheater'],23.7277,37.9705,330,-20,-500],
    [['Agora','Agora'],23.7229,37.9752,480,150],
    [['Hephaisteion','Hephaisteion'],23.7214,37.9756,200,-60,-449],
    [['Pnyx and hills','Pnyx und Hügel'],23.7203,37.9712,900,75],
    [['Long Walls and the sea','Lange Mauern und Meer'],23.7165,37.9712,900,236,-458,1.4],
    [['Dipylon','Dipylon'],23.7190,37.9783,380,130,-479],
    [['Roman Agora','Römische Agora'],23.7264,37.9747,420,190,-11],
    [['Library of Hadrian','Hadriansbibliothek'],23.7262,37.9756,330,80,132],
    [['Olympieion','Olympieion'],23.7330,37.9695,480,-40,-174],
    [['Odeion of Herodes','Odeion des Herodes'],23.7246,37.9707,300,15,161],
    [['Stadium','Stadion'],23.7408,37.9685,640,150,-330],
    [['Academy','Akademie'],23.7080,37.9915,800,-20,-550]
  ],
  periods:[[-550,['Peisistratos','Peisistratos']],[-478,['After the Persians','Nach den Persern']],[-410,['After Perikles','Nach Perikles']],[-320,['Lykourgos','Lykurg']],[-120,['Hellenistic','Hellenismus']],[14,['Augustus','Augustus']],[165,['After Hadrian','Nach Hadrian']],[290,['After the Herulians','Nach den Herulern']],[500,['Late antiquity','Spätantike']]],
  walls:{default:wall,'Late Roman inner wall':[8,null,'stone',40]},
  // Low houses around yards. After the raid of the Herulians in 267 much of the city lay empty.
  houses:year=>({kind:'greek',share:year<-508?.6:year<-479?.75:year<-86?.95:year<=267?.9:year<=396?.45:.55,tall:far=>year<-479?4.6:Math.max(4.6,6.6-far/900)}),
  clear:[
    // The rock of the Acropolis, the Areopagus, and the tops of the western hills.
    [-5000,null,rock,[[23.7241,37.9719],[23.7248,37.9725],[23.7262,37.9727],[23.7277,37.9725],[23.7287,37.9719],[23.7287,37.9711],[23.7273,37.9710],[23.7255,37.9709],[23.7243,37.9713]]],
    [-5000,null,rock,[[23.7225,37.9721],[23.7231,37.9727],[23.7240,37.9727],[23.7241,37.9722],[23.7232,37.9718]]],
    [-5000,null,wood,[[23.7241,37.9709],[23.7255,37.9708],[23.7273,37.9709],[23.7291,37.9709],[23.7290,37.9699],[23.7272,37.9699],[23.7240,37.9702]],60],
    [-5000,null,wood,[[23.7182,37.9710],[23.7196,37.9707],[23.7206,37.9714],[23.7206,37.9724],[23.7190,37.9728],[23.7180,37.9723]],60],
    [-5000,null,rock,[[23.7178,37.9727],[23.7189,37.9728],[23.7190,37.9735],[23.7180,37.9736]]],
    [-5000,null,wood,[[23.7196,37.9671],[23.7213,37.9667],[23.7228,37.9675],[23.7219,37.9687],[23.7203,37.9689]],110],
    [-5000,null,rock,[[23.7414,37.9818],[23.7430,37.9829],[23.7452,37.9822],[23.7447,37.9810],[23.7425,37.9808]]],
    // The Agora with the low hill of the Hephaisteion.
    [-600,null,square,[[23.7219,37.9740],[23.7241,37.9737],[23.7243,37.9756],[23.7233,37.9766],[23.7219,37.9765]]],
    [-5000,null,wood,[[23.7206,37.9750],[23.7218,37.9749],[23.7219,37.9762],[23.7207,37.9762]],45],
    [-550,null,square,[[23.7320,37.9687],[23.7342,37.9687],[23.7342,37.9701],[23.7320,37.9701]]]
  ],
  models:{
    'Acropolis':['acropolis',0,null,{at:origin,keep:true}],
    'Parthenon':['parthenon',19.5,null,{at:origin,base:155,keep:true}],
    'Older temple (Hekatompedon)':['temple',14,null,{cols:[6,13],front:80,base:154.5,keep:true}],
    'Old Temple of Athena':['opisthodomos',13,null,{at:origin,base:153,keep:true}],
    'Erechtheion':['erechtheion',12,null,{at:origin,base:152,keep:true}],'Propylaia':['propylaia',18,null,{at:origin,base:144.9,keep:true}],
    'Temple of Athena Nike':['nike',7,null,{at:origin,base:143.8,keep:true}],
    'Bronze Athena (Promachos)':['promachos',11,null,{base:149.4,keep:true}],
    'House of the Arrhephoroi':['hall',6,null,{base:151,keep:true}],'Chalkotheke':['store',7.5,null,{at:origin,base:150.9,keep:true}],
    'Sanctuary of Zeus Polieus':['enclosure',5.5,null,{wall:2,front:80,inner:[4,0,8,5],altar:-7,base:154,keep:true}],
    'Sanctuary of Artemis Brauronia':['enclosure',2.4,null,{base:148.5,keep:true}],
    'Temple of Roma and Augustus':['round',9,null,{base:155,keep:true}],
    'Monument of Eumenes and Agrippa':['monument',12],'Beulé Gate':['towers',9,null,{front:260}],
    'Theatre of Dionysus':['theatre',27,null,{at:[23.727693,37.970522],turn:-14,r:60,r0:12.5,base:91,wood:-330}],
    'Odeion of Perikles':['tent',19,null,{base:93}],
    'Asklepieion':['enclosure',7,null,{wall:3,front:90,inner:[2,3,10,6],altar:10}],
    'Stoa of Eumenes':['stoa',13,null,{front:175,two:true,base:93}],
    'Odeion of Herodes Atticus':['odeion',28,known.herodes,{at:[23.724562,37.970700],turn:5,r:41,base:93}],
    'Lysikrates Monument':['lysikrates',10],
    'Philopappos Monument':['philopappos',12,null,{front:35}],
    'Hephaisteion':['temple',11.5,null,{cols:[6,13],front:95,roof:'marble'}],
    'Royal Stoa':['stoa',7,null,{front:115}],'Stoa of Zeus':['stoa',9,null,{front:100,wings:6}],
    'Temple of Apollo Patroos':['temple',10,null,{cols:[6,0],front:98,both:false,ionic:true}],
    'Old Bouleuterion, later Metroon':['stoa',10,null,{front:98}],'New Bouleuterion':['hall',11],
    'Tholos':['tholos',11],'Eponymous Heroes':['heroes',4.5],
    'Altar of the Twelve Gods':['enclosure',1.2,null,{altar:0}],'Aiakeion':['enclosure',4],
    'Stoa Poikile':['stoa',8,null,{front:160}],'South Stoa I':['stoa',7,null,{front:-8}],'South Stoa II':['stoa',7,null,{front:2}],
    'Middle Stoa':['stoa',9,null,{front:2,both:true}],'East Building':['stoa',7,null,{front:270}],
    'Stoa of Attalos':['stoa',13,null,{front:277,two:true}],
    'Odeion of Agrippa':['hall',24],'Temple of Ares':['temple',11.5,null,{cols:[6,13],front:90}],
    'Library of Pantainos':['rooms',7],
    'South-east temple':['temple',11,null,{cols:[6,0],front:0,both:false}],'South-west temple':['temple',9,null,{cols:[4,0],front:90,both:false}],
    'Mint':['yard',5],'South-east fountain house':['stoa',5,null,{front:350}],'South-west fountain house':['stoa',5,null,{front:60}],
    'Nymphaeum':['arcade',9],'Arsenal':['hall',11],
    'City Eleusinion':['enclosure',9,null,{wall:3,front:180,inner:[8,0,17,10],altar:26}],
    'Library of Hadrian':['court',12],'Gate of Athena Archegetis':['porch',12,null,{front:263}],
    'Tower of the Winds':['winds',13.5,known.winds],'Pantheon':['basilica',20],
    'Arch of Hadrian':['hadrian',18,known.arch,{front:300}],
    'Temple of Olympian Zeus':['temple',27,null,{cols:[8,20],rows:2,front:90,ionic:true,until:131,roof:'marble'}],
    'Delphinion':['temple',11,null,{cols:[6,13],front:80}],'Temple of Kronos and Rhea':['temple',9,null,{cols:[4,0],front:80}],
    'Temple on the Ilissos':['temple',7,null,{cols:[4,0],front:100,ionic:true}],
    'Panathenaic Stadium':['stadium',19,null,{front:330,base:86,marble:140}],
    'Lykeion':['yard',6],'Academy':['none',0],'Pompeion':['yard',7],
    'Dipylon':['dipylon',13,null,{front:302}],'Sacred Gate':['gate',13],'South Gate':['gate',13],
    'Klematios basilica':['basilica',11]
  },
  about:[`<h2>What is known, what is rebuilt</h2>
      <p><b>Monuments</b> stand on the outlines and years of the city plan. Numbers of columns follow the temples where they are known. Doors, roofs, colours and statues follow what was usual, not a survey of each building. A card names the source of a height; heights without one are estimates from similar buildings.</p>
      <p><b>The Acropolis</b> follows published measurements where there are any: the columns, beams and curved floor of the Parthenon, the halls of the Propylaia, the porches of the Erechtheion, the base of the bronze Athena. Its figures, the colours of the stone and the height of the bronze Athena are reconstructions, and the shape of the ground between the temples is an estimate. Hundreds of statues are known to have stood there, but the places shown are invented.</p>
      <p><b>The Temple of Olympian Zeus</b> stays unfinished until 131. The stadium has banks of earth until Herodes Atticus gave it marble seats, and the Theatre of Dionysus wooden benches until about 330 BCE.</p>
      <p><b>Houses and trees are invented.</b> They only show how densely the city was built. The form of the houses follows excavated ones at the Areopagus and in Olynthos: shared walls of clay brick on stone, a yard to the south, a porch, one door and few windows. Upper floors are not proven in Athens. People in the streets and the wear on walls and ground are invented too. That fewer houses stand after the raid of 267 stands for the shrunken city. Ox carts and market stalls are invented too. Kimon had plane trees planted in the Agora after the Persian wars, as Plutarch writes; where each tree stands here is free.</p>
      <p><b>Ground:</b> today’s surface without its buildings. The Acropolis, the Areopagus, the Pnyx, the hills of the Muses and the Nymphs and Lykabettos have their published heights. Elsewhere the ground can be several metres off. The coast in the distance is that of today, and Piraeus shows only its walls.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
      <p><b>Bauwerke</b> stehen auf den Umrissen und Jahren des Stadtplans. Die Zahl der Säulen folgt den Tempeln, soweit sie bekannt ist. Türen, Dächer, Farben und Statuen folgen dem, was üblich war, nicht einer Aufnahme jedes Baus. Die Karte eines Bauwerks nennt die Quelle seiner Höhe; Höhen ohne Quelle sind nach ähnlichen Bauten geschätzt.</p>
      <p><b>Die Akropolis</b> folgt veröffentlichten Maßen, wo es sie gibt: Säulen, Gebälk und gewölbter Boden des Parthenon, die Hallen der Propyläen, die Vorhallen des Erechtheion, der Sockel der bronzenen Athena. Ihre Figuren, die Farben am Stein und die Höhe der bronzenen Athena sind Rekonstruktionen, die Form des Bodens zwischen den Tempeln ist geschätzt. Hunderte Statuen sind belegt, ihre gezeigten Plätze sind erfunden.</p>
      <p><b>Der Tempel des Olympischen Zeus</b> bleibt bis 131 unvollendet. Das Stadion hat Erdwälle, bis Herodes Atticus ihm Sitze aus Marmor gab, das Dionysostheater bis etwa 330 v. Chr. Bänke aus Holz.</p>
      <p><b>Häuser und Bäume sind erfunden.</b> Sie zeigen nur, wie dicht die Stadt bebaut war. Die Form der Häuser folgt ausgegrabenen am Areopag und in Olynth: gemeinsame Wände aus Lehmziegeln auf Stein, ein Hof im Süden, eine Vorhalle, eine Tür und wenige Fenster. Obergeschosse sind in Athen nicht nachgewiesen. Auch Menschen auf den Straßen und die Spuren des Alters an Wänden und Boden sind erfunden. Dass nach dem Überfall von 267 weniger Häuser stehen, steht für die geschrumpfte Stadt. Auch Ochsenkarren und Marktstände sind erfunden. Kimon ließ nach den Perserkriegen Platanen auf der Agora pflanzen, wie Plutarch schreibt; wo hier jeder Baum steht, ist frei gewählt.</p>
      <p><b>Gelände:</b> die heutige Oberfläche ohne ihre Gebäude. Akropolis, Areopag, Pnyx, Musen- und Nymphenhügel und Lykabettos haben ihre veröffentlichten Höhen. Anderswo kann der Boden um mehrere Meter abweichen. Die Küste in der Ferne ist die heutige, und von Piräus stehen nur die Mauern.</p>`],
  sources:[RE,known.walls,['Acropolis Restoration Service','https://www.ysma.gr/en/monuments/'],['Hesperia, houses at the Areopagus','https://www.ascsa.edu.gr/uploads/media/hesperia/147341.pdf'],['Copernicus GLO-30','https://registry.opendata.aws/copernicus-dem/']]
}
