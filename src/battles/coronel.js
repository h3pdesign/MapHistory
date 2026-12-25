import {sailing,steamBattle} from './sailing.js'

// Coronel, 1 November 1914, ship's time. Kilometres count from the Good Hope when the first shots fell, a few minutes after sunset.
const sail=sailing(-37,-73.9,'21:40'),{line,form}=sail
line('GHO',0,'16:10 60 10; 16:46 @-3:-39.6; 17:45 125 13; 17:55 165 15; 18:04 187 16.5; 18:47 187 16; 19:20 175 13; 19:33 140 9; 19:47 170 2',[-42,-29])
line('MON',0,'16:10 45 10; 16:46 @-3.4:-40; 17:45 125 13',[-32,-39])
line('GLA',0,'16:10 40 14; 16:26 80 12; 16:45 245R 23; 17:08 @-3.6:-40.8; 17:45 125 13',[-3,-55])
line('OTR',0,'16:10 40 12; 16:26 80 8; 16:43 235R 15; 17:03 @-4.2:-41.8; 17:45 125 13',[-5,-56])
form('GHO MON GLA OTR',.42,'17:45 125 13; 17:55 165 15; 18:04 187 16.5; 18:47 187 16; 19:20 175 13; 19:33 140 9; 19:47 170 2',14)
form('OTR',0,'18:50 215 15; 19:12 255 15; 19:35 190 12; 20:20 300 16; 21:00 215 16',6)
form('MON',0,'19:14 194 15; 19:24 200 13; 19:48 235 10; 20:02 300 8; 20:14 5 7; 20:40 20 5; 20:57 20 0',3)
form('GLA',0,'19:13 192 15; 19:26 188 16; 19:50 215 15; 20:04 290 14; 20:16 310 20; 20:40 285 24; 21:10 220 24',3)
line('SCH GNE',.75,'16:10 180 14; 16:55 215 17; 17:14 @20:-42; 17:45 165 17; 18:04 150 17; 18:12 @13.6:-13; 18:47 @10.6:-4.4; 19:04 @3:9.5; 19:35 @3.3:14; 19:52 200 14; 20:05 260 14; 20:35 320 14; 21:10 0 14',[27,-90])
form('SCH GNE LEI DRE',.75,'18:02 150 17; 18:12 @13.6:-13; 18:47 @10.6:-4.4; 19:04 @3:9.5; 19:35 @3.3:14; 19:52 200 14; 20:05 260 14; 20:35 320 14; 21:10 0 14',30)
line('LEI',0,'16:10 175 14; 16:40 190 16; 17:10 215 18; 17:21 @21:-45; 17:45 175 17; 18:04 180 17',[30,-88])
line('DRE',0,'16:10 180 20; 17:10 230 21; 17:40 @20:-46; 18:10 185 21',[32,-107])
form('SCH GNE LEI DRE',.75,'18:12 @13.6:-13; 18:47 @10.6:-4.4; 19:04 @3:9.5; 19:35 @3.3:14; 19:52 200 14; 20:05 260 14; 20:35 320 14; 21:10 0 14',30)
line('NUR',0,'16:10 180 16; 17:00 200 21; 18:20 185 21; 19:50 @-4:12; 20:25 @-11.9:9.2; 20:50 25 8; 21:05 60 8',[34,-122])

/** Start of the phase, moment of the scene, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her, ships left out, ships the map shows. */
const plan=[
  ['16:20','16:44',.5,3,'GLA','SCH',7000,'','GHO GLA SCH'],
  ['17:40','18:06',.5,3,'GHO','SCH',5000,'','GHO OTR SCH DRE'],
  ['18:55','19:05',.5,3,'SCH','GHO',3600,'','GHO OTR SCH DRE'],
  ['19:18','19:30',.5,3,'MON','GNE',3000,'','GHO MON SCH DRE'],
  ['19:42','19:51',.45,3,'GHO','SCH',2600,'OTR','GHO GLA SCH DRE'],
  ['20:00','20:14',.5,3,'GLA','LEI',4500,'','MON GLA SCH NUR'],
  ['20:44','20:54',.45,3,'MON','NUR',700,'','MON NUR SCH'],
  ['21:12','21:18',0,3,'NUR','','','','NUR SCH GLA']
]

