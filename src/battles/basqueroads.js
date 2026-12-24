import {seaBattle} from './build.js'
import ground,{shoals} from './basqueroads-ground.js'

// The format of a ship is described in trafalgar.js. Fire ships carry a letter, because most of their names are not known.
const ships=`
IMP|0|frigate|HMS Imperieuse|Capt Cochrane|38|3|11||||yellow1|afloat
0 125 240 315; 4.2 125 240 315; 4.65 200 305 140; 5.15 290 420 150; 5.65 370 545 150; 6.1 450 660 145; 6.4 500 716 130; 8.4 500 716 130; 8.88 440 650 325; 9 440 650 325
AIG|0|frigate|HMS Aigle|Capt Wolfe|36|0|0||||yellow1|afloat
0 92 190 315; 4.5 92 190 315; 5 148 244 140; 5.5 180 284 140; 6 280 392 140; 6.5 384 482 130; 6.95 456 520 120; 8.15 456 520 120; 8.88 330 380 315; 9 330 380 315
UNI|0|frigate|HMS Unicorn|Capt Hardyman|32|0|0||||yellow1|afloat
0 135 170 315; 4.5 135 170 315; 5 180 220 140; 5.5 220 262 140; 6 324 378 140; 6.5 424 454 130; 6.95 486 498 130; 8.15 486 498 130; 8.88 390 390 315; 9 390 390 315
HPA|0|frigate|HMS Pallas|Capt Seymour|32|0|0||||yellow1|afloat
0 72 150 315; 4.6 72 150 315; 5 118 200 140; 5.6 200 306 140; 6.1 300 420 140; 6.6 398 512 130; 7.1 454 552 110; 8.15 454 552 110; 8.88 396 590 315; 9 396 590 315
IDF|0|frigate|HMS Indefatigable|Capt Rodd|44|0|0||||yellow1|afloat
0 270 236 315; 5.4 270 236 315; 5.9 312 354 160; 6.4 380 500 150; 6.8 428 574 140; 7 440 584 120; 8.15 440 584 120; 8.88 350 440 315; 9 350 440 315
EME|0|frigate|HMS Emerald|Capt Maitland|36|0|0||||yellow1|afloat
0 700 250 315; 5 700 250 315; 5.6 650 330 200; 6.2 590 410 215; 6.9 540 478 210; 7.1 530 490 200; 8.15 530 490 200; 8.88 420 390 315; 9 420 390 315
VLT|0|74|HMS Valiant|Capt Bligh|74|0|0||||yellow2|afloat
0 70 96 315; 4.3 70 96 315; 5 142 204 140; 5.7 236 336 140; 6.3 330 480 145; 6.9 416 606 140; 7.15 436 624 120; 8.15 436 624 120; 8.88 350 500 315; 9 350 500 315
REV|0|74|HMS Revenge|Capt Kerr|74|5|13||||chequer|afloat
0 112 72 315; 4.3 112 72 315; 5 196 172 140; 5.7 280 300 140; 6.3 362 440 145; 6.9 438 536 130; 7.1 452 484 100; 7.2 454 482 100; 8.15 454 482 100; 8.88 350 360 315; 9 350 360 315
THE|0|74|HMS Theseus|Capt Beresford|74|0|1||||yellow2|afloat
0 36 120 315; 5.4 36 120 315; 6.2 176 268 140; 7 316 424 140; 7.4 370 500 150; 8.15 370 500 150; 8.88 300 410 315; 9 300 410 315
CAE|0|80|HMS Caesar|Capt Richardson · Rear-Admiral Stopford|80|4|0||||yellow2|caesar
0 40 80 315; 5.8 40 80 315; 6.6 168 238 140; 7.4 280 420 150; 7.85 320 530 160; 8.15 320 530 160; 8.88 262 440 315; 9 262 440 315
CAL|0|120|HMS Caledonia|Capt Neale · Admiral Gambier|120||||||chequer|far
0 28 44 315; 4.6 28 44 315; 5.4 108 128 140; 9 108 128 315
ETN|0|brig|HMS Aetna~HMS Aetna (Mörserschiff)|Commander Godfrey|10||||||black|afloat
0 322 268 315; 4.6 322 268 315; 5.2 356 400 170; 5.8 420 556 155; 6 432 576 130; 7.3 432 576 130; 8 540 600 95; 8.88 700 640 100; 9 700 640 100
FOX|0|brig|HMS Foxhound|Commander Greene|18||||||black|afloat
0 296 210 315; 5.6 296 210 315; 6.4 366 420 165; 6.9 410 462 135; 9 410 462 315
INS|0|brig|HMS Insolent|Lieut Morris|14||||||black|afloat
0 236 200 315; 4.6 236 200 315; 5.3 340 360 150; 5.9 412 520 150; 6.4 446 634 140; 8.2 446 634 140; 8.88 400 560 325; 9 400 560 325
CNF|0|brig|HMS Conflict|Lieut Batt|12||||||black|afloat
0 740 300 315; 4.6 740 300 315; 5.4 610 420 225; 6 560 494 200; 7.3 560 494 200; 8.1 640 590 125; 8.88 752 648 110; 9 752 648 110
GRW|0|brig|HMS Growler|Lieut Crossman|12||||||black|afloat
0 770 260 315; 4.8 770 260 315; 5.6 650 392 225; 6.2 576 480 200; 7.3 576 480 200; 8.1 664 574 125; 8.88 776 616 120; 9 776 616 120
BEA|0|brig|HMS Beagle|Capt Newcombe|18||||||black|afloat
0 736 216 315; 4.4 736 216 315; 5.2 600 400 225; 6 500 496 215; 6.6 492 560 160; 6.8 506 572 90; 7.3 506 572 90; 8 640 606 100; 8.88 828 664 110; 9 828 664 110
RED|0|brig|HMS Redpole|Commander Joyce|10||||||black|light
0 390 170 315; 9 390 170 315
LYR|0|brig|HMS Lyra|Commander Bevians|10||||||black|light
0 286 440 315; 9 286 440 315
MED|0|frigate|HMS Mediator|Commander Wooldridge|32|1|4||||black|spent
0 214 118 315; .5 214 118 315; .8 214 118 230; 1.02 214 118 160; 1.4 250 236 162; 2 316 408 160; 2.3 344 458 135; 2.8 402 506 125; 3.45 470 590 140
XPA|0|brig|Cochrane’s explosion vessel~Cochranes Sprengschiff|Capt Cochrane|0||||||black|spent
0 240 140 315; .5 240 140 315; .8 240 140 230; 1.02 240 140 160; 1.4 270 260 165; 2.06 326 446 160
XPB|0|brig|Second explosion vessel~Zweites Sprengschiff||0||||||black|spent
0 196 146 315; .5 196 146 315; .8 196 146 230; 1.02 196 146 160; 1.45 240 270 160; 2.18 324 484 155
FAA|0|brig|Fire ship A~Brander A||0||||||black|spent
0 150 130 315; .5 150 130 315; .8 150 130 230; 1.02 150 130 160; 1.6 166 280 170; 2 196 400 160; 2.4 214 430 150; 9 214 430 150
FAB|0|brig|Fire ship B~Brander B||0||||||black|spent
0 176 96 315; .5 176 96 315; .8 176 96 230; 1.02 176 96 160; 1.6 204 250 165; 2.4 272 480 160; 2.7 288 512 150; 9 288 512 150
FAC|0|brig|Fire ship C~Brander C||0||||||black|spent
0 262 100 315; .5 262 100 315; .8 262 100 230; 1.02 262 100 160; 1.6 330 220 150; 2.1 390 320 150; 2.3 412 344 140; 9 412 344 140
FAD|0|brig|Fire ship D~Brander D||0||||||black|spent
0 236 76 315; .5 236 76 315; .8 236 76 230; 1.02 236 76 160; 1.6 270 220 160; 2.3 332 420 158; 2.75 420 466 100; 3.1 480 478 100; 3.9 640 600 130; 9 640 600 130
FAE|0|brig|Fire ship E~Brander E||0||||||black|spent
0 206 56 315; .5 206 56 315; .8 206 56 230; 1.02 206 56 160; 1.6 250 190 162; 2.4 336 440 155; 2.9 430 494 105; 3.25 518 502 95; 3.5 540 524 150; 4 620 640 140; 9 620 640 140
FAF|0|brig|Fire ship F~Brander F||0||||||black|spent
0 170 160 315; .5 170 160 315; .8 170 160 230; 1.02 170 160 160; 1.7 240 320 155; 2.45 330 500 150; 3 400 570 135; 3.8 486 690 150; 9 486 690 150
FAG|0|brig|Fire ship G~Brander G||0||||||black|spent
0 290 130 315; .5 290 130 315; .8 290 130 230; 1.02 290 130 160; 1.6 330 270 165; 2.35 372 412 160; 2.8 440 540 140; 3.4 540 650 130; 9 540 650 130
FAH|0|brig|Fire ship H~Brander H||0||||||black|spent
0 140 64 315; .5 140 64 315; .8 140 64 230; 1.02 140 64 160; 1.7 150 200 175; 2.2 110 300 200; 9 110 300 200
BAT|1|fort|Battery on Île d’Aix~Batterie auf der Île d’Aix||30||||||black|battery
0 452 344 80
CLC|1|50|Calcutta|Capt Lafon|50|0|12|||6.15|black|blown
0 440 425 345; 2.72 440 425 345; 3.1 470 500 150; 3.6 530 640 160; 4 566 726 150; 4.2 576 744 140; 9 576 744 140
CAS|1|74|Cassard|Capt Faure|74|5|15||||yellow2|river
0 440 443 345; 4.75 440 443 345; 5.2 540 470 105; 5.9 720 580 120; 6.6 900 652 110; 6.8 924 660 110; 9 924 660 110
REG|1|74|Régulus|Capt Lucas|74||||||yellow2|river
0 440 461 345; 2.75 440 461 345; 3.1 480 480 120; 3.6 544 532 130; 3.8 550 538 130; 4.3 550 538 130; 4.9 660 604 115; 5.6 830 660 110; 5.8 850 668 110; 9 850 668 110
OCE|1|120|Océan|Capt Rolland · Vice-Admiral Allemand|120|50|0||||yellow2|river
0 440 479 345; 2.6 440 479 345; 3 510 500 110; 3.12 526 504 110; 4.25 526 504 110; 4.8 634 570 118; 5.5 810 670 115; 5.8 862 692 110; 9 862 692 110
VAR|1|80|Ville de Varsovie|Capt Cuvillier|80|||100||6.96|yellow2|burnt
0 440 497 345; 2.7 440 497 345; 3.1 470 530 140; 3.4 490 544 120; 9 490 544 120
FOU|1|80|Foudroyant|Capt Henri · Rear-Admiral Gourdon|80||||||yellow2|river
0 440 515 345; 4.7 440 515 345; 5.2 560 512 100; 5.9 740 606 120; 6.6 940 690 112; 6.8 960 698 110; 9 960 698 110
ELB|1|frigate|Elbe|Capt Bellenger|40||||||yellow1|river
0 464 416 345; 2.7 464 416 345; 3.2 540 416 95; 4 790 500 112; 4.3 824 516 110; 4.8 850 540 140; 5.6 980 700 140; 6 1040 780 140; 9 1040 780 140
TOU|1|74|Tourville|Capt Lacaille|74||||||yellow2|river
0 464 434 345; 2.75 464 434 345; 3.2 560 510 130; 3.9 740 670 130; 4.3 790 722 120; 9 790 722 120
AQU|1|74|Aquilon|Capt Maingon|74|1|0|||6.99|yellow1|burnt
0 464 452 345; 2.7 464 452 345; 3.1 494 520 150; 3.4 516 552 140; 9 516 552 140
JEM|1|74|Jemmapes|Capt Favreau|74||||||yellow2|river
0 464 470 345; 2.75 464 470 345; 3.2 520 540 130; 3.6 566 558 120; 4.35 566 558 120; 5 690 640 118; 5.7 870 724 115; 5.9 890 732 110; 9 890 732 110
PAT|1|74|Patriote|Capt Mahé|74||||||yellow1|river
0 464 488 345; 2.7 464 488 345; 3.1 540 540 125; 3.9 750 700 125; 4.2 806 744 120; 4.5 806 744 120; 5.2 930 742 95; 5.8 1040 830 140; 9 1040 830 140
TON|1|74|Tonnerre|Capt La Roncière|74||||||yellow2|exploded
0 464 506 345; 2.7 464 506 345; 3.05 512 526 110; 3.7 660 650 130; 4 686 690 135; 9 686 690 135
PAL|1|frigate|Pallas|Capt Le Bigot|40||||||yellow1|river
0 366 430 345; 2.4 366 430 345; 3 470 390 95; 3.7 680 430 110; 4.4 870 552 120; 4.8 910 590 135; 5.6 1010 740 145; 6 1070 820 140; 9 1070 820 140
HOR|1|frigate|Hortense|Capt Halgan|40||||||yellow1|river
0 366 450 345; 2.4 366 450 345; 2.8 420 400 60; 3.3 540 440 105; 4.3 780 546 115; 5 910 630 130; 5.8 1040 740 130; 9 1040 740 130
IND|1|frigate|Indienne|Capt Proteau|40||||||yellow1|later
0 366 470 345; 2.35 366 470 345; 2.9 440 556 100; 3.4 560 520 80; 4 680 482 100; 9 680 482 100
JBA|1|74|Jean Bart (wreck)~Jean Bart (Wrack)||74|||||0|wreck|wreck
0 606 772 120`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  far:['Stays with the main fleet far outside','Bleibt mit der Hauptflotte weit draußen'],
  caesar:['Runs aground on the tail of the Boyart, floats again at 22:30','Läuft am Ende der Boyart auf Grund, kommt um 22:30 wieder frei'],
  light:['Anchors with lights to show the fire ships the way','Zeigt den Brandern vor Anker mit Lichtern den Weg'],
  spent:['Burnt or blown up as intended','Planmäßig verbrannt oder gesprengt'],
  battery:['Fires during the whole attack','Feuert während des ganzen Angriffs'],
  blown:['Abandoned, set alight by a boarding party and blown up','Verlassen, von einem Enterkommando angezündet und explodiert'],
  burnt:['Surrenders, then burnt by the British','Ergibt sich, dann von den Briten verbrannt'],
  exploded:['Set alight by her own crew and blown up','Von der eigenen Besatzung angezündet und explodiert'],
  river:['Gets off again and in the end reaches the Charente','Kommt wieder frei und erreicht am Ende die Charente'],
  later:['Burnt by her own crew on 16 April','Am 16. April von der eigenen Besatzung verbrannt'],
  wreck:['Wrecked on the Palles on 26 February','Am 26. Februar auf den Palles gestrandet']
}
// A fire ship burns down and has gone by the morning.
const course=(path,{fate})=>fate==='spent'?4.25:undefined

