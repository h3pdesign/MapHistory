import {sailing,steamBattle} from './sailing.js'

// Falkland Islands, 8 December 1914, ship's time. Kilometres count from a point some 100 miles south-east of Port Stanley, near which the Scharnhorst sank.
const sail=sailing(-52.45,-55.5,'21:50'),{line,form}=sail
line('INV',0,'9:15 90 0; 9:50 @-132:-81; 10:28 @-92:-78; 11:26 @-47:-47; 12:50 125 25; 13:20 62L 25; 13:44 42 24; 14:02 150R 25; 14:10 @5:-21; 14:45 98L 24; 15:14 270L 22; 15:32 265 19; 15:52 262 20; 16:12 240 18; 16:20 270 20; 16:30 @-12:-10; 16:52 @-20:0; 17:22 170 14; 17:35 @-17.6:7.2; 17:56 120 2; 18:05 200 2; 19:30 200 15',[-155,-87.6])
line('INF',0,'9:15 90 0; 9:48 @-130.6:-81.2; 10:28 @-90.4:-78.4; 11:26 @-46.4:-48.2; 12:50 125 25; 13:20 62L 25; 13:44 42 24; 14:02 150R 25; 14:10 @5.6:-22; 14:45 98L 24; 15:16 270L 22; 15:34 265 19; 15:52 262 20; 16:12 240 18; 16:17 110L 24; 16:24 @12:-9; 16:42 @8:8; 17:05 @-8:14; 17:35 @-13.4:10; 17:56 300 2; 18:05 200 2; 19:30 200 15',[-154,-87.4])
line('CVN',0,'9:15 95 6; 10:28 95 18; 11:26 @-45:-42; 13:20 @-8:-34; 14:45 100 17; 15:20 @0:-22; 16:17 @-6:-5; 17:12 @-12.6:5; 17:55 200 2; 19:30 200 15',[-153,-86.6])
line('GLW',0,'9:15 100 0; 9:47 100 20; 10:10 100 25; 10:30 @-79:-73; 11:26 @-38:-37.5; 12:50 125 25; 13:24 175R 25; 14:53 @-10:62; 15:55 @-6.4:73.5; 16:22 150 21; 16:50 160 20; 18:00 @3.4:146.6; 19:20 200 5; 20:40 185 2.5; 21:06 185 0',[-153.6,-88])
line('KNT CWL',.9,'9:15 100 4; 10:05 100 20; 11:26 @-42:-41; 12:50 125 23; 13:24 170R 24; 14:20 @-10:70; 16:05 150 22',[-151,-85.6])
form('CWL',0,'16:10 155 22; 16:50 165 20; 18:00 @7.6:145.8; 19:20 170 4; 20:40 180 2; 21:06 180 0',10)
form('KNT',0,'16:06 118 24; 17:00 @56:93.6; 17:46 40L 22; 18:00 65 22; 18:12 120R 22; 18:24 205R 18; 18:36 @72.6:82.2; 19:16 70 3; 19:26 70 0; 20:55 280 15',4)
line('GNE NUR',1,'9:15 45 14; 9:22 135 16; 9:31 45 9; 9:41 150R 19; 10:05 105 20; 10:35 100 16; 11:15 118 17; 12:20 @-34:-38; 12:50 128 20.5',[-145,-71])
line('SCH DRE LEI',1.2,'9:15 80 13; 10:20 95 16; 11:15 118 17; 12:20 @-36:-37.4; 12:50 128 20.5',[-146,-57])
form('LEI',0,'12:52 135 19; 13:20 172 21.5; 14:50 180 20; 15:35 172 20; 16:20 158 18; 17:00 165 17; 18:00 @5.4:150; 19:10 180 1.5; 21:10 180 0',4)
form('NUR',0,'13:18 176 21.5; 14:50 180 21; 15:36 125 22; 16:30 108 22; 17:15 @62:96.4; 17:44 25L 18; 18:01 95R 17; 18:11 15L 13; 18:24 15 3; 18:45 15 0',4)
form('DRE',0,'13:18 172 23; 14:50 178 23; 15:36 222 24',4)
form('SCH GNE',1,'13:19 128 18; 13:23 60L 21; 13:38 38 21; 13:46 62 21; 14:04 @6:-6; 14:48 80L 20; 15:10 72 18; 15:28 285R 17; 15:44 @8:-10; 16:09 325 7; 16:17 325 0',3)
form('GNE',0,'13:19 75 12; 13:26 60 20; 13:38 38 21; 13:46 62 21; 14:04 @7:-6; 14:48 80L 20; 15:10 72 18; 15:28 285R 17; 15:44 @4:-7; 16:17 @-15:8; 17:28 250 3; 17:40 250 0',3)

