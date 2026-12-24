import {seaBattle} from './build.js'
import ground,{shoals} from './algeciras-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
CAE|0|80|HMS Caesar|Capt Brenton · Rear-Admiral Saumarez|80|9|33||||yellow2|back
0 760 880 335; .8 610 660 335; 1.3 520 480 340; 1.65 488 402 345; 5.3 488 402 345; 5.8 478 380 320; 6.3 500 395 90; 7 640 450 105; 8 900 520 100
POM|0|74|HMS Pompée|Capt Stirling|74|15|69||ft5.2 z5.7||chequer|towed
0 590 770 345; .5 528 548 343; .85 481 345 343; 1 460 276 345; 1.8 459 275 345; 2.3 457 277 268; 5.4 458 278 262; 5.8 480 290 200; 6.3 550 330 110; 7 720 370 100; 8 1000 430 100
VEN|0|74|HMS Venerable|Capt Hood|74|8|25||zt2.8||yellow2|back
0 660 800 340; .7 565 530 338; 1.15 492 336 345; 5.4 492 336 345; 5.9 480 316 320; 6.35 520 350 100; 7 680 410 105; 8 950 470 100
AUD|0|74|HMS Audacious|Capt Peard|74|8|32||||yellow1|back
0 690 870 340; .7 565 640 338; 1.1 494 480 345; 5.4 494 480 345; 5.9 490 462 330; 6.4 525 480 100; 7 640 540 105; 8 900 600 100
SPE|0|74|HMS Spencer|Capt Darby|74|6|27||||yellow2|back
0 860 890 330; 1 700 650 325; 1.6 610 480 330; 2 590 440 340; 5.5 586 425 345; 6 590 410 60; 7 760 500 100; 8 1030 550 100
HAN|0|74|HMS Hannibal|Capt Ferris|74|75|66||m5.6 f6.6|7.96|yellow2|annibal
0 820 850 330; 1 650 560 325; 1.7 548 400 335; 1.9 528 368 345; 3 527 364 345; 3.4 506 262 345; 3.7 474 178 325; 3.85 440 158 275; 4 396 164 240; 4.2 352 200 208; 8 350 204 205
FOR|1|80|Formidable|Capt Lalonde · Rear-Admiral Linois|80||||||yellow2|afloat
0 436 304 345; 5 424 300 345; 5.25 424 300 345; 5.6 398 302 250; 5.9 378 304 230; 6.3 372 308 345; 8 371 308 345
DES|1|74|Desaix|Capt Christy-Pallière|74||||mt4.6||yellow1|aground
0 444 394 345; 5 434 391 345; 5.3 430 393 330; 5.7 392 408 250; 6.1 340 424 235; 8 339 424 235
IND|1|80|Indomptable|Capt Moncousu|80||||ft4.4||yellow2|aground
0 454 484 345; 5 446 480 345; 5.3 448 488 290; 5.6 452 508 165; 6 490 548 130; 6.2 514 562 125; 8 515 563 125
MUI|1|frigate|Muiron|Capt Martinencq|40||||||yellow1|afloat
0 470 546 345; 5 460 542 345; 5.4 452 548 260; 6 424 562 220; 8 423 563 220
GNA|2|schooner|Gunboats off Santiago~Kanonenboote vor Santiago||4||||||black|boats
0 350 330 60; 3 352 322 40; 8 340 330 50
GNB|2|schooner|Gunboats off the Almirante tower~Kanonenboote vor dem Torre del Almirante||7||||||black|boats
0 330 120 100; 3.6 336 118 120; 4.3 356 146 170; 8 350 140 175
GNC|2|schooner|Gunboats near Isla Verde~Kanonenboote bei der Isla Verde||3||||||black|boats
0 436 640 60; 2 446 632 40; 8 440 640 50
SAN|2|fort|Santiago battery~Batterie Santiago||5||||||black|fort
0 272 318 0
ISL|2|fort|Isla Verde battery~Batterie Isla Verde||7||||||black|fort
0 492 594 90`

const fates={
  back:['Returns to Gibraltar','Kehrt nach Gibraltar zurück'],
  towed:['Badly damaged, towed to Gibraltar','Schwer beschädigt nach Gibraltar geschleppt'],
  annibal:['Runs aground and surrenders. Becomes the French Annibal','Läuft auf Grund und ergibt sich. Wird zur französischen Annibal'],
  afloat:['Stays afloat','Bleibt flott'],
  aground:['Runs ashore on purpose and is refloated','Läuft absichtlich auf Grund und kommt wieder frei'],
  boats:['Five of the fourteen gunboats are sunk or driven ashore','Fünf der vierzehn Kanonenboote werden versenkt oder auf den Strand getrieben'],
  fort:['Fires to the end','Feuert bis zum Schluss']
}

export default seaBattle({
  id:'algeciras',title:['Battle of Algeciras','Seeschlacht von Algeciras'],colours:['#a81f2d','#2459a8','#c98a12'],
  commands:['Saumarez','Linois'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen'],['Spanish','Spanier']],
  phases:[
    ['07:50',['Into the bay','In die Bucht'],['Linois is on his way to Cadiz with three ships of the line and a frigate. Close to Gibraltar he has taken shelter under the Spanish guns of Algeciras. Saumarez comes round Cabrita Point with six ships of the line. The wind is weak, so his ships arrive one by one.','Linois ist mit drei Linienschiffen und einer Fregatte nach Cádiz unterwegs. Nahe Gibraltar hat er unter den spanischen Kanonen von Algeciras Schutz gesucht. Saumarez kommt mit sechs Linienschiffen um die Punta Carnero. Der Wind ist schwach, darum treffen seine Schiffe einzeln ein.']],
    ['08:45',['Pompée anchors','Die Pompée ankert'],['Pompée passes the whole French line under fire and anchors close to the bow of Formidable. Audacious and Venerable are becalmed and anchor further off than they should.','Die Pompée läuft unter Feuer an der ganzen französischen Linie vorbei und ankert dicht am Bug der Formidable. Audacious und Venerable verlässt der Wind, sie ankern weiter draußen als geplant.']],
    ['09:20',['All six are there','Alle sechs sind da'],['Caesar anchors ahead of Audacious, Hannibal beside her. Spencer has drifted too far off. The current turns Pompée with her bow towards Formidable, and she can use only her foremost guns.','Die Caesar ankert vor der Audacious, die Hannibal neben ihr. Die Spencer ist zu weit abgetrieben. Die Strömung dreht die Pompée mit dem Bug zur Formidable, sie kann nur noch ihre vordersten Geschütze einsetzen.']],
    ['10:12',['Hannibal is sent round','Die Hannibal soll umgehen'],['Saumarez orders Hannibal to rake the French flagship. Captain Ferris cuts his cable and sails north to get between Formidable and the shore.','Saumarez befiehlt der Hannibal, das französische Flaggschiff der Länge nach zu beschießen. Kapitän Ferris kappt das Ankertau und segelt nach Norden, um zwischen die Formidable und das Ufer zu kommen.']],
    ['11:00',['Hannibal aground','Die Hannibal sitzt fest'],['Near the Almirante tower Hannibal runs aground. She fights on under fire from Formidable, the batteries and the gunboats.','Nahe dem Torre del Almirante läuft die Hannibal auf Grund. Sie kämpft weiter, beschossen von der Formidable, den Batterien und den Kanonenbooten.']],
    ['11:15',['Linois cuts his cables','Linois lässt die Taue kappen'],['A light breeze comes up from the north-east. Linois orders his ships to run ashore, so that nobody else can get behind them. Formidable anchors again in very shallow water.','Eine leichte Brise kommt aus Nordosten auf. Linois lässt seine Schiffe auf den Strand laufen, damit ihm niemand mehr in den Rücken kommt. Die Formidable ankert in ganz flachem Wasser von neuem.']],
    ['12:30',['Out of reach','Außer Reichweite'],['Desaix lies in front of the town, Indomptable off Isla Verde. The British cut their cables as well to follow, but wind and current are against them. Boats tow the battered Pompée out of the fire.','Die Desaix liegt vor der Stadt, die Indomptable vor der Isla Verde. Auch die Briten kappen ihre Taue, um zu folgen, doch Wind und Strömung sind gegen sie. Boote schleppen die zerschossene Pompée aus dem Feuer.']],
    ['13:35',['Saumarez gives up','Saumarez gibt auf'],['The squadron withdraws to Gibraltar. Hannibal has to be left behind.','Das Geschwader zieht sich nach Gibraltar zurück. Die Hannibal muss zurückbleiben.']],
    ['14:00',['Hannibal surrenders','Die Hannibal ergibt sich'],['With two masts gone and 75 men dead, Ferris hauls down his flag. The French later hoist it upside down, and a British boat that comes to help is captured too. Six days later the two sides meet again in the Strait of Gibraltar.','Zwei Masten sind verloren, 75 Mann tot, Ferris lässt die Flagge einholen. Die Franzosen setzen sie später verkehrt herum, und ein britisches Boot, das zu Hilfe kommt, wird ebenfalls gefangen. Sechs Tage später treffen beide Seiten in der Straße von Gibraltar wieder aufeinander.']]
  ],
  ships,fates,grapples:[],
  guns:`.55 .75 ISL POM;.6 .85 MUI POM;.68 .95 IND POM;.75 1 DES POM;.95 5.2 POM FOR;.9 5.2 FOR POM;1.15 5.3 AUD IND;1.12 5.2 IND AUD;1.2 2 VEN FOR;2 5.3 VEN DES;1.7 5.2 DES CAE;1.7 5.3 CAE DES;2 3 HAN DES;1.3 5.2 MUI AUD;1.5 6.3 ISL AUD;2.2 5 SPE FOR;2.3 5.4 SAN POM