export default seaBattle({
  course,
  id:'basqueroads',title:['Battle of the Basque Roads','Schlacht auf der Reede der Île d’Aix'],colours:['#a81f2d','#2459a8'],
  commands:['Cochrane, Gambier','Allemand'],
  plan:{height:1000,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['11 April~11. April'.split('~'),['A fleet behind a boom','Eine Flotte hinter einer Sperre'],['The Brest fleet lies between the guns of the Île d’Aix and the shoals, in two lines, with three frigates in front. A boom of cables and tree trunks closes the entrance. Lord Cochrane has come with a plan for fire ships. Admiral Gambier finds it horrible, but the Admiralty insists.','Die Flotte aus Brest liegt zwischen den Kanonen der Île d’Aix und den Untiefen, in zwei Linien, davor drei Fregatten. Eine Sperre aus Tauen und Baumstämmen verschließt die Einfahrt. Lord Cochrane ist mit einem Plan für Brander gekommen. Admiral Gambier findet ihn abscheulich, doch die Admiralität besteht darauf.']],
    ['20:30',['The fire ships cast off','Die Brander legen ab'],['A pitch-dark night, a strong north-west wind and the tide with it. About twenty fire ships and two explosion vessels drift towards the French. Cochrane himself steers the first one, with 1,500 barrels of powder on board.','Stockdunkle Nacht, starker Nordwestwind und dazu die Flut. Etwa zwanzig Brander und zwei Sprengschiffe treiben auf die Franzosen zu. Das erste steuert Cochrane selbst, mit 1.500 Fässern Pulver an Bord.']],
    ['21:30',['Two explosions at the boom','Zwei Explosionen an der Sperre'],['The explosion vessels blow up close to the frigate Indienne. They do little harm, but cause terror. Many fire ships were lit too early and run aground. Then the heavy Mediator breaks through the boom.','Die Sprengschiffe fliegen dicht vor der Fregatte Indienne in die Luft. Sie richten wenig Schaden an, aber sie verbreiten Schrecken. Viele Brander sind zu früh angezündet und laufen auf Grund. Dann durchbricht die schwere Mediator die Sperre.']],
    ['22:00',['Cables cut in panic','In Panik gekappt'],['Burning ships drift among the French. Almost all cut their cables and are driven onto the shoals in the dark. Three of them collide. In Océan about fifty men die pushing a fire ship away.','Brennende Schiffe treiben zwischen den Franzosen. Fast alle kappen die Ankertaue und werden im Dunkeln auf die Untiefen getrieben. Drei stoßen zusammen. Auf der Océan sterben etwa fünfzig Mann, als sie einen Brander wegdrücken.']],
    ['05:48',['Eleven on shore','Elf auf Grund'],['At daybreak only Foudroyant and Cassard are still afloat. Cochrane signals to his admiral that half the fleet could destroy the enemy. Gambier acknowledges and does nothing.','Bei Tagesanbruch schwimmen nur noch Foudroyant und Cassard. Cochrane signalisiert seinem Admiral, die halbe Flotte könne den Gegner vernichten. Gambier bestätigt und tut nichts.']],
    ['13:00',['Cochrane goes in alone','Cochrane fährt allein hinein'],['One French ship after another floats free on the rising tide and makes for the Charente. Cochrane loses patience. He lets Imperieuse drift towards the enemy and signals that his ship is in distress.','Mit der Flut kommt ein französisches Schiff nach dem anderen frei und strebt zur Charente. Cochrane verliert die Geduld. Er lässt die Imperieuse auf den Gegner zutreiben und signalisiert, sein Schiff sei in Not.']],
    ['15:20',['Help at last','Endlich Hilfe'],['Imperieuse has forced Calcutta to give up. Now Gambier has to send ships of the line and frigates after her. They anchor in a half circle around the stranded ships.','Die Imperieuse hat die Calcutta zur Aufgabe gezwungen. Nun muss Gambier Linienschiffe und Fregatten nachschicken. Sie ankern im Halbkreis um die gestrandeten Schiffe.']],
    ['17:30',['Two flags come down','Zwei Flaggen fallen'],['Ville de Varsovie and Aquilon have hardly been able to fire back and surrender. Tonnerre is set on fire by her own crew.','Ville de Varsovie und Aquilon konnten sich kaum wehren und ergeben sich. Die Tonnerre wird von der eigenen Besatzung angezündet.']],
    ['20:00',['Explosions in the evening','Explosionen am Abend'],['Tonnerre blows up at half past seven, Calcutta, loaded with ammunition, an hour later. Caesar arrives with new fire ships and runs aground herself.','Um halb acht explodiert die Tonnerre, eine Stunde später die mit Munition beladene Calcutta. Die Caesar kommt mit neuen Brandern und läuft selbst auf Grund.']],
    ['13 April~13. April'.split('~'),['A victory that pleases nobody','Ein Sieg, der niemanden freut'],['The British burn their two prizes. Small ships attack Océan once more, then Gambier calls Cochrane back. Seven French ships of the line survive. Cochrane attacks Gambier in public, a court-martial acquits the admiral, and Cochrane’s career is ruined. Lafon, captain of Calcutta, is shot.','Die Briten verbrennen ihre beiden Prisen. Kleine Schiffe greifen noch einmal die Océan an, dann ruft Gambier Cochrane zurück. Sieben französische Linienschiffe überleben. Cochrane greift Gambier öffentlich an, ein Kriegsgericht spricht den Admiral frei, und Cochranes Laufbahn ist zerstört. Lafon, der Kapitän der Calcutta, wird erschossen.']]
  ],
  ships,fates,grapples:[],
  guns:`2.1 2.7 IND MED;2.1 2.7 HOR FAD;2.2 2.9 CLC FAG;2.3 3 REG FAD;2.4 3 OCE MED;2.3 3 VAR MED;2.3 2.9 BAT FAC;2.4 3.1 FOU FAF;5.9 6.15 ETN CLC;6.1 6.9 IMP CLC;6.2 6.9 IMP VAR;6.1 6.9 INS AQU;6.8 6.95 VLT VAR;6.75 6.95 REV VAR;6.8 6.95 IDF VAR;6.8 6.98 AIG AQU;6.8 6.98 UNI AQU;6.8 6.95 EME AQU;6.65 6.95 BEA AQU;6.3 6.9 VAR IMP;6.5 6.9 AQU BEA;6.2 8.2 BAT REV;6.3 7.4 BAT AIG;6 6.9 CNF AQU;8.8 9 BEA OCE;8.7 9 ETN REG;8.8 9 OCE BEA;8.8 9 REG ETN;8.8 9 CNF REG`,
  fire:{MED:[1.9,3.5],FAA:[1.5,3.9],FAB:[1.6,4],FAC:[1.8,4],FAD:[1.9,4.1],FAE:[2,4.1],FAF:[1.7,4],FAG:[1.8,4],FAH:[1.35,3.6],TON:[7,7.75],CLC:[7.25,8.1],VAR:[8.6,9.5],AQU:[8.6,9.5]},
  blast:{XPA:2.05,XPB:2.17,MED:3.44,TON:7.76,CLC:8.12},
  sinking:{FAA:[3.5,4.2],FAB:[3.6,4.2],FAC:[3.6,4.2],FAD:[3.7,4.2],FAE:[3.8,4.2],FAF:[3.6,4.2],FAG:[3.6,4.2],FAH:[3.2,4]},
  fights:[[1.9,2.6,332,455,['The boom is broken','Die Sperre bricht'],'XPA XPB MED IND HOR'],[2.6,3.6,500,500,['Fire among the fleet','Feuer in der Flotte'],'OCE TON PAT REG FAD FAE'],[6,7,500,545,['The stranded ships','Die gestrandeten Schiffe'],'VAR AQU IMP REV VLT IDF AIG UNI EME BEA'],[6,8.1,576,744,['Calcutta','Calcutta'],'CLC IMP ETN'],[8.7,9,850,670,['The last attack','Der letzte Angriff'],'BEA ETN CNF OCE REG']],
  sea:{
    printed:0,keep:[[0,0,1200,1000]],
    metres:10,wind:315,swell:310,anchored:true,moon:false,ensigns:['blueEnsign','french'],nations:[0,1],flags:{CAL:'blue',CAE:'blue'},ground,shoals,
    towns:[{at:[[446,288],[486,284],[492,306],[470,330],[450,334]],step:20,spires:[[466,300,22]]},{at:[[1030,516],[1050,490],[1064,520],[1100,540],[1110,580],[1070,580]],step:22,spires:[[1056,494,34]]}],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,14,268,.5,.9,.5],[.8,-10,300,.6,1,.6],[1,-14,304,.6,1.1,.6],[3,-14,325,.6,1.1,.7],[3.6,-14,50,.5,1,.8],[4,3,84,.45,.6,.9],[5,50,200,.4,.5,.4],[6,33,250,.4,.5,.4],[7,12,271,.4,.4,.5],[8,-10,298,.4,.4,.5],[9,53,180,.5,.5,.4]],
    shots:[[0,'OCE',620,140,11],[1,'MED',420,320,9],[2,'IND',560,320,9],[3,'OCE',420,60,9],[4,'OCE',900,110,12],[5,'IMP',380,130,9],[6,'IMP',420,100,9],[7,'AQU',480,60,10],[8,[620,715],900,25,9],[9,'OCE',560,80,10]],
    views:[[['Whole battle','Ganze Schlacht'],[520,480],5400,150,30],['IMP'],['MED'],['OCE'],['VAR'],['CLC'],['TON'],['BAT']]
  },
  totals:[[['British','Briten'],['11 ships of the line, 7 frigates, small vessels and more than 20 fire ships','11 Linienschiffe, 7 Fregatten, kleine Schiffe und über 20 Brander'],['About 13 killed and 30 wounded, no warship lost','Etwa 13 Tote und 30 Verwundete, kein Kriegsschiff verloren']],
    [['French','Franzosen'],['11 ships of the line, 4 frigates and the armed store ship Calcutta','11 Linienschiffe, 4 Fregatten und das bewaffnete Transportschiff Calcutta'],['3 ships of the line, Calcutta and a frigate lost, about 200 killed and wounded','3 Linienschiffe, die Calcutta und eine Fregatte verloren, etwa 200 Tote und Verwundete']]],
  notes:[
    ['The two lines at anchor, the boom, the places of the stranded ships and the times follow Clowes, who describes them after British and French accounts. The ways in between are reconstructed.','Die beiden Ankerlinien, die Sperre, die Orte der gestrandeten Schiffe und die Zeiten folgen Clowes, der sie nach britischen und französischen Berichten beschreibt. Die Wege dazwischen sind rekonstruiert.'],
    ['Eight fire ships stand for about twenty; nobody recorded their single ways. Gambier’s fleet lay further out than the map reaches, and only four of his ships of the line besides the flagship are shown. The mouth of the Charente is moved a little closer. The boom is drawn on the map only.','Acht Brander stehen für etwa zwanzig; ihre einzelnen Wege hat niemand festgehalten. Gambiers Flotte lag weiter draußen, als die Karte reicht, und nur vier seiner Linienschiffe außer dem Flaggschiff sind gezeigt. Die Mündung der Charente ist etwas näher gerückt. Die Sperre ist nur auf der Karte gezeichnet.'],
    ['The shoals are drawn roughly, the coast is that of today without Fort Boyard, which was built later. The French ships had taken down their topmasts, which is not shown. 3D ships are typical of their rate, their colours are assumed.','Die Untiefen sind grob gezeichnet, die Küste ist die von heute ohne das später gebaute Fort Boyard. Die französischen Schiffe hatten ihre Stengen gestrichen, was nicht gezeigt ist. Die 3D-Schiffe sind typisch für ihre Größe, ihre Farben sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Losses per ship','https://en.wikipedia.org/wiki/Battle_of_the_Basque_Roads_order_of_battle']]
})
