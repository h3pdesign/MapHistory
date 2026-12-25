import {seaBattle} from './build.js'
import {duels,squadrons} from './squadrons.js'
import ground from './fehmarn-ground.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below, by fleet.
const ships=`
PAT|0|50|Patientia|Admiral Pros Mund|48||||mt2.2|3.1|oak|patientia
LIN|0|50|Lindorm|Vice-Admiral Grabow|38||||m3|2.9|oak|lindorm
OLD|0|50|Oldenborg|Vice-Admiral von Jasmund|42||||ft2.8|3.2|oak|oldenborg
TLO|0|50|Tre Løver|Vice-Admiral Corfitz Ulfeldt|46||||mt2.9|3.3|oak|lover
PEL|0|50|Pelikan||36||||||oak|escaped
STM|0|frigate|Stormar||32|||||4.9|oak|aground
FID|0|frigate|Fides||28|||||3.7|oak|surrendered
DEL|0|frigate|Delmenhorst||28|||||4.95|oak|delmenhorst
NEP|0|frigate|Neptunus||28|||||4.95|oak|aground
NEL|0|frigate|Nelleblad||24|||||4.9|oak|aground
TOL|0|frigate|To Løver||22|||||4|oak|surrendered
KRF|0|frigate|Kronfisk||20|||||4.95|oak|aground
MKT|0|brig|Markat||16||||||oak|markat
LAM|0|brig|Lam||16||||||oak|escaped
HAV|0|brig|Havhest||14|||||4.2|oak|surrendered
HOJ|0|galley|Højenhald||8||||||merchant|wrecked
SML|1|frigate|Smålands Lejon|Admiral Carl Gustaf Wrangel|32||||mt2.1||oakBlue|wrangel
DRA|1|50|Drake||40||||||oakBlue|afloat
GOT|1|50|Göteborg||36||||||oakBlue|boards
REG|1|frigate|Regina|Major Abraham Duquesne|34||||||oakBlue|boards
LEO|1|50|Leopard||36||||||oakBlue|jasmund
TKR|1|frigate|Tre Kronor||32||||||oakBlue|jasmund
VFO|1|frigate|Västerviks Fortuna||24||||||oakBlue|fortuna
SVA|1|frigate|Svan||22||||||oakBlue|jasmund
MEE|1|brig|Meerman||||||||oakBlue|meerman
JAG|1|frigate|Jägare||26||||||oakBlue|chase
KAT|1|frigate|Katta||22||||||oakBlue|chase
HAF|1|frigate|Hafsfru||24||||||oakBlue|afloat
AKI|1|frigate|Akilles||22||||||oakBlue|afloat
GFO|1|brig|Gamla Fortuna||18||||||oakBlue|afloat
JUP|2|frigate|Jupiter|Admiral Maarten Thijssen|34||||||oakGreen|thijssen
DEP|2|50|Delphin||38||||||oakGreen|afloat
ENG|2|frigate|Engel||34||||||oakGreen|afloat
GKL|2|frigate|Gekroonde Liefde||31||||||oakGreen|afloat
KVS|2|frigate|Coninck van Sweden||28||||||oakGreen|afloat
CAM|2|frigate|Campen||26||||||oakGreen|afloat
RAV|2|frigate|Swarte Raven||26||||||oakGreen|afloat
ARE|2|frigate|Arent||22||||m2.6||oakGreen|arent
VLI|2|frigate|Vlissingen||24||||||oakGreen|afloat
NVL|2|frigate|Nieuw Vlissingen||24||||||oakGreen|afloat
MAT|2|frigate|St Matthuis||24||||||oakGreen|afloat
PAD|2|frigate|Patientia (Dutch)~Patientia (niederländisch)||24||||||oakGreen|afloat
NGO|2|frigate|Nieuw Gottenburg||22||||||oakGreen|afloat
LVH|2|frigate|Liefde van Hoorn||20||||||oakGreen|afloat
PRI|2|frigate|Prins||20||||||oakGreen|afloat
WVM|2|frigate|Wapen van Medenblik||20||||||oakGreen|afloat
POS|2|frigate|Posthorn||20||||||oakGreen|afloat
BRW|2|frigate|Brouwer||20||||||oakGreen|afloat
MRT|2|frigate|St Marten||20||||||oakGreen|afloat`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  patientia:['Boarded from both sides and taken. Admiral Mund is killed','Von beiden Seiten geentert und erobert. Admiral Mund fällt'],
  lindorm:['Set on fire by the fireship Meerman and burnt. Grabow is picked up by the Swedes','Vom Brander Meerman angezündet und verbrannt. Die Schweden fischen Grabow auf'],
  oldenborg:['Taken by the Västerviks Fortuna with three other ships. Von Jasmund is a prisoner','Von der Västerviks Fortuna und drei weiteren Schiffen erobert. Von Jasmund ist gefangen'],
  lover:['Sinks the Arent and beats off two ships, then a third one boards and takes her. Ulfeldt loses a leg and dies three days later','Versenkt die Arent und wehrt zwei Schiffe ab, dann entert und erobert sie ein drittes. Ulfeldt verliert ein Bein und stirbt drei Tage später'],
  escaped:['Escapes to Copenhagen','Entkommt nach Kopenhagen'],
  aground:['Runs aground off Lolland. The crew take to the boats, the Dutch refloat the ship','Läuft vor Lolland auf Grund. Die Besatzung geht in die Boote, die Niederländer bekommen das Schiff wieder frei'],
  delmenhorst:['Runs aground off Lolland, cannot be moved and is burnt by a fireship. Her wreck was found in 2020','Läuft vor Lolland auf Grund, lässt sich nicht bewegen und wird von einem Brander verbrannt. Ihr Wrack wurde 2020 gefunden'],
  surrendered:['Surrenders during the flight','Ergibt sich auf der Flucht'],
  markat:['Runs aground under the guns of the shore. The Danes refloat her later','Läuft im Schutz der Strandgeschütze auf Grund. Die Dänen machen sie später wieder flott'],
  wrecked:['A galley of eight guns. Runs aground under the shore and is wrecked','Eine Galeere mit acht Geschützen. Läuft unter Land auf Grund und ist verloren'],
  wrangel:['Tries to board the Patientia, misses her and has to repair her rigging','Will die Patientia entern, verfehlt sie und muss die Takelage reparieren'],
  boards:['Boards the Patientia','Entert die Patientia'],
  jasmund:['Helps to take the Oldenborg','Hilft bei der Eroberung der Oldenborg'],
  fortuna:['Takes the Oldenborg','Erobert die Oldenborg'],
  meerman:['Swedish fireship. Burns with the Lindorm','Schwedischer Brander. Verbrennt mit der Lindorm'],
  chase:['Sent after the Danish ships to leeward','Den dänischen Schiffen in Lee nachgeschickt'],
  thijssen:['Boards the Tre Løver, but her rudder is damaged and she has to let go','Entert die Tre Løver, muss aber mit beschädigtem Ruder loslassen'],
  arent:['Sunk by the Tre Løver, the only ship lost on the Swedish side','Von der Tre Løver versenkt, der einzige Verlust auf schwedischer Seite']
}

