import {seaBattle} from './build.js'
import ground from './groix-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
IRR|0|74|HMS Irresistible|Capt Grindall|74|3|11||||yellow2|afloat
0 80 716 72; 1 155 692 72; 2 238 668 72; 3 306 646 72; 4 385 616 70; 5 486 588 72; 6 596 556 72; 6.6 650 548 90; 7.1 662 572 190; 7.88 574 664 225; 8 574 664 225
QCH|0|100|HMS Queen Charlotte|Capt Douglas|100|4|32||||chequer|damaged
0 60 688 72; 1 140 662 72; 2 226 632 72; 2.5 318 594 72; 3 412 552 72; 3.5 460 538 74; 4 486 536 84; 5 506 540 90; 5.6 540 536 78; 6.4 620 516 72; 7 670 512 110; 7.4 666 540 200; 7.88 588 614 225; 8 588 614 225
ORI|0|74|HMS Orion|Capt Saumarez|74|6|18||||yellow1|afloat
0 48 736 72; 1 126 712 72; 2 208 686 72; 3 296 672 72; 4 392 642 72; 5 506 608 72; 6 602 580 72; 6.6 650 576 95; 7.1 652 606 195; 7.88 558 701 225; 8 558 701 225
SPA|0|80|HMS Sans Pareil|Capt Browell · Rear-Admiral Seymour|80|10|2||||yellow2|afloat
0 26 664 72; 1 104 640 72; 2 200 606 72; 3 352 562 72; 3.5 444 520 70; 4 526 494 70; 5 612 466 70; 6 692 440 70; 6.5 736 430 80; 7 752 446 170; 7.4 732 490 215; 7.88 650 571 225; 8 650 571 225
COL|0|74|HMS Colossus|Capt Monkton|74|5|30||||yellow1|afloat
0 20 758 72; 1 102 734 72; 2 196 706 72; 3 330 654 70; 4 482 600 68; 5 610 544 68; 6 716 514 74; 6.4 762 508 84; 6.9 784 528 175; 7.3 762 574 215; 7.88 674 665 225; 8 674 665 225
RUS|0|74|HMS Russell|Capt Larcom|74|3|10||||yellow2|afloat
0 24 782 72; 1 92 760 72; 2 180 732 72; 3 292 694 72; 4 428 634 68; 5 552 576 68; 6 648 540 70; 6.6 700 532 90; 7.1 714 560 190; 7.88 625 653 225; 8 625 653 225
LON|0|98|HMS London|Capt Griffith · Vice-Admiral Colpoys|98|0|3||||chequer|afloat
0 14 640 72; 1 82 618 72; 2 166 592 72; 3 274 558 72; 4 402 514 72; 5 540 474 72; 5.5 600 470 76; 6 646 468 80; 6.6 690 474 110; 7.1 690 508 195; 7.88 609 596 225; 8 609 596 225
QUE|0|98|HMS Queen|Capt Bedford · Vice-Admiral Gardner|98|0|0||||chequer|afloat
0 14 664 72; 1 76 650 72; 2 152 628 72; 3 248 596 72; 4 366 556 72; 5 520 520 76; 5.5 580 522 80; 6 628 522 80; 6.6 676 524 100; 7.1 684 552 195; 7.88 595 638 225; 8 595 638 225
ROY|0|100|HMS Royal George|Capt Domett · Admiral Bridport|100|0|7||||chequer|afloat
0 30 802 72; 1 88 784 72; 2 160 760 72; 3 250 728 72; 4 366 684 70; 5 502 626 68; 6 640 560 66; 6.5 718 514 64; 6.85 764 484 72; 7.2 786 496 160; 7.5 760 540 215; 7.88 686 614 225; 8 686 614 225
VAL|0|74|HMS Valiant|Capt Parker|74|0|0||||yellow2|reserve
0 60 826 72; 2 172 790 72; 4 330 734 70; 6 520 660 70; 7 590 650 110; 7.4 584 680 215; 7.88 513 748 225; 8 513 748 225
PRI|0|98|HMS Prince|Capt Hamilton|98|0|0||||chequer|reserve
0 14 822 72; 2 126 798 72; 4 264 746 72; 6 440 660 72; 7 520 620 80; 7.5 520 636 200; 7.88 470 688 225; 8 470 688 225
BAR|0|98|HMS Barfleur|Capt Dacres|98|0|0||||chequer|reserve
0 12 700 72; 2 104 672 72; 4 236 640 72; 6 398 600 74; 7 458 592 90; 7.5 470 606 200; 7.88 400 680 225; 8 400 680 225
PWA|0|98|HMS Prince of Wales|Capt Bazely · Rear-Admiral Harvey|98|0|0||||chequer|reserve
0 14 846 72; 2 96 834 72; 4 200 790 72; 6 360 720 72; 7 430 700 90; 7.5 424 724 210; 7.88 366 771 225; 8 366 771 225
PGE|0|98|HMS Prince George|Capt Edge|98|0|0||||chequer|reserve
0 10 724 72; 2 80 726 72; 4 190 700 72; 6 350 650 72; 7 420 640 90; 7.5 420 660 210; 7.88 340 740 225; 8 340 740 225
NYM|0|frigate|HMS Nymphe|Capt Murray|36|0|0||||yellow1|reserve
0 90 640 72; 2 200 560 72; 4 380 470 72; 6 540 420 72; 7 600 430 120; 7.4 590 470 210; 7.88 522 538 225; 8 522 538 225
PEU|1|120|Peuple|Capt Angot · Vice-Admiral Villaret de Joyeuse|120||||||yellow2|lorient
0 330 596 72; 1 400 574 72; 2 470 552 72; 3 538 530 72; 4 598 510 72; 5 656 490 72; 6 726 464 68; 7 806 422 58; 7.4 856 384 62; 7.88 939 354 80; 8 939 354 80
RED|1|74|Redoutable|Capt Moncousu · Rear-Admiral Kerguelen|74||||||yellow2|lorient
0 400 560 72; 1 474 536 72; 2 548 512 72; 3 620 490 72; 4 684 470 70; 5 748 446 66; 6 818 412 62; 7 900 372 70; 7.88 999 340 85; 8 999 340 85
MUC|1|74|Mucius|Capt Larréguy|74||||||yellow1|lorient
0 366 612 72; 1 438 590 72; 2 510 566 72; 3 580 544 72; 4 644 522 72; 5 712 494 68; 6 784 450 60; 7 862 398 60; 7.88 960 382 90; 8 960 382 90
WAT|1|74|Wattignies|Capt Donat|74||||||yellow2|lorient
0 412 588 72; 1 484 566 72; 2 556 542 72; 3 626 520 72; 4 690 498 70; 5 756 470 64; 6 822 430 58; 7 900 390 70; 7.88 993 369 88; 8 993 369 88
NES|1|74|Nestor|Capt Henry · Rear-Admiral Vence|74||||||yellow1|lorient
0 438 550 72; 1 512 526 72; 2 586 502 72; 3 658 480 72; 4 722 458 70; 5 788 432 66; 6 860 396 66; 7 940 366 76; 7.88 1033 347 90; 8 1033 347 90
TIG|1|74|Tigre|Capt Bedout|74||||z6.3|5.4|yellow2|prize
0 300 616 72; 1 370 592 72; 2 440 570 72; 3 508 548 72; 4 570 528 72; 5 624 508 76; 5.5 640 504 90; 6 652 502 100; 7 668 498 105; 7.4 666 500 150; 7.88 613 562 225; 8 613 562 225
FOR|1|74|Formidable|Capt Linois|74||||z3.4|3.6|yellow1|prize
0 262 632 72; 1 330 610 72; 2 392 590 72; 3 440 574 72; 3.5 456 569 80; 4 464 567 95; 6 476 562 110; 7.4 482 560 130; 7.88 420 630 225; 8 420 630 225
ALE|1|74|Alexandre|Capt Guillemet|74|||||4.9|yellow2|prize
0 176 658 72; 1 228 642 72; 2 276 628 72; 3 330 616 72; 4 392 598 74; 5 432 590 80; 6 444 588 95; 7.4 452 586 120; 7.88 407 644 225; 8 407 644 225
ZEL|1|74|Zélé|Capt Magnac|74||||||yellow1|lorient
0 500 520 72; 2 660 466 72; 4 810 414 70; 6 960 366 74; 7 1040 350 85; 7.88 1130 366 100; 8 1130 366 100
FOU|1|74|Fougueux|Capt Giot-Labrière|74||||||yellow2|lorient
0 520 548 72; 2 680 494 72; 4 820 440 66; 6 966 392 78; 7 1050 380 88; 7.88 1150 396 105; 8 1150 396 105
JBA|1|74|Jean Bart|Capt Le Gouardun|74||||||yellow2|lorient
0 540 496 72; 2 702 442 72; 4 852 390 70; 6 1000 344 78; 7 1080 332 90; 7.88 1160 340 105; 8 1160 340 105
DRO|1|74|Droits de l’Homme|Capt Cornic|74||||||yellow1|lorient
0 566 524 72; 2 728 470 72; 4 868 414 68; 6 1020 372 80; 7 1100 366 95; 7.88 1176 384 110; 8 1176 384 110
REG|1|frigate|Régénérée|Capt Héron|40||||||yellow1|lorient
0 260 600 200; .5 234 612 210; .85 236 632 100; 1 246 636 72; 1.8 284 624 72; 2.2 330 590 64; 3 440 500 66; 4 600 440 70; 6 830 360 74; 7 940 330 80; 7.88 1040 300 88; 8 1040 300 88
PRO|1|frigate|Proserpine|Capt Daugier|38||||||yellow1|lorient
0 360 540 72; 2 520 486 72; 4 650 444 72; 6 780 400 66; 7 860 346 66; 7.88 960 306 80; 8 960 306 80
VIR|1|frigate|Virginie|Lieut Bergeret|40||||||yellow2|lorient
0 600 470 72; 2 760 416 72; 4 900 366 72; 6 1040 316 80; 7 1110 300 95; 7.88 1170 312 110; 8 1170 312 110`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  damaged:['Rigging shot to pieces, joins in again after repairs','Takelage zerschossen, nach der Reparatur wieder dabei'],
  reserve:['Too far behind to fight','Zu weit hinten für den Kampf'],
  lorient:['Reaches Lorient','Erreicht Lorient'],
  prize:['Taken and brought to England','Erobert und nach England gebracht']
}

export default seaBattle({
  id:'groix',title:['Battle of Groix','Seeschlacht bei Groix'],colours:['#a81f2d','#2459a8'],
  commands:['Bridport','Villaret de Joyeuse'],
  plan:{height:860,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['04:00',['A chase at dawn','Jagd im Morgengrauen'],['Britain wants to land French royalists at Quiberon. Bridport covers them with fourteen ships of the line and has chased Villaret’s twelve since yesterday. A light breeze from the south-west brings the British closer. The Alexandre, once a British ship, sails badly and falls behind.','Großbritannien will französische Königstreue bei Quiberon landen. Bridport deckt sie mit vierzehn Linienschiffen und jagt seit gestern Villarets zwölf. Eine leichte Brise aus Südwest bringt die Briten näher. Die Alexandre, einst ein britisches Schiff, segelt schlecht und bleibt zurück.']],
    ['05:00',['A frigate takes the last ship in tow','Eine Fregatte schleppt das letzte Schiff'],['Villaret sends Régénérée back to help the Alexandre along. The big three-decker Queen Charlotte is suddenly among the fastest of the British.','Villaret schickt die Régénérée zurück, um der Alexandre zu helfen. Der große Dreidecker Queen Charlotte gehört plötzlich zu den schnellsten Briten.']],
    ['06:00',['The first shots','Die ersten Schüsse'],['The Alexandre fires from her stern. Irresistible and Orion answer. The frigate lets go of the tow and flees.','Die Alexandre feuert vom Heck. Irresistible und Orion antworten. Die Fregatte wirft die Schleppleine los und flieht.']],
    ['06:30',['Fire in Formidable','Feuer auf der Formidable'],['Queen Charlotte has passed the Alexandre and fights Linois in Formidable. His poop catches fire. Sans Pareil fires a broadside in passing, the mizzen mast falls, and Linois surrenders.','Die Queen Charlotte ist an der Alexandre vorbei und kämpft mit Linois auf der Formidable. Dort brennt das Achterdeck. Die Sans Pareil feuert im Vorbeifahren eine Breitseite, der Besanmast fällt, und Linois ergibt sich.']],
    ['07:00',['Villaret’s signals are ignored','Niemand folgt Villarets Signalen'],['Villaret calls his ships into a line again and again. Every ship repeats the signal, none obeys. Four ships in front simply sail on. Queen Charlotte drifts out of the fight with her rigging shot to pieces.','Villaret ruft seine Schiffe immer wieder in eine Linie. Jedes wiederholt das Signal, keines gehorcht. Vier Schiffe an der Spitze segeln einfach weiter. Die Queen Charlotte treibt mit zerschossener Takelage aus dem Kampf.']],
    ['07:15',['Alexandre and Tigre surrender','Alexandre und Tigre ergeben sich'],['The drifting Queen Charlotte passes the Alexandre and forces her to strike. Tigre falls out of the French group. Sans Pareil, London and Queen close in on her, and Captain Bedout, hit three times, surrenders.','Die treibende Queen Charlotte passiert die Alexandre und zwingt sie zur Aufgabe. Die Tigre fällt aus der französischen Gruppe. Sans Pareil, London und Queen nehmen sie in die Zange, und Kapitän Bedout, dreimal getroffen, ergibt sich.']],
    ['08:00',['Bridport arrives','Bridport ist da'],['Only now does the flagship Royal George reach the fight. Colossus and Sans Pareil are a mile and a half ahead of her, close behind Villaret’s Peuple.','Erst jetzt erreicht das Flaggschiff Royal George den Kampf. Colossus und Sans Pareil sind ihr anderthalb Meilen voraus, dicht hinter Villarets Peuple.']],
    ['08:37',['The admiral turns away','Der Admiral dreht ab'],['Half a mile from the cliffs of Groix, Royal George fires one broadside into Peuple and one into Tigre, not knowing that she has already surrendered. Then Bridport breaks off. Nine French ships of the line escape.','Eine halbe Meile vor den Klippen von Groix feuert die Royal George eine Breitseite in die Peuple und eine in die Tigre, ohne zu wissen, dass diese sich schon ergeben hat. Dann bricht Bridport ab. Neun französische Linienschiffe entkommen.']],
    ['20:00',['Safe behind the island','Sicher hinter der Insel'],['The French fleet enters Lorient, where it lacks food and has to send its crews home. The prizes go to England under tow. The royalists land at Quiberon four days later and are destroyed within a month.','Die französische Flotte läuft in Lorient ein, wo Lebensmittel fehlen und die Besatzungen entlassen werden müssen. Die Prisen gehen im Schlepp nach England. Vier Tage später landen die Königstreuen bei Quiberon, nach einem Monat sind sie vernichtet.']]
  ],
  ships,fates,grapples:[],
  guns:`1.85 4.6 ALE IRR;1.95 2.4 IRR ALE;2.05 4.2 ORI ALE;2.1 2.6 QCH ALE;2.5 3.55 QCH FOR;2.5 3.5 FOR QCH;3.2 3.6 SPA FOR;3.6 4.4 COL MUC;3.7 6.5 COL PEU;3.6 5.2 RUS WAT;3.6 5 MUC COL;3.8 5.2 PEU SPA;4 5.3 SPA TIG;3.9 5.3 TIG SPA;4.7 4.9 QCH ALE;4.5 5.3 QCH TIG;4.6 5.4 QUE TIG;4.7 5.4 LON TIG;4.4 5.6 NES SPA;5.4 6.6 SPA PEU;5.4 6.7 PEU SPA;5 6.3 WAT COL;5.4 6.2 RED RUS;6.75 7 ROY PEU;7 7.15 ROY TIG;6.7 7.1 PEU ROY;4.8 5.8 IRR TIG`,
  fire:{FOR:[3,4.2]},
  fights:[[1.85,3,290,630,['The last ship is caught','Das letzte Schiff ist eingeholt'],'ALE IRR ORI REG'],[2.5,3.6,440,565,['Queen Charlotte against Formidable','Queen Charlotte gegen Formidable'],'QCH FOR SPA'],[4,5.5,620,505,['The end of Tigre','Das Ende der Tigre'],'TIG SPA LON QUE'],[5.4,7.1,770,455,['Peuple runs for the island','Die Peuple flieht zur Insel'],'PEU SPA COL ROY']],
  sea:{
    printed:0,keep:[[0,0,1200,860]],
    metres:10,wind:214,swell:225,moon:false,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],flags:{LON:'blue',PWA:'red',SPA:'red'},approach:[-1,2],flight:[-1,9],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,2,54,.3,.5,.9],[1,8,63,.3,.5,.7],[2,17,73,.3,.5,.5],[3,22,79,.3,.5,.5],[4,27,84,.3,.5,.5],[5,29,86,.3,.5,.4],[6,37,95,.35,.5,.4],[7,43,102,.35,.5,.4],[8,5,302,.4,.5,.6]],
    shots:[[0,'ALE',520,70,9],[1,'ALE',300,50,9],[2,'ALE',420,80,8],[3,'FOR',360,60,9],[4,'PEU',560,70,9],[5,'TIG',420,60,9],[6,'ROY',520,60,9],[7,'PEU',480,100,9],[8,[960,350],1900,70,11]],
    views:[[['Whole battle','Ganze Schlacht'],[560,540],5200,50,26],['ROY'],['QCH'],['SPA'],['FOR'],['ALE'],['TIG'],['PEU'],[['Île de Groix','Île de Groix'],[960,470],2600,70,16]]
  },
  totals:[[['British','Briten'],['14 ships of the line, frigates and small vessels','14 Linienschiffe, Fregatten und kleine Schiffe'],['31 killed and 113 wounded, no ship lost','31 Tote und 113 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['12 ships of the line, frigates and small vessels','12 Linienschiffe, Fregatten und kleine Schiffe'],['3 ships of the line taken, about 670 killed and wounded in them','3 Linienschiffe erobert, auf ihnen etwa 670 Tote und Verwundete']]],
  notes:[
    ['Times, the order of the leading ships and who fought whom follow Clowes. All courses are reconstructed from his account, and the distances of the first hours are shortened.','Zeiten, die Reihenfolge der vordersten Schiffe und die Gegner folgen Clowes. Alle Kurse sind nach seinem Bericht rekonstruiert, die Entfernungen der ersten Stunden sind verkürzt.'],
    ['Most frigates and small vessels are left out, and so are three ships of the line that joined Bridport too late. The French figures for Formidable, Alexandre and Tigre are 320, 220 and 130 killed and wounded.','Die meisten Fregatten und kleinen Schiffe fehlen, ebenso drei Linienschiffe, die Bridport zu spät erreichten. Für Formidable, Alexandre und Tigre werden 320, 220 und 130 Tote und Verwundete genannt.'],
    ['Coast and hills are those of today. 3D ships are typical of their rate, the colours of the ships’ sides are assumed.','Küste und Hügel sind die von heute. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Fleets and captains','https://en.wikipedia.org/wiki/Biscay_campaign_of_June_1795_order_of_battle']]
})
