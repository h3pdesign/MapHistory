// The 3D view of ancient Rome. Outlines, names and years come from the plan (data/plans/rome.txt); this file adds what
// a plan cannot show: the model and height of each monument. scripts/city3d.py makes the ground.
//   models  English name in the plan: [model, height in metres, source of the height]
//           A height without a source is an estimate from similar buildings, and its card says so.
//   models are drawn in src/cityModel.js
const PA='Platner & Ashby 1929',known={
  colosseum:[PA,'http://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Amphitheatrum_Flavium.html'],
  pantheon:[PA,'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Pantheon.html'],
  maxentius:[PA,'http://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Basilica_Constantini.html'],
  constantine:[PA,'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Arcus_Constantini.html'],
  gallienus:[PA,'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/arcus.html'],
  colossus:[PA,'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Colossus_Neronis.html'],
  trajan:['University of St Andrews','https://arts.st-andrews.ac.uk/trajans-column/the-project/description-and-condition-of-trajans-column/'],
  marcus:['Turismo Roma','https://www.turismoroma.it/en/places/column-marcus-aurelius-antonine'],
  hadrian:['MIT','https://web.mit.edu/21h.405/www/AugustusAndHadrian/hadrian_archi.html'],
  cestius:['Soprintendenza Speciale Roma','https://soprintendenzaspecialeroma.it/luoghi/piramide-di-caio-cestio/'],
  walls:['Ancient Rome Live','https://ancientromelive.org/muri-aureliani-aurelian-walls/']
}
export const rome3d={
  id:'rome',name:['Rome','Rom'],span:[-753,640],usual:320,
  ground:{file:'plans/rome.dem',west:12.44,south:41.862,east:12.535,north:41.922,nx:394,ny:334},
  river:5,heart:[12.487,41.8935],
  // Low houses at first; blocks of flats near the centre later. share is the part of the free ground that is built up.
  houses:year=>{
    const huts=year<-600,middle=huts?3.4:year<-300?5.5:year<-60?9.5:year<64?13:15.5
    return {kind:huts?'huts':'town',share:huts?.3:year<-378?.6:year<=410?.97:Math.max(.25,.97-(year-410)/230*.75),tall:far=>huts?middle:Math.max(5.5,middle*(1.12-far/4200))}
  },
  gates:/^Porta/,
  // What the info panel says, before the sources.
  about:[`<h2>What is known, what is rebuilt</h2>
    <p><b>Monuments</b> stand on the outlines and years of the city plan. Columns, windows, mouldings, roofs and statues follow what was usual for such a building, not a survey of each one. The monuments on the barrier of the Circus Maximus are known from texts and pictures; where each stood is a guess. A building that was rebuilt often has its later form from its first year on. A card names the source of a height; heights without one are estimates from similar buildings.</p>
    <p><b>Houses, trees and fields are invented.</b> They only show how densely the city was built. People in the streets, awnings and the wear on walls and ground are invented too. Ancient texts speak of height limits of 70 and later 60 Roman feet for blocks of flats, about 21 and 18 metres. That fewer houses stand after 410 stands for the shrinking city.</p>
    <p><b>Ground:</b> today’s surface without its buildings, lowered in the valleys towards the ancient level. Only the Forum Boarium, about 9 metres above the sea, has a published height here. Elsewhere the ground can be several metres off.</p>`,
    `<h2>Was bekannt ist, was ergänzt ist</h2>
    <p><b>Bauwerke</b> stehen auf den Umrissen und Jahren des Stadtplans. Säulen, Fenster, Gesimse, Dächer und Statuen folgen dem, was bei solchen Bauten üblich war, nicht einer Aufnahme jedes einzelnen. Die Denkmäler auf der Mittelschranke des Circus Maximus sind aus Texten und Bildern bekannt, ihre genauen Plätze sind geschätzt. Umgebaute Bauwerke haben oft schon ab dem ersten Jahr ihre spätere Form. Die Karte eines Bauwerks nennt die Quelle seiner Höhe; Höhen ohne Quelle sind nach ähnlichen Bauten geschätzt.</p>
    <p><b>Häuser, Bäume und Felder sind erfunden.</b> Sie zeigen nur, wie dicht die Stadt bebaut war. Auch Menschen auf den Straßen, Markisen und die Spuren des Alters an Wänden und Boden sind erfunden. Antike Texte nennen Höchstmaße von 70, später 60 römischen Fuß für Mietshäuser, etwa 21 und 18 Meter. Dass nach 410 weniger Häuser stehen, steht für die schrumpfende Stadt.</p>
    <p><b>Gelände:</b> die heutige Oberfläche ohne ihre Gebäude, in den Tälern auf die antike Höhe zu abgesenkt. Nur das Forum Boarium hat hier eine veröffentlichte Höhe, etwa 9 Meter über dem Meer. Anderswo kann der Boden um mehrere Meter abweichen.</p>`],
  // Name, longitude, latitude, distance and direction of the look in degrees, first year, and how low the look is.
  sights:[
    [['Whole city','Ganze Stadt'],12.4875,41.8925,4300,20],
    [['Forum','Forum'],12.4858,41.8922,430,100],
    [['Capitol','Kapitol'],12.4822,41.8926,420,60],
    [['Palatine','Palatin'],12.4866,41.8888,560,20,-191],
    [['Circus Maximus','Circus Maximus'],12.4857,41.8861,820,-20,-600],
    [['Imperial forums','Kaiserforen'],12.4857,41.8944,520,35,-46],
    [['Colosseum','Kolosseum'],12.4922,41.8902,520,-30,80],
    [['Campus Martius','Marsfeld'],12.4765,41.8975,1250,25,-55],
    [['Pantheon','Pantheon'],12.4768,41.8987,330,150,126],
    [['Mausoleum of Hadrian','Hadriansmausoleum'],12.4664,41.9025,480,-15,139],
    [['Tiber Island','Tiberinsel'],12.4782,41.8902,520,60],
    [['Baths of Trajan','Trajansthermen'],12.497,41.8925,650,20,109],
    [['Baths of Caracalla','Caracallathermen'],12.4921,41.879,720,40,216],
    [['Baths of Diocletian','Diokletiansthermen'],12.4988,41.903,760,30,305],
    [['Aqua Claudia','Aqua Claudia'],12.4995,41.8868,560,-20,52]
  ],
  periods:[[-500,['Early Republic','Frühe Republik']],[-150,['Republic','Republik']],[-44,['Caesar','Caesar']],[14,['Augustus','Augustus']],[117,['Trajan','Trajan']],[211,['Severans','Severer']],[320,['Constantine','Konstantin']],[500,['After the Empire','Nach dem Reich']]],
  // The Aurelian Wall was doubled in height under Maxentius.
  walls:{'Servian Wall':[10,known.walls,'stone',0],default:[8,known.walls,'brick',29.6],raised:[306,16]},
  // Ground without ordinary houses: from, to, colour, corners.
  clear:[
    // The northern Campus Martius stayed open until the city grew over it. The plan has no line for that.
    [-60,50,'#b3ba83',[[12.4660,41.9005],[12.4700,41.8955],[12.4735,41.8968],[12.4790,41.8972],[12.4815,41.8962],[12.4822,41.9000],[12.4815,41.9040],[12.4775,41.9110],[12.4752,41.9110],[12.4745,41.9060],[12.4720,41.9025]]],
    [-300,null,'#d3c5a3',[[12.4838,41.8930],[12.4851,41.8931],[12.4880,41.8925],[12.4904,41.8914],[12.4898,41.8904],[12.4872,41.8908],[12.4850,41.8915]]],
    [100,null,'#d9cfb8',[[12.4836,41.8958],[12.4850,41.8962],[12.4876,41.8937],[12.4884,41.8928],[12.4868,41.8925],[12.4843,41.8943]]],
    [90,null,'#b5b184',[[12.4846,41.8896],[12.4853,41.8911],[12.4895,41.8903],[12.4908,41.8896],[12.4896,41.8866],[12.4878,41.8864]]],
    [-500,null,'#c4bd95',[[12.4815,41.8921],[12.4816,41.8931],[12.4833,41.8942],[12.4840,41.8932],[12.4826,41.8916]]]
  ],
  // Arcades that carried the water above ground. The rest ran below it.
  arcades:{'Aqua Claudia':12,'Aqua Virgo':8,'Aqua Marcia, Tepula and Iulia':6},
  models:{
    'Colosseum':['arena',48.5,known.colosseum],
    'Ludus Magnus':['court',14],
    'Amphitheatrum Castrense':['arena',22],
    'Theatre of Marcellus':['theatre',32],'Theatre of Balbus':['theatre',26],'Theatre of Pompey':['theatre',35],'Odeon of Domitian':['theatre',24],
    'Circus Maximus':['circus',27],'Circus Maximus (early track)':['circus',6],'Circus of Gaius and Nero':['circus',14],'Circus Varianus':['circus',14],
    'Stadium of Domitian':['circus',20],'Stadium of the palace':['circus',12],'Naumachia of Trajan':['circus',12],
    'Circus Flaminius':['paving',0],'Naumachia of Augustus':['basin',3],
    'Pantheon of Agrippa':['temple',20],'Pantheon':['pantheon',43.2,known.pantheon],
    'Curia Iulia':['curia',26],'Rostra':['block',3.5],'Regia':['hall',9],'Tabularium':['arcade',24],
    'Basilica Iulia':['basilica',24],'Basilica Aemilia':['basilica',26],'Basilica Porcia':['basilica',14],'Basilica Ulpia':['basilica',36],
    'Basilica of Maxentius':['vaults',35,known.maxentius],'Basilica of Neptune':['basilica',22],
    'Temple of Castor':['temple',26],
    'Temple of Jupiter Optimus Maximus':['temple',34],'Temple of Venus and Roma':['temple',32],'Temple of Mars Ultor':['temple',30],
    'Temple of Serapis':['temple',36],'Temple of the Deified Trajan':['temple',34],'Temple of the Deified Hadrian':['temple',24],
    'Temple of the Deified Claudius':['temple',26],
    'Temple of Vesta':['round',14],'Temple of Hercules Victor':['round',14],
    'Temple of Romulus':['round',16],'Temple of the Sun':['round',22],
    'Four Republican temples':['temple',13],'Temple of Minerva':['temple',20],
    'Three temples of the Forum Holitorium':['temple',12],'Temples of Fortuna and Mater Matuta':['temple',12],
    'Temple of Elagabalus':['precinct',22],'Temple of Matidia':['precinct',18],
    'Temple of Isis':['hall',16],'Syrian sanctuary':['hall',8],'Underground basilica':['none',0],
    'House of the Vestals':['court',12],'Horrea Agrippiana':['court',14],'Horrea Vespasiani':['court',14],
    "Trajan's Column":['column',38,known.trajan],'Column of Marcus Aurelius':['column',42,known.marcus],'Column of Antoninus Pius':['column',20],'Column of Phocas':['column',17],
    "Trajan's Markets":['arcade',30],'Athenaeum of Hadrian':['vault',18],
    'Lapis Niger':['paving',0],'Lacus Curtius':['paving',0],
    'Arch of Septimius Severus':['arch3',21],'Arch of Constantine':['arch3',21,known.constantine],'Arch of Titus':['arch',15],'Arch of Augustus':['arch3',15],
    'Arch of Titus in the Circus':['arch3',16],'Arch of Janus':['arch',16],'Arch of the Argentarii':['arch',6.5],'Arch of Claudius':['arch',18],'Arcus Novus of Diocletian':['arch',18],'So-called Arch of Drusus':['arch',10],
    'Porta Esquilina (Arch of Gallienus)':['arch',8.8,known.gallienus],'Porta Caelimontana (Arch of Dolabella)':['arch',7],'Porta Praenestina (Porta Maggiore)':['arch3',24],
    'Porta Pinciana':['gate',16],'Porta Tiburtina':['gate',16],'Porta Asinaria':['gate',18],'Porta Appia':['gate',20],
    'House of Tiberius':['palace',22],'Palace of the emperors':['palace',28],'Golden House of Nero':['palace',16],'Sessorian Palace':['palace',16],
    'House of Augustus':['palace',10],'House of Livia':['palace',8],'Cryptoporticus of Nero':['none',0],'Villa Farnesina':['palace',8],
    'Septizodium':['arcade',30],'Severan baths':['arcade',20],'Hut of Romulus':['hut',5],
    'Meta Sudans':['cone',17],'Colossus of Nero':['statue',36,known.colossus],
    "Lake of Nero's palace":['water',0],'Stagnum of Agrippa':['water',0],
    'Baths of Trajan':['baths',32],'Baths of Titus':['baths',24],'Baths of Caracalla':['bathsDome',38],'Baths of Diocletian':['baths',34],'Baths of Agrippa':['baths',22],'Baths of Nero':['baths',28],'Baths of Constantine':['baths',26],'Baths of Sura':['baths',18],'Baths of Decius':['baths',18],
    'Cisterns (Sette Sale)':['block',9],'Auditorium of Maecenas':['vault',9],'Nymphaeum of Severus Alexander':['arcade',18],'So-called Minerva Medica':['dome',32],'Hall in the Gardens of Sallust':['dome',14],
    'Castra Praetoria':['camp',9],'Castra Peregrina':['court',10],'Barracks of the imperial horse guards':['court',10],
    'Basilica Liberiana (Santa Maria Maggiore)':['basilica',22],'Lateran Basilica':['basilica',30],'Lateran Baptistery':['dome',16],'Santo Stefano Rotondo':['round',22],
    'Santi Giovanni e Paolo':['basilica',18],'San Clemente':['basilica',16],'Santa Sabina':['basilica',20],"Old St Peter's Basilica":['basilica',36],
    'Tomb of the baker Eurysaces':['block',10],'Ara Maxima of Hercules':['block',4],
    'Porticus Aemilia':['sheds',11],'Horrea Galbana':['court',10],'Monte Testaccio':['mound',35],
    'Pyramid of Cestius':['pyramid',36.4,known.cestius],'Meta Romuli':['pyramid',40],
    'Tomb of the Scipios':['block',5],'Columbaria of the Vigna Codini':['block',4],
    'Curia of Pompey, where Caesar was killed':['hall',14],'Diribitorium':['hall',24],'Ara Pacis (first site)':['block',7],'Horologium of Augustus':['obelisk',28],
    'Mausoleum of Augustus':['tiers',42],'Mausoleum of Hadrian':['hadrian',50,known.hadrian],
    'Excubitorium of the fire brigade':['hall',12],'Market of Livia':['court',10]
  },
  sources:[
    ['IMPERIUM ROMANUM','https://imperiumromanum.pl/en/?p=71329'],
    ['Copernicus GLO-30','https://registry.opendata.aws/copernicus-dem/'],
    ['Brock, Motta and Terrenato, JRS 111 (2021)','https://doi.org/10.1017/S0075435821000344']
  ]
}