const paths=squadrons([
  ['PAT LIN OLD','0 390 240 165; 1 445 470 168; 1.5 460 545 165; 2 482 580 140; 2.5 500 592 120; 3.2 512 594 110; 6 545 590 105',14],
  ['TLO PEL STM FID DEL NEP NEL TOL KRF MKT LAM HAV HOJ','0 379 199 165; .9 440 410 160; 1.4 510 470 110; 2 620 470 75; 2.6 690 445 70',13],
  ['DRA TKR SVA HAF AKI GFO','0 488 716 335; 1 452 610 330; 1.7 415 520 335; 2.4 410 430 20; 3.2 480 400 80; 4 560 440 110; 5 600 480 140; 6 600 540 180',14],
  ['JUP DEP ENG GKL KVS CAM RAV ARE VLI NVL MAT PAD NGO LVH PRI WVM POS BRW MRT','0 570 672 335; 1 540 590 340; 1.5 560 545 20; 2.1 630 492 60; 3 770 390 55; 4 940 280 70; 4.8 1060 262 90; 6 1085 264 95',12.5]
],`
LIN 1.4 6 1.6 455 526 165; 2.3 465 552 160; 3 470 558 155; 4.6 478 562 150
OLD 1.4 6 1.6 448 503 165; 2.3 440 520 165; 3.2 436 528 160; 6 456 532 150
SML 0 6 0 480 695 335; 1 438 570 335; 1.5 428 505 330; 2 405 440 330; 2.6 390 395 350; 3.4 430 360 60; 4.4 480 420 160; 6 510 540 170
GOT 0 6 0 498 742 335; 1 470 650 340; 1.6 480 610 335; 2.1 487 583 325; 2.6 502 592 300; 3.2 512 594 290; 6 530 590 290
REG 0 6 0 505 757 335; 1 480 675 340; 1.7 470 620 335; 2.3 490 588 310; 2.6 500 592 300; 3.1 512 594 290; 3.4 535 570 60; 4.2 680 470 55; 5 800 380 60; 6 860 350 75
LEO 0 6 0 512 772 335; 1 492 690 340; 1.8 430 590 335; 2.4 418 545 0; 3 420 528 20; 4 432 512 60; 6 450 508 90
VFO 0 6 0 519 787 335; 1 500 710 340; 1.8 465 600 335; 2.3 448 542 340; 2.6 440 524 345; 3.1 435 530 345; 3.6 480 520 60; 4.3 660 450 60; 5.1 780 400 65; 6 830 370 75
MEE 0 6 0 526 802 335; 1 520 730 340; 1.8 498 625 330; 2.3 470 560 335; 2.6 469 554 335; 3.4 474 560 335
JAG 0 6 0 533 817 335; 1 530 750 345; 2 560 620 20; 3 660 510 50; 4 810 400 60; 5 920 330 70; 6 950 320 80
KAT 0 6 0 540 832 335; 1 540 770 345; 2 575 650 20; 3 670 540 50; 4 820 430 60; 5 940 360 70; 6 975 350 80
TLO 1.9 6 2.1 632 478 78; 2.6 662 472 80; 3.3 676 470 82; 4.2 690 468 85; 6 720 470 90
JUP 1.7 6 2 600 505 60; 2.3 634 480 75; 2.72 664 480 90; 3 690 502 100; 3.8 760 500 80; 4.8 860 440 70; 6 900 430 80
DEP 1.7 6 2 595 520 60; 2.4 645 482 75; 3 672 472 82; 3.4 710 455 70; 4.2 840 380 65; 5 980 300 75; 6 1010 296 85
ENG 1.7 6 2 590 530 55; 2.5 640 500 65; 3 674 480 78; 3.4 678 471 82; 4.2 690 470 85; 6 720 472 90
ARE 1.5 6 2.1 602 472 55; 2.5 648 442 70; 3 672 436 80
PEL 1.9 6 2.4 700 520 95; 3.2 850 520 85; 4 1000 470 80; 5 1150 440 85
LAM 1.6 6 2 540 492 120; 2.4 620 530 100; 3.2 810 545 85; 4 960 500 75; 5 1130 465 85
STM 1.9 6 2.6 712 402 60; 3.4 820 270 40; 4.2 900 185 45; 4.8 915 166 50; 6 916 165 50
FID 2 6 2.6 650 400 60; 3.2 740 330 60; 3.7 795 300 65; 4.4 820 292 70; 6 830 290 70
DEL 2 6 2.6 640 370 50; 3.4 740 240 45; 4.2 795 140 45; 4.8 803 122 45; 6 804 121 45
NEP 2 6 2.6 625 350 45; 3.4 700 210 40; 4.2 748 110 30; 4.8 752 96 30; 6 752 95 30
NEL 2 6 2.6 608 335 40; 3.4 655 190 30; 4.2 695 90 25; 4.8 698 80 25; 6 698 79 25
TOL 2 6 2.6 670 370 60; 3.4 780 250 50; 4 850 225 60; 4.6 865 220 70; 6 872 219 75
KRF 2 6 2.6 590 330 30; 3.4 610 190 15; 4.2 640 85 10; 4.8 642 68 10; 6 642 67 10
MKT 2 6 2.6 575 320 25; 3.4 575 180 5; 4.2 590 64 5; 4.7 591 48 5; 6 591 47 5
HAV 2 6 2.6 560 340 30; 3.4 650 260 60; 4.2 740 200 70; 4.8 760 190 75; 6 770 188 80
HOJ 2 6 2.6 545 300 10; 3.4 530 150 355; 4.2 530 50 0; 4.6 530 31 0; 6 530 30 0`)