// CODE|army|class|Name~German|commander|main guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
GHO|0|goodhope|Good Hope|Rear-Admiral Sir Christopher Cradock · Capt P. Francklin|18|||||||goodhope
MON|0|monmouth|Monmouth|Capt F. Brandt|14|||||||monmouth
GLA|0|glasgow|Glasgow|Capt J. Luce|12|||||||glasgow
OTR|0|otranto|Otranto|Capt H. M. Edwards|4|||||||otranto
SCH|1|scharnhorst|Scharnhorst|Vice-Admiral Graf von Spee · Capt Schultz|14|0|0|||||spee
GNE|1|scharnhorst|Gneisenau|Capt Maerker|14|0|3|||||gneisenau
LEI|1|bremen|Leipzig|Capt Haun|10|0|0|||||light
DRE|1|stettin|Dresden|Capt Lüdecke|10|0|0|||||light
NUR|1|stettin|Nürnberg|Capt von Schönberg|10|0|0|||||nurnberg
`
const fates={
  goodhope:['Hit from the third salvo on, fights for almost an hour and blows up shortly before eight. Nobody is saved','Von der dritten Salve an getroffen, kämpft fast eine Stunde und explodiert kurz vor acht. Niemand wird gerettet'],
  monmouth:['On fire after three minutes. Found by the Nürnberg at nine, listing and unable to fire, and sunk with her flag flying. Nobody is saved','Brennt nach drei Minuten. Um neun findet die Nürnberg sie mit Schlagseite und ohne feuerbereite Geschütze und versenkt sie mit wehender Flagge. Niemand wird gerettet'],
  glasgow:['About 600 shells are fired at her, five hit. Escapes to warn the Canopus and is back at the Falklands five weeks later','Etwa 600 Granaten werden auf sie abgefeuert, fünf treffen. Entkommt, warnt die Canopus und kämpft fünf Wochen später bei den Falklandinseln'],
  otranto:['Armed liner, a large target with small guns. Leaves the line at the start','Bewaffneter Passagierdampfer, ein großes Ziel mit kleinen Geschützen. Verlässt die Linie zu Beginn'],
  spee:['Fires on the Good Hope and hits with her third salvo. Hardly damaged','Feuert auf die Good Hope und trifft mit der dritten Salve. Kaum beschädigt'],
  gneisenau:['Fires on the Monmouth. Three men are wounded, the only German losses','Feuert auf die Monmouth. Drei Mann werden verwundet, die einzigen deutschen Verluste'],
  light:['Fires on the Glasgow and searches for the British ships in the dark','Feuert auf die Glasgow und sucht im Dunkeln nach den britischen Schiffen'],
  nurnberg:['Far behind when the fight begins. Steers for the flashes of the guns and finds the Monmouth','Zu Beginn weit zurück. Steuert auf das Mündungsfeuer zu und findet die Monmouth']
}

export default steamBattle({
  id:'coronel',title:['Battle of Coronel','Seegefecht bei Coronel'],colours:['#2d5f8f','#4a4f45'],commands:['Rear-Admiral Cradock','Vice-Admiral von Spee'],
  plan,chart:{metres:150,height:1130,west:-74.95,north:-35.92,near:80},sail,
  armies:[['British','Briten'],['Germans','Deutsche']],
  phases:[
    [['1 November 1914 16:20','1. November 1914 16:20'],['Smoke to the north','Rauch im Norden'],['The German East Asia Squadron has crossed the Pacific. Cradock looks for it off Chile with two old armoured cruisers, a light cruiser and an armed liner. He has left the slow battleship Canopus 300 miles behind. Both admirals believe they are hunting a single ship. At 16:40 the Glasgow makes out the Scharnhorst and the Gneisenau.','Das deutsche Ostasiengeschwader hat den Pazifik überquert. Cradock sucht es vor Chile mit zwei alten Panzerkreuzern, einem Kleinen Kreuzer und einem bewaffneten Passagierdampfer. Das langsame Linienschiff Canopus hat er 300 Seemeilen zurückgelassen. Beide Admirale glauben, ein einzelnes Schiff zu jagen. Um 16:40 erkennt die Glasgow die Scharnhorst und die Gneisenau.']],
    ['17:40',['Racing the sun','Wettlauf mit der Sonne'],['Cradock forms his line and turns towards the enemy. The low sun behind him blinds the German gunners, and he wants to fight before it sets. Spee turns away and keeps 16 kilometres off. In a heavy sea from the south both lines steam side by side and wait for the evening.','Cradock bildet seine Linie und dreht auf den Feind zu. Die tiefe Sonne in seinem Rücken blendet die deutschen Kanoniere, und er will kämpfen, bevor sie untergeht. Spee dreht ab und hält 16 Kilometer Abstand. Bei schwerer See von Süden laufen beide Linien nebeneinander her und warten auf den Abend.']],
    ['18:55',['After sunset','Nach Sonnenuntergang'],['The sun goes down and the light changes sides. The British stand black against the glowing sky, the Germans fade into the dusk below the coast. At 19:04 Spee opens fire at 11 kilometres. The third salvo of the Scharnhorst puts the forward gun of the Good Hope out of action.','Die Sonne geht unter, und das Licht wechselt die Seite. Die Briten stehen schwarz vor dem glühenden Himmel, die Deutschen verschwimmen im Dämmer vor der Küste. Um 19:04 eröffnet Spee auf 11 Kilometer das Feuer. Die dritte Salve der Scharnhorst setzt das vordere Geschütz der Good Hope außer Gefecht.']],
    ['19:18',['Fire on board','Feuer an Bord'],['Spray breaks over the lower British guns, and their crews are reservists with little practice. The German ships are the best shots of their navy. Good Hope and Monmouth burn, and the flames show the enemy where to aim. The Monmouth yaws out of the line. Cradock keeps closing the range.','Gischt schlägt über die unteren britischen Geschütze, und ihre Besatzungen sind Reservisten mit wenig Übung. Die deutschen Schiffe sind die besten Schützen ihrer Marine. Good Hope und Monmouth brennen, und die Flammen zeigen dem Feind das Ziel. Die Monmouth schert aus der Linie. Cradock verringert den Abstand weiter.']],
    ['19:42',['The Good Hope blows up','Die Good Hope explodiert'],['The flagship turns towards the enemy as if for a last effort and loses way. At ten to eight a column of flame rises 60 metres between her funnels. The glow of the wreck is seen for a short time, then it is dark. Cradock and his crew of about 900 are dead.','Das Flaggschiff dreht wie zu einem letzten Versuch auf den Feind zu und verliert Fahrt. Um zehn vor acht steigt zwischen den Schornsteinen eine Flammensäule 60 Meter hoch. Kurze Zeit sieht man noch das Glühen des Wracks, dann ist es dunkel. Cradock und seine rund 900 Mann sind tot.']],
    ['20:00',['The Glasgow leaves','Die Glasgow geht'],['The Monmouth turns her stern to the sea, for her bow is filling with water. The Glasgow signals to her and gets no useful answer. As the moon comes out, German ships appear. Captain Luce cannot help and runs west at full speed to warn the Canopus.','Die Monmouth dreht das Heck gegen die See, weil ihr Bug vollläuft. Die Glasgow signalisiert ihr und erhält keine brauchbare Antwort. Als der Mond hervorkommt, tauchen deutsche Schiffe auf. Kapitän Luce kann nicht helfen und läuft mit voller Fahrt nach Westen, um die Canopus zu warnen.']],
    ['20:44',['The end of the Monmouth','Das Ende der Monmouth'],['The Nürnberg, late for the battle, finds the Monmouth in the moonlight. The British ship lies over so far that her guns cannot fire. The Germans stop shooting and wait for her to surrender. Her flag stays up, and the engines are still turning. The Nürnberg fires again, and at about nine the cruiser capsizes. In this sea no boat can be lowered.','Die Nürnberg, zu spät für das Gefecht, findet die Monmouth im Mondlicht. Das britische Schiff liegt so weit über, dass seine Geschütze nicht feuern können. Die Deutschen stellen das Feuer ein und warten auf die Übergabe. Die Flagge bleibt oben, und die Maschinen laufen noch. Die Nürnberg schießt wieder, und gegen neun kentert der Kreuzer. Bei dieser See lässt sich kein Boot aussetzen.']],
    ['21:12',['The first defeat in a hundred years','Die erste Niederlage seit hundert Jahren'],['About 1,600 British sailors are dead, three Germans wounded. Britain sends two battle cruisers to the South Atlantic at once. In Valparaíso Spee is given flowers. They will do nicely for my grave, he is said to have answered. His ships have fired more than 2,000 shells and cannot replace them.','Etwa 1.600 britische Seeleute sind tot, drei Deutsche verwundet. Großbritannien schickt sofort zwei Schlachtkreuzer in den Südatlantik. In Valparaíso schenkt man Spee Blumen. Sie taugten gut für sein Grab, soll er geantwortet haben. Seine Schiffe haben mehr als 2.000 Granaten verschossen und können sie nicht ersetzen.']]
  ],
  ships,fates,types:{Steamer:'otranto'},
  burning:{GHO:['19:08','19:58'],MON:['19:08','20:00']},
  sinking:{GHO:[4.52,4.96,30,-10],MON:[6.55,6.96,-150,-6]},
  gone:{GHO:4.96,MON:6.96},
  fire:[
    ['19:04','19:48','SCH-GHO GHO-SCH GNE-MON'],['19:05','19:38','MON-GNE GLA-LEI LEI-GLA'],['19:09','19:50','DRE-GLA'],['19:48','19:58','GNE-GLA LEI-GLA GLA-LEI SCH-MON'],['20:47','20:56','NUR-MON']
  ],
  fights:[
    ['19:04','20:00',[-36.94,-73.87],['Fight in the dusk','Gefecht in der Dämmerung'],'GHO MON GLA SCH GNE LEI DRE'],
    ['20:44','21:05',[-36.86,-73.9],['End of the Monmouth','Ende der Monmouth'],'MON NUR']
  ],
  sea:{
    ensigns:['white','germanWar'],nations:[0,3],wind:180,swell:180,touch:[],
    sky:[[0,28,268,.45,2.1,.3],[1,11,256,.5,2.2,.3],[1.99,1.5,249,.5,2.2,.3],[2,-1,248,.5,2.2,.3],[3,-6,245,.55,2.2,.35],[4,-10,241,.6,2.1,.35],[5,-13,236,.6,2.1,.35],[7,-15,225,.6,2,.35]],
    moon:[[0,2,80],[7,30,55]],
    shots:[[0,'GLA',240,30,8],[.99,'GLA',260,50,9],[1,'GHO',330,60,8],[1.99,'GHO',360,110,9],[2,'SCH',330,250,8],[2.5,'SCH',340,275,8],[2.99,'GNE',360,300,9],[3,'MON',300,95,8],[3.5,'MON',300,70,8],[3.99,'GHO',330,60,9],[4,'GHO',300,100,8],[4.5,'GHO',300,80,8],[4.99,'GLA',330,60,9],[5,'GLA',300,60,8],[5.99,'GLA',330,100,9],[6,'MON',280,150,8],[6.5,'MON',270,170,8],[6.95,'MON',300,190,9],[6.99,'NUR',300,200,9],[7,'NUR',300,240,8]],
    views:[['GHO'],['MON'],['GLA'],['OTR'],['SCH'],['GNE'],['LEI'],['NUR']]
  },
  strengthNote:['Main guns, from 10 to 23 centimetres.','Hauptgeschütze von 10 bis 23 Zentimetern.'],
  totals:[[['British','Briten'],['2 armoured cruisers, 1 light cruiser and 1 armed liner','2 Panzerkreuzer, 1 Kleiner Kreuzer und 1 bewaffneter Passagierdampfer'],['About 1,600 killed. Good Hope and Monmouth lost with all hands','Etwa 1.600 Tote. Good Hope und Monmouth mit der ganzen Besatzung verloren']],
    [['Germans','Deutsche'],['2 armoured cruisers and 3 light cruisers','2 Panzerkreuzer und 3 Kleine Kreuzer'],['3 wounded','3 Verwundete']]],
  notes:[
    ['Times, turns and ranges follow Corbett’s official history, which uses the reports of Spee and of the Glasgow. The ways between them and the position of the line are approximate.','Zeiten, Wendungen und Entfernungen folgen der amtlichen Darstellung von Corbett, die sich auf die Berichte Spees und der Glasgow stützt. Die Wege dazwischen und der Ort der Linie sind ungefähr.'],
    ['In the 3D view each phase is a scene of three minutes at true speed. The two lines, 5 to 16 kilometres apart, are brought closer together.','In der 3D-Ansicht ist jede Phase eine Szene von drei Minuten in echter Geschwindigkeit. Die beiden Linien, 5 bis 16 Kilometer voneinander entfernt, sind näher zusammengerückt.'],
    ['Models follow published lengths, beams and the layout of guns, funnels and masts. Dresden and Nürnberg share a model.','Die Modelle folgen veröffentlichten Längen, Breiten und der Anordnung von Geschützen, Schornsteinen und Masten. Dresden und Nürnberg teilen sich ein Modell.']
  ],
  links:[['J. S. Corbett, Naval Operations, vol. 1 (1920)','https://archive.org/details/navaloperations01corb?q=Coronel'],['1914-1918 Online: Battle of Coronel','https://encyclopedia.1914-1918-online.net/article/coronel-battle-of/']]
})