4.1 6.5 HAN FOR;4.05 5.2 FOR HAN;6.2 7.7 FOR HAN;4.1 7.8 SAN HAN;4.2 7.7 GNB HAN;4.3 7 HAN GNB;4.4 7.3 GNA HAN;5.7 6.3 CAE DES;5.8 6.4 AUD IND;5.7 6.3 VEN FOR;6.2 6.6 IND AUD;2 5 GNC AUD`,
  fights:[[.95,5.3,446,290,['Pompée and Formidable','Pompée und Formidable'],'POM FOR VEN'],[1.7,5.3,462,398,['Caesar and Desaix','Caesar und Desaix'],'CAE DES HAN VEN'],[1.15,5.3,472,482,['Audacious and Indomptable','Audacious und Indomptable'],'AUD IND MUI'],[4.1,7.9,350,204,['Hannibal aground','Die Hannibal auf Grund'],'HAN FOR SAN GNA GNB']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:5,wind:300,swell:140,anchored:true,ensigns:['blueEnsign','french','spanish'],nations:[0,1,2],flags:{CAE:'blue'},ground,shoals,
    towns:[{at:[[286,392],[268,372],[238,378],[212,420],[222,484],[262,506],[298,498],[292,440]],step:20,spires:[[258,421,30]]},{at:[[312,560],[284,556],[276,600],[318,612]],step:24},{at:[[272,186],[268,186],[268,190],[272,190]],step:90,spires:[[262,190,16]]}],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,35,86,.3,.35,.5],[1,46,94,.3,.3,.45],[2,53,100,.3,.3,.45],[3,63,112,.3,.3,.45],[4,71,132,.32,.3,.45],[5,73,141,.32,.35,.45],[6,75,208,.32,.35,.45],[7,65,243,.32,.35,.45],[8,61,251,.32,.35,.45]],
    shots:[[0,'POM',420,320,9],[1,'POM',330,250,10],[2,'CAE',380,290,10],[3,'HAN',400,290,10],[4,'HAN',340,225,10],[5,'FOR',400,245,11],[6,'DES',420,280,10],[7,'CAE',480,280,9],[8,'HAN',300,215,10]],
    views:[[['Whole battle','Ganze Schlacht'],[440,400],2300,285,24],['CAE'],['POM'],['HAN'],['AUD'],['FOR'],['DES'],['IND']]
  },
  totals:[[['British','Briten'],['6 ships of the line','6 Linienschiffe'],['373 killed, wounded and missing, Hannibal lost','373 Tote, Verwundete und Vermisste, Hannibal verloren']],
    [['French','Franzosen'],['3 ships of the line and a frigate','3 Linienschiffe und eine Fregatte'],['306 killed and 280 wounded by their own report, no ship lost','Nach eigenem Bericht 306 Tote und 280 Verwundete, kein Schiff verloren']],
    [['Spanish','Spanier'],['Batteries on shore and 14 gunboats','Batterien an Land und 14 Kanonenboote'],['5 gunboats lost','5 Kanonenboote verloren']]],
  notes:[
    ['The order of the ships, the times and who anchored where follow Clowes. The exact distances and the ways of the ships between their anchorages are reconstructed.','Reihenfolge der Schiffe, Zeiten und Ankerplätze folgen Clowes. Die genauen Abstände und die Wege der Schiffe zwischen den Ankerplätzen sind rekonstruiert.'],
    ['The chart shows the bay without the modern port, which has swallowed Isla Verde and the old shore. The former coastline, the island and the shallows are drawn roughly, the hills are those of today. The place of the Almirante tower is approximate.','Die Karte zeigt die Bucht ohne den heutigen Hafen, der die Isla Verde und das alte Ufer verschluckt hat. Alte Küstenlinie, Insel und Untiefen sind grob gezeichnet, die Hügel sind die von heute. Die Lage des Torre del Almirante ist ungefähr.'],
    ['The wind was north-westerly at first and light north-easterly from eleven; the scene keeps the first wind. Each group of gunboats is shown as one vessel. Houses are invented, and the colours of the ships’ sides are assumed.','Der Wind kam erst aus Nordwest, ab elf schwach aus Nordost; die Darstellung behält den ersten Wind bei. Jede Gruppe von Kanonenbooten ist als ein Schiff gezeigt. Die Häuser sind erfunden, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft']]
})