export default seaBattle({
  old:true,paths,gone:{MEE:3.4,ARE:3,LIN:4.6,PEL:4.99,LAM:4.99},
  id:'fehmarn',title:['Battle of Fehmarn','Seeschlacht bei Fehmarn'],colours:['#a81f2d','#2459a8','#b86a08'],
  commands:['Mund','Wrangel','Thijssen'],
  plan:{height:900,drawn:true},
  armies:[['Danes and Norwegians','Dänen und Norweger'],['Swedes','Schweden'],['Dutch in Swedish pay','Niederländer in schwedischem Sold']],
  phases:[
    ['09:30',['Two columns','Zwei Kolonnen'],['It is 23 October 1644, 13 October by the calendar of the time. Most of the Danish fleet is laid up for the winter; Pros Mund is left with 17 ships. Wrangel comes with about 35. The Swedes sail to windward, and beside them a private Dutch fleet hired by the arms dealer Louis De Geer.','Es ist der 23. Oktober 1644, nach damaligem Kalender der 13. Oktober. Der größte Teil der dänischen Flotte liegt schon im Winterlager, Pros Mund sind 17 Schiffe geblieben. Wrangel kommt mit etwa 35. Die Schweden segeln in Luv, neben ihnen eine private niederländische Flotte, die der Waffenhändler Louis De Geer angeheuert hat.']],
    ['10:00',['The Danish line breaks','Die dänische Linie zerbricht'],['Mund wants to fight in one line and holds straight on. Only the Lindorm and the Oldenborg follow him. The others, led by Ulfeldt, bear away and try to pass on the far side of the Dutch, who turn at once to cut them off.','Mund will in einer einzigen Linie kämpfen und hält geradeaus. Nur die Lindorm und die Oldenborg folgen ihm. Die anderen fallen unter Ulfeldts Führung ab und wollen auf der anderen Seite an den Niederländern vorbei, die sofort drehen und ihnen den Weg abschneiden.']],
    ['10:45',['The Patientia is boarded','Die Patientia wird geentert'],['Wrangel tries to board Mund’s ship himself, misses her and drops out with torn rigging. The Göteborg and the Regina lay themselves alongside. The Regina’s captain is a young Frenchman, Abraham Duquesne, later one of the great admirals of Louis XIV.','Wrangel will Munds Schiff selbst entern, verfehlt es und fällt mit zerrissener Takelage aus. Die Göteborg und die Regina legen sich längsseits. Kapitän der Regina ist ein junger Franzose, Abraham Duquesne, später einer der großen Admirale Ludwigs XIV.']],
    ['11:30',['Mund is dead, the Lindorm burns','Mund ist tot, die Lindorm brennt'],['Pros Mund falls on his own deck, and the Patientia is taken. The fireship Meerman sets the Lindorm alight. Four ships overpower the Oldenborg. To leeward Ulfeldt’s Tre Løver sinks the Arent and shakes off two attackers, but not the third.','Pros Mund fällt auf dem eigenen Deck, die Patientia ist erobert. Der Brander Meerman steckt die Lindorm in Brand. Vier Schiffe überwältigen die Oldenborg. In Lee versenkt Ulfeldts Tre Løver die Arent und schüttelt zwei Angreifer ab, den dritten nicht mehr.']],
    ['13:00',['The hunt','Die Jagd'],['The rest flee towards Lolland with the Dutch behind them. The Fides, the To Løver and the Havhest surrender. The Pelikan and the little Lam get away to the east.','Der Rest flieht nach Lolland, die Niederländer hinterher. Die Fides, die To Løver und die Havhest ergeben sich. Die Pelikan und die kleine Lam entkommen nach Osten.']],
    [['Afternoon','Nachmittag'],['Aground off Lolland','Gestrandet vor Lolland'],['Eight ships run onto the coast. The crews of the larger ones row ashore, and the Dutch take what they left. The smallest lie so close to land that soldiers and guns on the beach protect them.','Acht Schiffe laufen auf die Küste. Die Besatzungen der größeren rudern an Land, die Niederländer nehmen, was zurückbleibt. Die kleinsten liegen so dicht unter Land, dass Soldaten und Geschütze am Strand sie schützen.']],
    [['Evening','Abend'],['A fleet is gone','Eine Flotte ist verschwunden'],['The Delmenhorst will not move and is burnt. Of 17 Danish ships two come home and one more is saved later. About 1,000 men are prisoners; Wrangel counts some 60 dead and wounded. In the Peace of Brömsebro of 1645 Denmark-Norway gives up Jämtland, Härjedalen, Gotland and Ösel, and Halland for thirty years.','Die Delmenhorst bewegt sich nicht und wird verbrannt. Von 17 dänischen Schiffen kommen zwei heim, ein weiteres wird später gerettet. Rund 1.000 Mann sind gefangen, Wrangel zählt etwa 60 Tote und Verwundete. Im Frieden von Brömsebro 1645 verliert Dänemark-Norwegen Jämtland, Härjedalen, Gotland und Ösel, dazu Halland auf dreißig Jahre.']]
  ],
  ships,fates,
  grapples:[[2.1,3.2,'GOT','PAT',17,1,180],[2.4,2.9,'REG','PAT',-19,-2,180],[2.35,3.4,'MEE','LIN',16,2,180],[2.5,3.1,'VFO','OLD',19,0,180],[2.35,2.55,'JUP','TLO',19,0,0],[2.75,3.1,'DEP','TLO',-17,-3,0],[3.4,4.2,'ENG','TLO',19,0,0]],
  guns:duels([.95,1.5,'PAT-SML PAT-DRA LIN-DRA OLD-TKR TLO-JUP TLO-DEP PEL-ENG STM-GKL'],[1.5,2.1,'PAT-GOT PAT-REG LIN-REG OLD-LEO OLD-SVA TLO-JUP PEL-GKL STM-KVS FID-CAM DEL-RAV NEP-VLI'],[2.1,2.7,'OLD-LEO OLD-TKR LIN-MEE TLO-ARE STM-GKL FID-KVS'],[2.7,3.1,'OLD-LEO TLO-ENG'],[3,3.7,'FID-GKL TOL-KVS PEL-JAG'],[3.4,4.1,'TOL-CAM HAV-GKL']),
  fire:{MEE:[2.15,3.4],LIN:[2.45,4.6],DEL:[5.1,6]},sinking:{ARE:[2.6,3],LIN:[4,4.6],MEE:[3,3.4]},
  fights:[[1.6,3.2,490,590,['Mund is boarded','Mund wird geentert'],'PAT GOT REG SML'],[2.2,3.3,440,560,['Fireship and prize','Brander und Prise'],'LIN MEE OLD VFO LEO'],[2,3.5,650,450,['The Tre Løver alone','Die Tre Løver allein'],'TLO JUP DEP ENG ARE'],[3.2,4.4,800,300,['The hunt to leeward','Die Jagd nach Lee'],'FID TOL HAV GKL KVS'],[4.6,6,730,130,['Aground off Lolland','Gestrandet vor Lolland'],'STM DEL NEP NEL KRF MKT']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:12,wind:247,swell:247,ensigns:['danish','sweden','dutch'],jack:'danish',nations:[0,0,0],flags:{PAT:'danish',LIN:'danish',OLD:'danish',TLO:'danish'},approach:[-1,.9],moon:false,ground,anchored:true,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,16,140,.55,1.3,.35],[1,19,148,.55,1.3,.35],[2,22,160,.5,1.2,.35],[3,24,172,.5,1.1,.35],[4,22,198,.5,1,.35],[5,10,228,.5,.9,.4],[5.6,2,242,.5,.8,.45],[6,-3,250,.5,.8,.5]],
    shots:[[0,'PAT',900,330,14],[1,'PAT',460,300,10],[2,'PAT',360,220,9],[3,'LIN',420,40,9],[4,[850,270],2200,170,13],[5,'NEP',560,200,10],[6,'DEL',420,150,10]],
    views:[[['Whole battle','Ganze Schlacht'],[640,430],7600,200,28],['PAT'],['TLO'],['LIN'],['OLD'],['SML'],['JUP'],['DEL']]
  },
  totals:[[['Danes and Norwegians','Dänen und Norweger'],['17 ships with 448 guns; 16 shown','17 Schiffe mit 448 Geschützen; 16 gezeigt'],['14 ships lost, 10 of them captured. About 1,000 prisoners, dead not counted','14 Schiffe verloren, 10 davon erobert. Etwa 1.000 Gefangene, Tote nicht gezählt']],
    [['Swedes','Schweden'],['16 ships with 392 guns; 14 shown','16 Schiffe mit 392 Geschützen; 14 gezeigt'],['1 fireship used up','1 Brander verbraucht']],
    [['Dutch in Swedish pay','Niederländer in schwedischem Sold'],['21 ships with 483 guns; 19 shown','21 Schiffe mit 483 Geschützen; 19 gezeigt'],['1 ship sunk. Together about 60 men killed and wounded','1 Schiff versenkt. Zusammen etwa 60 Tote und Verwundete']]],
  strengthNote:['Guns after Anderson.','Geschütze nach Anderson.'],
  notes:[
    ['Course, lists and losses follow R. C. Anderson, Naval Wars in the Baltic. He gives ten o’clock for the first shots; the other hours are estimates.','Verlauf, Listen und Verluste folgen R. C. Anderson, Naval Wars in the Baltic. Für die ersten Schüsse nennt er zehn Uhr, die anderen Uhrzeiten sind geschätzt.'],
    ['The courses and the order of the lines are reconstructed, and so are the places where the ships ran ashore. The second and third Dutch ship that boarded the Tre Løver are not named; Delphin and Engel stand for them. The coast of Lolland is that of today, without its dykes it was more ragged.','Die Kurse und die Reihenfolge in den Linien sind rekonstruiert, ebenso die Stellen, an denen die Schiffe strandeten. Das zweite und das dritte niederländische Schiff, das die Tre Løver enterte, sind nicht benannt; hier stehen Delphin und Engel dafür. Die Küste von Lolland ist die heutige, ohne Deiche war sie zerklüfteter.'],
    ['The 3D ships are typical of the 17th century, not portraits.','Die 3D-Schiffe sind typisch für das 17. Jahrhundert, keine Porträts.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],['Viking Ship Museum, the wreck of the Delmenhorst','https://www.vikingeskibsmuseet.dk/en/professions/maritime-archaeology/maritime-archaeology-projects/missing-for-400-years-archaeologists-discover-missing-17th-century-warship']]
})