/** Start of the phase, moment of the scene, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her, ships left out, ships the map shows. */
const plan=[
  ['9:20','9:28',.5,3,'GNE','','','INV INF CVN GLW KNT CWL','GNE SCH INV'],
  ['10:20','10:50',.5,3,'INV','','','SCH GNE NUR DRE LEI','INV KNT GNE SCH'],
  ['12:50','13:04',.5,3,'INF','LEI',3600,'','INV CVN GNE LEI'],
  ['13:18','13:33',.5,3,'SCH','INV',3000,'NUR DRE LEI GLW KNT CWL','INV GNE LEI KNT'],
  ['14:46','15:05',.5,3,'INV','SCH',2800,'','INV CVN SCH GNE'],
  ['16:00','16:15.5',.5,3,'SCH','INF',2600,'','INV INF CVN SCH GNE'],
  ['17:20','18:00',.5,3,'GNE','INF',1100,'','INV INF CVN GNE'],
  ['18:10','18:16',.5,3,'NUR','KNT',1300,'','KNT NUR'],
  ['19:16','19:26',.5,3,'NUR','KNT',650,'','KNT NUR'],
  ['20:50','21:21.5',.5,3,'LEI','CWL',700,'','GLW CWL LEI'],
  ['21:30','21:36',0,3,'GLW','','','','GLW CWL KNT']
]

