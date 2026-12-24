import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
VIC|0|100|HMS Victory|Rear-Admiral Man · Capt Knight|100|5|15||||chequer|damaged
0 420 620 150; .4 430 640 60; 1 470 612 50; 2 566 590 60; 3 640 566 70; 3.6 690 560 75; 4 716 550 70; 4.6 752 520 50; 5 768 500 60; 5.4 780 506 140; 6 730 610 215; 7 560 700 240
CUL|0|74|HMS Culloden|Capt Troubridge|74|2|5||mt3||yellow1|mast
0 450 580 150; .4 460 600 60; 1 500 580 50; 2 600 572 60; 3 666 548 70; 3.6 700 540 90; 4 712 578 110; 5 730 600 130; 6 690 660 215; 7 560 740 240
CUM|0|74|HMS Cumberland|Capt Rowley|74|0|0||||yellow2|damaged
0 480 540 150; .4 488 556 50; 1 536 540 45; 2 640 560 60; 3 700 530 65; 3.6 738 516 60; 4 760 494 40; 4.6 790 450 25; 5 804 424 30; 5.3 816 416 110; 5.6 806 446 200; 6 760 540 215; 7 600 670 240
AGA|0|64|HMS Agamemnon|Capt Nelson|64|0|0||||yellow2|afloat
0 390 580 150; .4 396 600 60; 1 430 580 50; 2 520 548 60; 3 610 520 65; 4 730 440 40; 4.6 760 400 30; 5 776 380 30; 5.3 784 376 100; 5.7 760 428 205; 6 722 488 220; 7 520 660 240
BLE|0|90|HMS Blenheim|Capt Bazely|90|2|2||||chequer|afloat
0 360 650 150; .4 366 670 60; 1 400 654 50; 2 500 624 60; 3 580 600 65; 4 684 536 60; 4.4 720 500 40; 5 756 452 40; 5.3 762 450 120; 5.7 746 500 210; 6 700 556 220; 7 500 700 240
CAP|0|74|HMS Captain|Capt Reeve|74|1|0||||yellow2|afloat
0 340 600 150; .4 346 620 60; 1 376 612 50; 2 470 582 60; 3 560 550 65; 4 680 450 45; 4.6 716 404 35; 5 734 386 40; 5.3 742 388 120; 5.7 724 442 210; 6 684 504 220; 7 480 650 240
DEF|0|74|HMS Defence|Capt Wells|74|1|6||||yellow1|afloat
0 330 690 150; .4 336 706 60; 1 366 694 50; 2 460 664 60; 3 550 636 65; 4 660 580 60; 4.5 700 550 50; 5 736 532 60; 5.3 740 540 150; 6 660 612 225; 7 460 720 240
AUD|0|74|HMS Audacious|Capt Shield|74|0|0||||yellow1|behind
0 300 566 150; 0.4 304 582 60; 1 336 570 50; 2 418 540 65; 3 490 510 65; 4 540 492 65; 5 562 484 70; 6 550 506 200; 7 514 550 240
COU|0|74|HMS Courageux|Capt Hallowell|74|0|0||||yellow2|behind
0 296 612 150; 0.4 300 628 60; 1 332 616 50; 2 414 586 65; 3 486 556 65; 4 536 538 65; 5 558 530 70; 6 546 552 200; 7 510 596 240
BED|0|74|HMS Bedford|Capt Gould|74|0|0||||yellow1|behind
0 270 584 150; 0.4 274 600 60; 1 306 588 50; 2 384 558 65; 3 452 528 65; 4 498 510 65; 5 519 502 70; 6 512 524 200; 7 484 568 240
GIB|0|80|HMS Gibraltar|Capt Pakenham|80|0|0||||yellow2|behind
0 266 630 150; 0.4 270 646 60; 1 302 634 50; 2 380 604 65; 3 448 574 65; 4 494 556 65; 5 515 548 70; 6 508 570 200; 7 480 614 240
FOR|0|74|HMS Fortitude|Capt Young|74|0|0||||yellow2|behind
0 240 602 150; 0.4 244 618 60; 1 276 606 50; 2 350 576 65; 3 414 546 65; 4 456 528 65; 5 476 520 70; 6 474 542 200; 7 454 586 240
BOM|0|74|HMS Bombay Castle|Capt Chamberlayne|74|0|0||||yellow1|behind
0 236 648 150; 0.4 240 664 60; 1 272 652 50; 2 346 622 65; 3 410 592 65; 4 452 574 65; 5 472 566 70; 6 470 588 200; 7 450 632 240
SAT|0|74|HMS Saturn|Capt Douglas|74|0|0||||yellow2|behind
0 210 620 150; 0.4 214 636 60; 1 246 624 50; 2 316 594 65; 3 376 564 65; 4 414 546 65; 5 433 538 70; 6 436 560 200; 7 424 604 240
TER|0|74|HMS Terrible|Capt Campbell|74|0|0||||yellow1|behind
0 206 666 150; 0.4 210 682 60; 1 242 670 50; 2 312 640 65; 3 372 610 65; 4 410 592 65; 5 429 584 70; 6 432 606 200; 7 420 650 240
EGM|0|74|HMS Egmont|Capt Sutton|74|0|0||||yellow1|behind
0 180 638 150; 0.4 184 654 60; 1 216 642 50; 2 282 612 65; 3 338 582 65; 4 372 564 65; 5 390 556 70; 6 398 578 200; 7 394 622 240
PRI|0|98|HMS Princess Royal|Vice-Admiral Goodall · Capt Purvis|98|0|0||||chequer|behind
0 176 684 150; 0.4 180 700 60; 1 212 688 50; 2 278 658 65; 3 334 628 65; 4 368 610 65; 5 386 602 70; 6 394 624 200; 7 390 668 240
STG|0|98|HMS St George|Vice-Admiral Hyde Parker · Capt Foley|98|0|0||||chequer|behind
0 150 656 150; 0.4 154 672 60; 1 186 660 50; 2 248 630 65; 3 300 600 65; 4 330 582 65; 5 347 574 70; 6 360 596 200; 7 364 640 240
WIN|0|98|HMS Windsor Castle|Vice-Admiral Linzee · Capt Gore|98|0|0||||chequer|behind
0 146 702 150; 0.4 150 718 60; 1 182 706 50; 2 244 676 65; 3 296 646 65; 4 326 628 65; 5 343 620 70; 6 356 642 200; 7 360 686 240
DIA|0|64|HMS Diadem|Capt Tyler|64|0|0||||yellow2|behind
0 120 674 150; 0.4 124 690 60; 1 156 678 50; 2 214 648 65; 3 262 618 65; 4 288 600 65; 5 304 592 70; 6 322 614 200; 7 334 658 240
GUI|0|74|Guiscardo||74|0|0||||yellow1|behind
0 116 720 150; 0.4 120 736 60; 1 152 724 50; 2 210 694 65; 3 258 664 65; 4 284 646 65; 5 300 638 70; 6 318 660 200; 7 330 704 240
SMN|0|74|Sannita||74|0|0||||yellow2|behind
0 90 692 150; 0.4 94 708 60; 1 126 696 50; 2 180 666 65; 3 224 636 65; 4 246 618 65; 5 261 610 70; 6 284 632 200; 7 304 676 240
BRI|0|100|HMS Britannia|Admiral Hotham · Capt Holloway|100|0|0||||chequer|behind
0 86 738 150; 0.4 90 754 60; 1 122 742 50; 2 176 712 65; 3 220 682 65; 4 242 664 65; 5 257 656 70; 6 280 678 200; 7 300 722 240
SAN|1|120|Sans Culotte|Vice-Admiral Martin · Capt Lapalisse|120||||||chequer|frejus
0 676 414 12; 1 690 330 20; 2 755 170 75; 3 850 146 75; 4 905 150 40; 4.5 896 132 335; 5 858 108 318; 6 660 74 300; 7 470 80 288
TON|1|80|Tonnant|Rear-Admiral Delmotte · Capt Cosmao-Kerjulien|80||||||yellow2|frejus
0 685 434 12; 1 682 352 20; 2 747 191 75; 3 842 167 75; 4 900 171 40; 4.5 893 154 335; 5 859 130 318; 6 677 89 300; 7 493 88 288
VIO|1|80|Victoire|Capt Savary|80||||||yellow2|frejus
0 650 457 12; 1 674 373 20; 2 740 211 75; 3 835 187 75; 4 894 193 40; 4.5 890 176 335; 5 860 152 318; 6 694 105 300; 7 515 96 288
HEU|1|74|Heureux|Capt Lacaille|74||||||yellow2|frejus
0 723 482 12; 1 666 395 20; 2 732 232 75; 3 827 208 75; 4 889 214 40; 4.5 887 197 335; 5 860 174 318; 6 711 120 300; 7 538 105 288
BAR|1|74|Barra|Capt Maureau|74||||||yellow1|frejus
0 704 492 12; 1 659 416 20; 2 725 253 75; 3 820 229 75; 4 884 235 40; 4.5 884 219 335; 5 861 196 318; 6 728 136 300; 7 560 113 288
TIM|1|74|Timoléon|Capt Charbonnier|74||||||yellow2|frejus
0 678 512 12; 1 651 438 20; 2 717 273 75; 3 812 249 75; 4 878 257 40; 4.5 881 241 335; 5 862 218 318; 6 745 151 300; 7 583 121 288
DUQ|1|74|Duquesne|Capt Allemand|74||||||yellow2|frejus
0 640 529 12; 1 643 460 20; 2 710 294 75; 3 805 270 75; 4 873 278 40; 4.5 878 263 335; 5 863 240 318; 6 763 166 300; 7 605 129 288
SOU|1|74|Peuple Souverain|Capt Lindet-Lalonde|74||||||yellow1|frejus
0 639 561 12; 1 635 481 20; 2 702 315 75; 3 797 291 75; 4 868 299 40; 4.5 875 285 335; 5 863 262 318; 6 780 182 300; 7 628 137 288
JEM|1|74|Jemmapes|Rear-Admiral Renaudin · Capt Laffon|74||||||yellow1|frejus
0 690 579 12; 1 627 503 20; 2 695 335 75; 3 790 311 75; 4 862 321 40; 4.5 872 306 335; 5 864 284 318; 6 797 197 300; 7 650 146 288
JUP|1|74|Jupiter|Capt Richery|74||||||yellow2|frejus
0 683 588 12; 1 619 525 20; 2 687 356 75; 3 782 332 75; 4 857 342 40; 4.5 868 328 335; 5 865 306 318; 6 814 213 300; 7 673 154 288
REV|1|74|Révolution|Capt Fay|74||||||yellow1|frejus
0 633 614 12; 1 611 546 20; 2 680 377 75; 3 775 353 75; 4 852 363 40; 4.5 865 350 335; 5 866 328 318; 6 831 228 300; 7 696 162 288
REP|1|74|Républicain|Capt Ganteaume|74||||||yellow2|frejus
0 666 637 12; 1 603 568 20; 2 672 397 75; 3 767 373 75; 4 846 385 40; 4.5 862 372 335; 5 866 350 318; 6 848 243 300; 7 718 170 288
GEN|1|74|Généreux|Capt Louis|74||||||yellow1|fought
0 675 644 12; 1 596 589 20; 2 665 418 75; 3 760 394 75; 4 841 406 40; 4.5 859 393 335; 5 867 372 318; 6 865 259 300; 7 741 179 288
BER|1|74|Berwick|Capt Dumanoir le Pelley|74||||||yellow2|fought
0 645 672 12; 1 588 611 20; 2 657 439 75; 3 752 415 75; 4 836 428 40; 4.5 856 415 335; 5 868 394 318; 6 882 274 300; 7 763 187 288
AQU|1|74|Aquilon|Capt Laterre|74||||||yellow2|fought
0 631 684 12; 1 580 633 20; 2 650 459 75; 3 745 435 75; 4 830 449 40; 4.5 853 437 335; 5 869 416 318; 6 899 289 300; 7 786 195 288
TYR|1|74|Tyrannicide|Capt Dordelin|74||||||yellow1|fought
0 623 701 12; 1 572 654 20; 2 642 480 75; 3 737 456 75; 4 825 470 40; 4.5 850 459 335; 5 870 438 318; 6 916 305 300; 7 808 203 288
ALC|1|74|Alcide|Capt Saint-Hilaire|74|||More than 300 killed~Über 300 Tote||4|yellow2|blown
0 560 760 12; 1 566 676 20; 2 636 516 50; 2.5 654 500 70; 3 676 494 75; 3.5 690 492 80; 4 700 492 95; 5 708 498 110; 6 714 504 115
ALS|1|frigate|Alceste|Lieut Hubert|36||||||yellow1|frejus
0 780 470 12; 1 740 420 20; 2 780 300 75; 3 780 420 150; 3.6 722 456 200; 4.1 712 464 200; 4.4 726 446 40; 5 790 360 330; 6 700 200 310; 7 560 60 290
JUS|1|frigate|Justice|Capt Dalbarade|40||||||yellow2|frejus
0 800 540 12; 1 764 470 20; 2 806 350 75; 3 804 440 160; 3.6 752 470 210; 4.1 742 472 210; 4.4 758 456 40; 5 820 380 330; 6 740 220 310; 7 600 90 290`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  damaged:['Rigging badly cut up','Takelage stark zerschossen'],
  mast:['Loses her main topmast','Verliert die Großmarsstenge'],
  behind:['Miles behind, does not get into the fight','Meilen zurück, kommt nicht in den Kampf'],
  fought:['Among the last ships, reaches Fréjus','Unter den letzten Schiffen, erreicht Fréjus'],
  frejus:['Reaches the bay of Fréjus','Erreicht die Bucht von Fréjus'],
  blown:['Surrenders, catches fire and blows up','Ergibt sich, gerät in Brand und explodiert']
}

export default seaBattle({
  id:'hyeres',title:['Battle of the Hyères Islands','Seeschlacht bei den Hyèrischen Inseln'],colours:['#a81f2d','#2459a8'],
  commands:['Hotham','Martin'],
  plan:{height:820,drawn:true},
  armies:[['British and Neapolitans','Briten und Neapolitaner'],['French','Franzosen']],
  phases:[
    ['04:00',['Found at dawn','Im Morgengrauen entdeckt'],['A storm has torn the sails of several British ships in the night. Now Martin’s fleet lies five miles to leeward, widely scattered. Hotham has 23 ships of the line against 17, and tries to get between the French and the coast.','Ein Sturm hat in der Nacht mehreren Briten die Segel zerrissen. Nun liegt Martins Flotte weit zerstreut fünf Meilen in Lee. Hotham hat 23 Linienschiffe gegen 17 und will sich zwischen die Franzosen und die Küste schieben.']],
    ['08:00',['Every ship for herself','Jeder, so schnell er kann'],['The French have formed a line and make for the land. Hotham orders a general chase: each ship is to catch up as fast as she can. By noon his fleet stretches over eight miles.','Die Franzosen haben eine Linie gebildet und halten auf das Land zu. Hotham befiehlt die allgemeine Jagd: Jedes Schiff soll so schnell aufholen, wie es kann. Mittags zieht sich seine Flotte über acht Meilen hin.']],
    ['12:30',['The wind goes round','Der Wind springt um'],['The wind shifts from south-west to north. The last three French ships can suddenly turn their broadsides on Victory, Culloden and Cumberland. Ten years later Nelson will fight in this same Victory at Trafalgar.','Der Wind springt von Südwest auf Nord. Die letzten drei Franzosen können plötzlich ihre Breitseiten auf Victory, Culloden und Cumberland richten. Auf derselben Victory kämpft Nelson zehn Jahre später bei Trafalgar.']],
    ['13:30',['Culloden loses a topmast','Die Culloden verliert eine Stenge'],['Troubridge’s Culloden loses her main topmast and still tries to close. The fire of the British falls mostly on Alcide, the slowest of the French.','Troubridges Culloden verliert die Großmarsstenge und versucht trotzdem heranzukommen. Das britische Feuer trifft vor allem die Alcide, das langsamste französische Schiff.']],
    ['13:55',['Alcide strikes','Die Alcide streicht die Flagge'],['Alcide gives up to Cumberland, which does not stop but goes for the next ship. The frigates Alceste and Justice want to tow Alcide away. A shot cuts their boat in two, and they have to leave her.','Die Alcide ergibt sich der Cumberland, die nicht anhält, sondern das nächste Schiff angreift. Die Fregatten Alceste und Justice wollen die Alcide abschleppen. Eine Kugel zerreißt ihr Boot, und sie müssen aufgeben.']],
    ['14:42',['Called back','Zurückgerufen'],['Agamemnon, Blenheim, Captain and Defence are just getting into the fight. Then Britannia, far behind, signals to break it off. Victory has to repeat the order to Cumberland. Alcide has caught fire in her foretop.','Agamemnon, Blenheim, Captain und Defence kommen gerade erst in den Kampf. Da befiehlt die weit entfernte Britannia, ihn abzubrechen. Die Victory muss den Befehl für die Cumberland wiederholen. Auf der Alcide brennt es im Vormars.']],
    ['15:45',['Alcide blows up','Die Alcide explodiert'],['The fire reaches the powder. British boats have saved about 300 men, more than 300 die.','Das Feuer erreicht das Pulver. Britische Boote haben etwa 300 Mann gerettet, mehr als 300 sterben.']],
    ['19:00',['Martin anchors at Fréjus','Martin ankert vor Fréjus'],['The French creep into the bay in a light wind. An officer in Victory thinks that at four o’clock the whole line could still have been cut off from the land. Hotham gives up his command in November.','Die Franzosen schleichen bei schwachem Wind in die Bucht. Ein Offizier der Victory meint, um vier Uhr hätte man noch die ganze Linie vom Land abschneiden können. Im November gibt Hotham das Kommando ab.']]
  ],
  ships,fates,grapples:[],
  guns:`1.95 3.95 ALC CUL;1.95 3.9 ALC CUM;2 3.6 TYR VIC;2 3.3 AQU CUL;2.05 3.95 CUM ALC;2.1 3.95 VIC ALC;2.1 3.3 CUL ALC;3.6 4.35 VIC ALS;4.1 5 CUM TYR;4.1 5 TYR CUM;4.2 5 JUS CUM;4.2 5.05 AGA AQU;4.4 5 CAP BER;4.4 5 BER CAP;4.4 5.05 BLE TYR;4.5 5 DEF TYR;4.3 5 AQU AGA;4.3 5 GEN AGA;4.4 5 TYR BLE`,
  fire:{ALC:[4.3,6]},blast:{ALC:6.03},
  fights:[[1.95,4,680,520,['The last ships of the French line','Die letzten Schiffe der französischen Linie'],'VIC CUL CUM ALC TYR AQU'],[4,5.1,770,430,['The chase goes on','Die Jagd geht weiter'],'CUM AGA CAP BLE TYR AQU BER'],[5.4,6.05,712,502,['Alcide burns','Die Alcide brennt'],'ALC']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:12,wind:0,winds:[[0,270],[1.6,250],[2.1,360],[4.3,360],[4.9,440]],swell:290,moon:false,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],flags:{BRI:'blue',VIC:'blue',PRI:'red',STG:'red',WIN:'oldWhite'},approach:[-1,1],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-4,53,.5,1.6,.6],[1,35,92,.35,1.3,.4],[2,68,195,.25,.8,.3],[3,62,226,.25,.7,.3],[4,58,237,.25,.6,.3],[5,52,250,.25,.5,.3],[6,40,263,.25,.4,.3],[7,5,295,.3,.35,.5]],
    shots:[[0,'VIC',520,320,10],[1,'CUM',460,320,10],[2,'CUM',420,200,9],[3,'CUL',340,190,9],[4,'ALC',360,200,9],[5,'CUM',400,190,9],[6,'ALC',460,160,9],[7,'SAN',560,200,10]],
    views:[[['Whole battle','Ganze Schlacht'],[640,430],6800,200,28],['VIC'],['CUL'],['CUM'],['AGA'],['BRI'],['ALC'],['SAN']]
  },
  totals:[[['British and Neapolitans','Briten und Neapolitaner'],['23 ships of the line, two of them Neapolitan, frigates and small vessels','23 Linienschiffe, davon zwei aus Neapel, Fregatten und kleine Schiffe'],['11 killed and 28 wounded, no ship lost','11 Tote und 28 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['17 ships of the line, frigates and small vessels','17 Linienschiffe, Fregatten und kleine Schiffe'],['Alcide blown up with more than 300 men','Die Alcide mit über 300 Mann explodiert']]],
  notes:[
    ['Times, wind and who fought whom follow Clowes. The order of the French line is known only for the last ships, the rest is assumed. All courses are reconstructed and shortened; the British rear was in fact eight miles behind.','Zeiten, Wind und Gegner folgen Clowes. Die Reihenfolge der französischen Linie ist nur für die letzten Schiffe bekannt, der Rest ist angenommen. Alle Kurse sind rekonstruiert und verkürzt; die letzten Briten lagen in Wirklichkeit acht Meilen zurück.'],
    ['The wind blew from the west in the morning, from the north at noon and later from the east. The sails follow it, waves and smoke keep to the north wind. The French denied that Alcide struck her flag.','Der Wind kam am Morgen aus Westen, mittags aus Norden, später aus Osten. Die Segel folgen ihm, Wellen und Rauch bleiben beim Nordwind. Die Franzosen bestritten, dass die Alcide die Flagge strich.'],
    ['Most frigates and all small vessels are left out. 3D ships are typical of their rate, the colours of their sides are assumed.','Die meisten Fregatten und alle kleinen Schiffe fehlen. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Battle of the Hyères Islands','https://en.wikipedia.org/wiki/Battle_of_the_Hy%C3%A8res_Islands'],['Fleets and captains','https://en.wikipedia.org/wiki/Battle_of_the_Hy%C3%A8res_Islands_order_of_battle']]
})