// CODE|army|class|Name~German|commander|main guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
INV|0|invincible|Invincible|Vice-Admiral Sir Doveton Sturdee · Capt Beamish|8|0|0|||||invincible
INF|0|invincible|Inflexible|Capt R. F. Phillimore|8|||||||inflexible
CVN|0|hampshire|Carnarvon|Rear-Admiral A. P. Stoddart · Capt Skipwith|10|0|0|||||carnarvon
KNT|0|monmouth|Kent|Capt J. D. Allen|14|4|12|||||kent
CWL|0|monmouth|Cornwall|Capt W. M. Ellerton|14|0|0|||||cornwall
GLW|0|glasgow|Glasgow|Capt J. Luce|12|1|4|||||glasgow
SCH|1|scharnhorst|Scharnhorst|Vice-Admiral Graf von Spee · Capt Schultz|14|||||||scharnhorst
GNE|1|scharnhorst|Gneisenau|Capt Maerker|14|||||||gneisenau
NUR|1|stettin|Nürnberg|Capt von Schönberg|10|||||||nurnberg
LEI|1|bremen|Leipzig|Capt Haun|10|||||||leipzig
DRE|1|stettin|Dresden|Capt Lüdecke|10|0|0|||||dresden
`
const fates={
  invincible:['Hit about twenty times without a casualty. Blows up eighteen months later at Jutland','Rund zwanzigmal getroffen, ohne einen Verwundeten. Explodiert achtzehn Monate später am Skagerrak'],
  inflexible:['Fires the first shot at about 15 kilometres, and hardly takes a scratch','Gibt auf etwa 15 Kilometer den ersten Schuss ab und bleibt fast unversehrt'],
  carnarvon:['Too slow to keep up. Joins in against the Gneisenau at the end','Zu langsam für die Jagd. Greift zuletzt gegen die Gneisenau ein'],
  kent:['Burns her furniture to go faster than ever before. Is hit nearly forty times and sinks the Nürnberg','Verheizt ihre Möbel und läuft schneller als je zuvor. Wird fast vierzigmal getroffen und versenkt die Nürnberg'],
  cornwall:['Sister of the Monmouth. Hit eighteen times, nobody hurt','Schwesterschiff der Monmouth. Achtzehnmal getroffen, niemand verletzt'],
  glasgow:['Survivor of Coronel. Holds the Leipzig until the big cruisers come up','Überlebende von Coronel. Hält die Leipzig fest, bis die großen Kreuzer heran sind'],
  scharnhorst:['Capsizes with her flag flying at 16:17. Nobody is saved, for the fight goes on','Kentert um 16:17 mit wehender Flagge. Niemand wird gerettet, denn das Gefecht geht weiter'],
  gneisenau:['Fights three ships for another hour and a half. With the last shell fired the crew opens the valves. About 200 of 850 men are picked up','Kämpft noch anderthalb Stunden gegen drei Schiffe. Als die letzte Granate verschossen ist, öffnet die Besatzung die Ventile. Rund 200 von 850 Mann werden aufgefischt'],
  nurnberg:['Sank the Monmouth at Coronel. Two boilers burst in the chase. Seven men are saved','Versenkte bei Coronel die Monmouth. Auf der Flucht platzen zwei Kessel. Sieben Mann werden gerettet'],
  leipzig:['Fires until the last round and burns out. 18 men are saved','Feuert bis zur letzten Granate und brennt aus. 18 Mann werden gerettet'],
  dresden:['The fastest ship. Escapes in the rain and hides in the channels of Tierra del Fuego until March 1915','Das schnellste Schiff. Entkommt im Regen und versteckt sich bis März 1915 in den Kanälen Feuerlands']
}

export default steamBattle({
  id:'falklands',title:['Battle of the Falkland Islands','Seeschlacht bei den Falklandinseln'],colours:['#2d5f8f','#4a4f45'],commands:['Vice-Admiral Sturdee','Vice-Admiral von Spee'],
  plan,chart:{metres:300,height:1010,west:-58.85,north:-51.4,near:70},sail,
  armies:[['British','Briten'],['Germans','Deutsche']],
  phases:[
    [['8 December 1914 09:20','8. Dezember 1914 9:20'],['Tripod masts','Dreibeinmasten'],['Spee wants to destroy the wireless station at Port Stanley and thinks the harbour almost empty. Shells from the grounded battleship Canopus fall beside the Gneisenau. Then her lookouts see tripod masts above the smoke. They belong to two battle cruisers, which came in only the day before and are still taking on coal.','Spee will die Funkstation von Port Stanley zerstören und hält den Hafen für fast leer. Neben der Gneisenau schlagen Granaten des auf Grund gesetzten Linienschiffs Canopus ein. Dann sehen ihre Ausgucke Dreibeinmasten über dem Rauch. Sie gehören zu zwei Schlachtkreuzern, die erst am Vortag eingelaufen sind und noch Kohlen nehmen.']],
    ['10:20',['General chase','Allgemeine Jagd'],['The day is clear and cold, the sea calm. Sturdee’s ships are five knots faster and have eight hours of light before them. He slows down to let the smoke clear and the others close up, and sends the crews to their midday meal. On the horizon five columns of smoke run to the south-east.','Der Tag ist klar und kalt, die See ruhig. Sturdees Schiffe sind fünf Knoten schneller und haben noch acht Stunden Licht. Er nimmt Fahrt weg, damit der Rauch abzieht und die anderen aufschließen, und schickt die Besatzungen zum Mittagessen. Am Horizont laufen fünf Rauchsäulen nach Südosten.']],
    ['12:50',['The first shots','Die ersten Schüsse'],['Shortly before one the Inflexible opens fire on the Leipzig, the last ship of the squadron, at about 15 kilometres. The splashes rise higher than her masts. No shell hits yet, but the Leipzig cannot escape.','Kurz vor eins eröffnet die Inflexible auf etwa 15 Kilometer das Feuer auf die Leipzig, das letzte Schiff des Geschwaders. Die Wassersäulen steigen höher als ihre Masten. Noch trifft keine Granate, doch entkommen kann die Leipzig nicht.']],
    ['13:18',['Spee turns to fight','Spee stellt sich'],['At 13:20 Spee signals his light cruisers to break away and save themselves. He turns the Scharnhorst and the Gneisenau towards the battle cruisers. Their 30.5 cm guns reach farther than his 21 cm. Both of his sons are with the squadron, one on the Gneisenau, one on the Nürnberg.','Um 13:20 befiehlt Spee seinen Kleinen Kreuzern, sich zu trennen und zu retten. Scharnhorst und Gneisenau dreht er den Schlachtkreuzern entgegen. Deren 30,5-cm-Geschütze reichen weiter als seine mit 21 cm. Seine beiden Söhne fahren im Geschwader mit, einer auf der Gneisenau, einer auf der Nürnberg.']],
    ['14:46',['Broadside to broadside','Breitseite gegen Breitseite'],['After a second chase Spee closes in to use his 15 cm guns as well. For half an hour the fight is at its hottest. The British are blinded by their own smoke and reverse their course to get out of it. The Gneisenau begins to list, the Scharnhorst loses her third funnel and burns inside.','Nach einer zweiten Verfolgung rückt Spee näher, um auch seine 15-cm-Geschütze einzusetzen. Eine halbe Stunde lang ist der Kampf am heftigsten. Die Briten sind vom eigenen Rauch geblendet und machen kehrt, um herauszukommen. Die Gneisenau bekommt Schlagseite, die Scharnhorst verliert den dritten Schornstein und brennt im Innern.']],
    ['16:00',['The end of the Scharnhorst','Das Ende der Scharnhorst'],['She falls silent all at once, as when a light is blown out, writes a gunnery officer of the Inflexible. She turns towards the enemy with a heavy list, rolls over and goes down at 16:17 with the admiral and every man on board. His last signal told the Gneisenau to save herself.','Sie verstummt mit einem Schlag, wie wenn man ein Licht ausbläst, schreibt ein Artillerieoffizier der Inflexible. Mit schwerer Schlagseite dreht sie auf den Feind zu, kentert und sinkt um 16:17 mit dem Admiral und allen Mann an Bord. Sein letztes Signal befahl der Gneisenau, sich zu retten.']],
    ['17:20',['The last shell of the Gneisenau','Die letzte Granate der Gneisenau'],['In drizzling rain the Gneisenau fights three ships at once. When her ammunition is spent, the crew opens the sea valves and gathers on deck. At about six she turns over. The water is near freezing point. The British lower every boat that still floats and rescue about 200 men, of whom many die.','Bei Nieselregen kämpft die Gneisenau gegen drei Schiffe zugleich. Als die Munition verschossen ist, öffnet die Besatzung die Bodenventile und sammelt sich an Deck. Gegen sechs kentert das Schiff. Das Wasser ist dem Gefrierpunkt nahe. Die Briten setzen jedes schwimmfähige Boot aus und retten rund 200 Mann, von denen viele sterben.']],
    ['18:10',['Kent and Nürnberg','Kent und Nürnberg'],['The Kent is the slowest of her class. Her stokers burn chairs, ladders and doors, and she reaches 25 knots. Then two boilers of the Nürnberg burst. At 5 kilometres and less the old cruiser shoots her to pieces and crosses ahead of her bow.','Die Kent ist die langsamste ihrer Klasse. Ihre Heizer verfeuern Stühle, Leitern und Türen, und sie erreicht 25 Knoten. Dann platzen der Nürnberg zwei Kessel. Auf 5 Kilometer und weniger zerschießt der alte Kreuzer sie und kreuzt vor ihrem Bug.']],
    ['19:16',['Nürnberg sinks','Die Nürnberg sinkt'],['Just before half past seven the Nürnberg turns over to starboard and sinks quietly. Spee’s son Otto is among the dead. The Kent has two boats that can still float. Seven men survive.','Kurz vor halb acht legt sich die Nürnberg nach Steuerbord über und sinkt still. Unter den Toten ist Spees Sohn Otto. Die Kent hat noch zwei Boote, die schwimmen. Sieben Mann überleben.']],
    ['20:50',['Leipzig burns out','Die Leipzig brennt aus'],['The Glasgow and the Cornwall have chased the Leipzig since the early afternoon. She is on fire from end to end, but her flag still flies. At last her men show two green lights, and the British send boats. At 21:23 she heels over and goes down in the dark. 18 men are saved.','Glasgow und Cornwall jagen die Leipzig seit dem frühen Nachmittag. Sie brennt von vorn bis achtern, doch ihre Flagge weht noch. Schließlich zeigen ihre Männer zwei grüne Lichter, und die Briten schicken Boote. Um 21:23 legt sie sich über und versinkt im Dunkeln. 18 Mann werden gerettet.']],
    ['21:30',['Revenge for Coronel','Vergeltung für Coronel'],['Four of five German cruisers are sunk and more than 2,000 men are dead, among them Spee and both his sons. The British have lost fewer than ten. Only the Dresden is still at sea. The oceans are open to Allied troop ships, and German war at sea becomes a war of submarines.','Vier von fünf deutschen Kreuzern sind gesunken und mehr als 2.000 Mann tot, darunter Spee und seine beiden Söhne. Die Briten haben weniger als zehn verloren. Nur die Dresden ist noch auf See. Die Weltmeere sind frei für die Truppentransporte der Alliierten, und der deutsche Seekrieg wird zum U-Boot-Krieg.']]
  ],
  ships,fates,types:{Battlecruiser:'invincible'},
  burning:{SCH:['15:08','16:18'],GNE:['15:20','18:03'],NUR:['18:08','19:27'],LEI:['18:05','21:24']},
  sinking:{SCH:[5.5,5.96,150,-6],GNE:[6.5,6.95,150,0],NUR:[8.5,8.95,140,10],LEI:[9.5,9.95,-150,-8]},
  gone:{SCH:5.96,GNE:6.95,NUR:8.95,LEI:9.95,DRE:'18:20'},
  fire:[
    ['12:56','13:19','INF-LEI INV-LEI'],['13:26','14:02','INV-GNE INF-SCH SCH-INV GNE-INF'],['14:47','15:16','INV-SCH INF-GNE SCH-INV GNE-INF'],['15:22','16:13','INF-SCH INV-SCH SCH-INV GNE-INF'],
    ['16:20','17:50','INV-GNE INF-GNE CVN-GNE GNE-INV'],['14:53','16:20','GLW-LEI LEI-GLW'],['16:15','19:05','CWL-LEI GLW-LEI LEI-CWL'],['17:00','18:36','KNT-NUR NUR-KNT']
  ],
  fights:[
    ['12:50','14:05',[-52.7,-55.8],['Spee turns to fight','Spee stellt sich'],'INV INF SCH GNE LEI'],
    ['14:46','18:05',[-52.45,-55.4],['Battle cruisers against Scharnhorst and Gneisenau','Schlachtkreuzer gegen Scharnhorst und Gneisenau'],'INV INF CVN SCH GNE'],
    ['17:00','19:30',[-53.35,-54.55],['Kent against Nürnberg','Kent gegen Nürnberg'],'KNT NUR'],
    ['15:00','21:26',[-53.6,-55.5],['Chase of the Leipzig','Jagd auf die Leipzig'],'GLW CWL LEI']
  ],
  sea:{
    ensigns:['white','germanWar'],nations:[0,3],wind:315,swell:315,touch:[],
    sky:[[0,42,85,.15,.6,.12],[1,51,65,.15,.6,.12],[2,60,10,.18,.7,.14],[4,54,308,.3,.7,.18],[5,42,288,.55,.8,.3],[6,28,268,.8,.9,.45],[7,24,263,.8,1,.42],[8,13,250,.78,1.1,.42],[9,-1,234,.8,1.2,.42],[10,-7,227,.8,1.2,.42]],
    shots:[[0,'GNE',300,265,8],[.99,'GNE',320,250,9],[1,'INV',360,60,9],[1.5,'INV',330,95,9],[1.99,'INF',380,130,9],[2,'INF',340,75,8],[2.5,'INV',360,140,9],[2.99,'LEI',360,300,9],[3,'SCH',320,320,8],[3.5,'SCH',320,345,8],[3.99,'GNE',360,320,9],[4,'INV',360,140,9],[4.5,'INF',340,160,9],[4.99,'SCH',320,340,9],[5,'SCH',310,20,8],[5.94,'SCH',270,350,9],[5.99,'INF',380,150,9],[6,'GNE',290,340,8],[6.93,'GNE',270,10,9],[6.99,'INF',330,60,9],
      [7,'NUR',290,300,8],[7.5,'NUR',270,320,8],[7.99,'KNT',310,120,9],[8,'NUR',260,330,8],[8.93,'NUR',240,300,9],[8.99,'KNT',300,90,9],[9,'LEI',270,60,8],[9.93,'LEI',250,90,9],[9.99,'GLW',300,120,9],[10,'GLW',300,240,8]],
    views:[['INV'],['INF'],['CVN'],['KNT'],['CWL'],['GLW'],['SCH'],['GNE'],['NUR'],['LEI'],['DRE']]
  },
  strengthNote:['Main guns, from 10 to 30.5 centimetres.','Hauptgeschütze von 10 bis 30,5 Zentimetern.'],
  totals:[[['British','Briten'],['2 battle cruisers, 3 armoured cruisers, 2 light cruisers, 1 armed liner and the grounded battleship Canopus','2 Schlachtkreuzer, 3 Panzerkreuzer, 2 Kleine Kreuzer, 1 bewaffneter Passagierdampfer und das auf Grund gesetzte Linienschiff Canopus'],['Fewer than 10 killed, about 20 wounded','Weniger als 10 Tote, etwa 20 Verwundete']],
    [['Germans','Deutsche'],['2 armoured cruisers, 3 light cruisers and 3 supply ships','2 Panzerkreuzer, 3 Kleine Kreuzer und 3 Versorgungsschiffe'],['More than 2,000 killed, about 215 rescued. 4 cruisers and 2 supply ships sunk','Mehr als 2.000 Tote, etwa 215 Gerettete. 4 Kreuzer und 2 Versorgungsschiffe versenkt']]],
  notes:[
    ['Times, turns and ranges follow Corbett’s official history. He notes himself that the order and the ways of the ships cannot be told for certain between half past three and half past four. The places are worked out from courses and speeds.','Zeiten, Wendungen und Entfernungen folgen der amtlichen Darstellung von Corbett. Er merkt selbst an, dass sich Reihenfolge und Wege der Schiffe zwischen halb vier und halb fünf nicht sicher angeben lassen. Die Orte sind aus Kursen und Geschwindigkeiten berechnet.'],
    ['In the 3D view each phase is a scene of three minutes at true speed. Ships that fought at 5 to 15 kilometres are brought closer together. Bristol, Macedonia, Canopus and the supply ships are not shown.','In der 3D-Ansicht ist jede Phase eine Szene von drei Minuten in echter Geschwindigkeit. Schiffe, die auf 5 bis 15 Kilometer kämpften, sind näher zusammengerückt. Bristol, Macedonia, Canopus und die Versorgungsschiffe sind nicht dargestellt.'],
    ['Models follow published lengths, beams and the layout of guns, funnels and masts. The Carnarvon has the model of a sister class.','Die Modelle folgen veröffentlichten Längen, Breiten und der Anordnung von Geschützen, Schornsteinen und Masten. Die Carnarvon hat das Modell einer verwandten Klasse.']
  ],
  links:[['J. S. Corbett, Naval Operations, vol. 1 (1920)','https://archive.org/details/navaloperations01corb?q=Sturdee'],['The Battle of the Falkland Islands, before and after (H. Spencer-Cooper, 1919)','https://www.gutenberg.org/ebooks/50265'],['Sturdee’s despatch','https://www.worldwar1.co.uk/despatches/battle-falkland-islands.html']]
})
