import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
RGE|0|54|Royal George|Capt Timins|36|1|1||||yellow2|hit
0 746 385 237; 1 620 466 237; 2.95 615 469 240; 3.2 608 473 240; 4 429 576 256; 4.5 418 522 28; 5 480 480 56; 6 651 366 65; 6.9 920 273 71; 7 920 273 71
GAN|0|54|Ganges|Capt Moffat|36|0|0||||yellow1|china
0 768 371 237; 1 642 452 237; 2.95 637 455 240; 3.2 630 459 239; 4 453 565 251; 4.5 398 538 5; 5 459 495 56; 6 629 380 63; 6.9 894 276 69; 7 894 276 69
CAM|0|54|Earl Camden|Commodore Dance|36|0|0||||yellow1|china
0 790 357 237; 1 664 438 237; 2.95 659 441 240; 3.2 652 445 238; 4 476 554 247; 4.5 383 557 319; 5 437 509 54; 6 607 394 62; 6.9 868 279 66; 7 868 279 66
WAR|0|54|Warley|Capt Wilson|36|0|0||||yellow2|china
0 812 342 237; 1 686 424 237; 2.95 681 427 240; 3.2 674 431 238; 4 499 541 243; 4.5 394 576 282; 5 416 524 49; 6 585 408 61; 6.9 843 286 65; 7 843 286 65
ALF|0|54|Alfred|Capt Farquharson|36|0|0||||yellow1|china
0 833 328 237; 1 707 410 237; 2.95 702 413 238; 3.2 696 417 238; 4 521 527 240; 4.5 419 580 264; 5 395 540 43; 6 564 423 60; 6.9 818 294 63; 7 818 294 63
HOP|0|54|Hope|Capt Pendergrass|36|0|0||||yellow1|china
0 855 314 237; 1 729 396 237; 2.95 724 399 238; 3.2 718 403 238; 4 543 513 239; 4.5 443 569 254; 5 383 560 37; 6 542 437 58; 6.9 794 303 62; 7 794 303 62
COU|0|54|Coutts|Capt Torin|36|0|0||||yellow2|china
0 877 300 237; 1 751 381 237; 2.95 746 385 236; 3.2 739 389 238; 4 565 500 238; 4.5 467 558 246; 5 397 576 27; 6 521 452 55; 6.9 769 311 60; 7 769 311 60
WEX|0|54|Wexford|Capt Clarke|36|0|0||||yellow1|china
0 899 286 237; 1 773 367 237; 2.95 768 371 236; 3.2 761 375 238; 4 587 486 238; 4.5 490 546 241; 5 422 579 6; 6 499 467 51; 6.9 745 320 59; 7 745 320 59
EXE|0|54|Exeter|Capt Meriton|36|0|0||||yellow1|china
0 921 272 237; 1 795 353 237; 2.95 790 357 236; 3.2 783 361 237; 4 609 473 238; 4.5 512 533 240; 5 446 568 326; 6 478 482 49; 6.9 720 328 58; 7 720 328 58
ABE|0|54|Earl of Abergavenny|Capt Wordsworth|30|0|0||||yellow2|china
0 942 257 237; 1 817 339 237; 2.95 812 342 236; 3.2 805 347 237; 4 631 459 238; 4.5 534 519 239; 5 469 557 286; 6 456 496 46; 6.9 696 338 57; 7 696 338 57
ADD|0|54|Henry Addington|Capt Kirkpatrick|30|0|0||||yellow1|china
0 964 243 237; 1 838 325 237; 2.95 833 328 234; 3.2 827 333 237; 4 653 445 238; 4.5 556 505 238; 5 492 545 267; 6 435 511 43; 6.9 674 351 56; 7 674 351 56
BOM|0|54|Bombay Castle|Capt Hamilton|30|0|0||||yellow1|china
0 986 229 237; 1 860 311 237; 2.95 855 314 238; 3.2 849 318 237; 4 675 431 237; 4.5 578 492 238; 5 514 531 258; 6 413 526 40; 6.9 652 365 56; 7 652 365 56
CUM|0|54|Cumberland|Capt Farrer|30|0|0||||yellow2|china
0 1008 215 237; 1 882 297 237; 2.95 877 300 240; 3.2 870 304 237; 4 697 416 237; 4.5 600 478 238; 5 537 517 253; 6 393 542 34; 6.9 630 379 55; 7 630 379 55
DOR|0|54|Dorsetshire|Capt Brown|30|0|0||||yellow1|china
0 1029 199 236; 1 904 282 236; 2.95 899 286 236; 3.2 892 290 237; 4 719 402 237; 4.5 622 464 237; 5 559 504 247; 6 383 563 24; 6.9 608 393 53; 7 608 393 53
HAS|0|54|Warren Hastings|Capt Larkins|30|0|0||||yellow1|china
0 1050 184 236; 1 926 268 236; 2.95 921 272 236; 3.2 914 276 237; 4 741 388 237; 4.5 644 450 237; 5 581 490 243; 6 399 576 3; 6.9 586 407 48; 7 586 407 48
OCE|0|54|Ocean|Capt Lochner|30|0|0||||yellow2|china
0 1071 169 236; 1 947 254 236; 2.95 942 257 234; 3.2 936 262 237; 4 762 374 237; 4.5 666 436 237; 5 603 476 239; 6 425 578 325; 6.9 565 422 42; 7 565 422 42
BRG|0|brig|Brig Ganges~Brigg Ganges|Lieut Fowler|14|0|0||||black|china
0 928 317 237; 1 802 398 237; 2.95 797 402 234; 3.2 791 406 237; 4 616 518 238; 4.5 518 578 240; 5 447 614 341; 6 469 437 40; 6.9 723 283 59; 7 723 283 59
CAS|0|frigate|Lord Castlereagh||||||||black|country
0 906 355 237; 1 780 437 237; 2.95 775 440 240; 3.2 768 444 238; 4 609 545 238; 5 558 577 238; 6 507 608 238; 6.9 465 634 238; 7 465 634 238
CRN|0|frigate|Carron||||||||black|country
0 949 367 237; 1 823 449 237; 2.95 818 452 234; 3.2 812 457 237; 4 653 559 238; 5 602 590 239; 6 551 621 239; 6.9 508 647 239; 7 508 647 239
DAV|0|frigate|David Scott||||||||black|country
0 958 321 237; 1 832 403 237; 2.95 827 407 236; 3.2 820 411 237; 4 663 512 238; 5 611 544 238; 6 560 576 238; 6.9 517 602 239; 7 517 602 239
MNV|0|frigate|Minerva||||||||black|country
0 1001 334 237; 1 876 415 237; 2.95 871 419 236; 3.2 864 423 237; 4 707 524 237; 5 654 557 238; 6 603 589 238; 6.9 561 615 238; 7 561 615 238
ARD|0|frigate|Ardaseer||||||||black|country
0 1010 288 237; 1 884 369 237; 2.95 879 373 236; 3.2 872 377 237; 4 715 478 237; 5 665 511 237; 6 613 543 239; 6.9 570 569 239; 7 570 569 239
CHA|0|frigate|Charlotte||||||||black|country
0 1057 297 237; 1 928 382 237; 2.95 923 385 240; 3.2 916 389 237; 4 759 491 237; 5 709 523 238; 6 656 556 238; 6.9 614 583 237; 7 614 583 237
FRI|0|frigate|Friendship||||||||black|country
0 1063 251 236; 1 936 336 236; 2.95 931 339 240; 3.2 924 343 237; 4 767 445 237; 5 717 477 237; 6 667 510 237; 6.9 623 537 238; 7 623 537 238
SHA|0|frigate|Shah Kaikusroo||||||||black|country
0 1108 261 236; 1 980 348 236; 2.95 975 351 240; 3.2 968 355 237; 4 811 457 237; 5 761 490 237; 6 710 522 238; 6.9 666 550 238; 7 666 550 238
JEH|0|frigate|Jehangeer||||||||black|country
0 1114 214 235; 1 988 302 235; 2.95 983 305 240; 3.2 976 309 237; 4 820 411 237; 5 769 444 237; 6 719 476 237; 6.9 677 503 237; 7 677 503 237
GIL|0|frigate|Gilwell||||||||black|country
0 1158 224 234; 1 1032 314 235; 2.95 1027 317 236; 3.2 1020 322 237; 4 864 423 237; 5 813 456 237; 6 762 488 237; 6.9 720 516 236; 7 720 516 236
NEP|0|frigate|Neptune||||||||black|country
0 1164 178 234; 1 1042 266 234; 2.95 1037 269 234; 3.2 1028 276 237; 4 872 377 237; 5 821 410 237; 6 771 443 237; 6.9 729 470 237; 7 729 470 237
MAR|1|74|Marengo|Rear-Admiral Linois · Capt Vrignault|74|||0|||yellow2|batavia
0 346 356 44; .55 412 288 48; 1 486 228 58; 1.5 630 154 68; 2 784 110 75; 2.6 850 96 250; 3 846 100 240; 3.5 770 150 234; 4 640 250 230; 4.5 560 325 222; 4.9 532 372 200; 5.3 560 384 80; 6 690 300 65; 6.9 960 196 69; 7 976 192 69
BEP|1|frigate|Belle Poule|Capt Bruilhac|40|||0|||yellow1|batavia
0 312 378 44; .55 378 310 47; 1 450 250 57; 1.5 594 172 66; 2 746 120 74; 2.6 824 104 250; 3 822 108 240; 3.5 740 164 233; 4 614 262 231; 4.5 536 330 226; 4.9 508 366 200; 5.3 528 400 80; 6 662 322 65; 6.9 930 214 68; 7 946 210 68
SEM|1|frigate|Sémillante|Capt Motard|36|||0|||yellow1|batavia
0 386 328 43; .55 450 260 48; 1 522 206 61; 1.5 662 142 70; 2 814 100 75; 2.6 880 82 250; 3 876 86 240; 3.5 800 136 235; 4 670 232 231; 4.5 586 310 222; 4.9 562 350 200; 5.3 590 360 80; 6 718 276 65; 6.9 990 176 70; 7 1006 172 70
BER|1|frigate|Berceau|Commander Halgan|22|||0|||black|batavia
0 424 304 43; .55 486 238 49; 1 558 186 62; 1.5 698 126 71; 2 848 86 74; 2.6 910 66 250; 3 906 70 240; 3.5 830 120 235; 4 700 215 231; 4.5 616 292 223; 4.9 592 330 200; 5.3 622 338 80; 6 748 252 65; 6.9 1020 156 71; 7 1036 152 71
AVO|1|brig|Avonturier||16|||0|||black|batavia
0 460 278 44; .55 522 214 49; 1 592 164 63; 1.5 732 108 71; 2 880 66 74; 2.6 936 48 250; 3 934 52 240; 3.5 860 104 234; 4 730 200 231; 4.5 648 274 225; 4.9 624 306 200; 5.3 654 312 80; 6 760 226 62; 6.9 1000 130 69; 7 1016 126 69`

const fates={
  hit:['Several shots in the hull, one man killed','Mehrere Treffer im Rumpf, ein Mann gefallen'],
  china:['Reaches England with tea and silk','Erreicht England mit Tee und Seide'],
  country:['Merchant ship from India, stays out of the fight','Handelsschiff aus Indien, hält sich heraus'],
  batavia:['Sails back to Batavia without a prize','Kehrt ohne Beute nach Batavia zurück']
}

export default seaBattle({
  id:'puloaura',title:['Battle of Pulo Aura','Gefecht bei Pulo Aura'],colours:['#a81f2d','#2459a8'],
  commands:['Dance','Linois'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    [['14 Feb. 08:00','14. Feb. 08:00'],['Strange sails','Fremde Segel'],['Once a year the merchant ships of the East India Company sail home together from Canton, with cargo worth about eight million pounds and without a single warship. Off the island of Pulo Aura five strange ships appear. Commodore Dance sends four ships to look: it is Admiral Linois.','Einmal im Jahr segeln die Handelsschiffe der Ostindien-Kompanie gemeinsam von Kanton heim, mit Waren für etwa acht Millionen Pfund und ohne ein einziges Kriegsschiff. Vor der Insel Pulo Aura tauchen fünf fremde Schiffe auf. Kommodore Dance schickt vier Schiffe zum Nachsehen: Es ist Admiral Linois.']],
    ['13:00',['A line of battle','Eine Schlachtlinie'],['Dance does not flee. His sixteen big ships form a line as warships do, with the small ones sheltered behind them. Freshly painted, with two rows of gun ports, they look like ships of the line. In truth they have few men and light guns.','Dance flieht nicht. Seine sechzehn großen Schiffe bilden eine Linie wie Kriegsschiffe, die kleinen liegen geschützt dahinter. Frisch gestrichen und mit zwei Reihen Stückpforten sehen sie aus wie Linienschiffe. In Wahrheit haben sie wenig Besatzung und leichte Geschütze.']],
    ['18:00',['Linois waits','Linois wartet'],['Linois counts more ships than his spies reported. If they are only merchants, he thinks, they will slip away in the night. Dance stays where he is, and three ships even show their lights.','Linois zählt mehr Schiffe, als seine Kundschafter gemeldet haben. Wenn es nur Kaufleute sind, denkt er, schleichen sie nachts davon. Dance bleibt, wo er ist, und drei Schiffe setzen sogar Lichter.']],
    [['15 Feb. 09:00','15. Feb. 09:00'],['Blue flags','Blaue Flaggen'],['Three merchant ships and the brig hoist the blue ensign, as warships would, the others the red one. Linois still hesitates. Dance now forms his ships for sailing on towards the Strait of Malacca.','Drei Handelsschiffe und die Brigg setzen die blaue Flagge wie Kriegsschiffe, die übrigen die rote. Linois zögert noch immer. Dance ordnet seine Schiffe nun für die Weiterfahrt zur Straße von Malakka.']],
    ['13:00',['The merchants turn','Die Kaufleute drehen um'],['Now Linois comes down on the last ships to cut them off. Dance signals: tack in succession and engage the enemy. Royal George leads, Ganges and Earl Camden follow.','Jetzt hält Linois auf die letzten Schiffe zu, um sie abzuschneiden. Dance signalisiert: nacheinander wenden und den Feind angreifen. Die Royal George führt, Ganges und Earl Camden folgen.']],
    ['13:15',['Forty minutes','Vierzig Minuten'],['Marengo opens fire on Royal George, which holds her own until she is close. Five merchant ships get into action, and Ganges at first fires on her own side by mistake. Hope is so eager that she runs into Warley.','Die Marengo eröffnet das Feuer auf die Royal George, die erst aus der Nähe antwortet. Fünf Handelsschiffe kommen zum Schuss, die Ganges feuert zuerst versehentlich auf die eigene Seite. Die Hope ist so eifrig, dass sie die Warley rammt.']],
    ['14:00',['The admiral runs','Der Admiral flieht'],['Linois believes he will be caught between two lines and sails off to the east. Dance signals a general chase, and merchants hunt a ship of the line and four warships for two hours.','Linois glaubt, zwischen zwei Linien zu geraten, und dreht nach Osten ab. Dance signalisiert allgemeine Jagd, und Kaufleute verfolgen zwei Stunden lang ein Linienschiff und vier Kriegsschiffe.']],
    ['16:00',['Back to the tea','Zurück zum Tee'],['Dance calls his ships back. One man is dead and one wounded. He is knighted, and Napoleon rages that his admirals see double.','Dance ruft seine Schiffe zurück. Ein Mann ist tot, einer verwundet. Dance wird zum Ritter geschlagen, und Napoleon tobt, seine Admirale sähen doppelt.']]
  ],
  ships,fates,grapples:[],
  guns:`4.95 5.9 MAR RGE;5 5.9 RGE MAR;5.1 5.8 BEP RGE;5.15 5.9 GAN BEP;5.2 5.9 CAM MAR;5.2 5.8 SEM GAN;5.45 5.9 WAR BEP;5.5 5.95 ALF BEP;5.3 5.8 BER RGE`,
  fights:[[4.9,5.95,560,395,['Royal George leads','Die Royal George führt'],'RGE GAN CAM WAR ALF MAR BEP SEM'],[6,6.9,800,290,['Merchants give chase','Kaufleute auf der Jagd'],'RGE GAN CAM MAR AVO']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:9.5,wind:20,swell:30,ensigns:['red','french'],nations:[0,1],approach:[-1,1],lanterns:true,moon:[[0,5,88],[1,68,85],[2,39,275],[2.6,-4,277],[3,-1,80],[4,56,75],[7,77,312]],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,25,106,.35,.8,.4],[1,70,215,.3,.8,.35],[2,3,257,.4,.7,.6],[2.5,-14,260,.4,.7,.6],[2.8,-3,101,.4,.7,.6],[3,39,109,.3,.8,.35],[4,71,216,.3,.8,.35],[5,68,225,.3,.8,.35],[6,60,239,.3,.8,.35],[7,32,253,.35,.8,.4]],
    shots:[[0,'MAR',700,250,12],[1,'EXE',900,200,16],[2,'MAR',620,60,11],[3,'CAM',620,30,11],[4,'RGE',560,60,12],[5,'RGE',520,20,10],[6,'RGE',620,250,11],[7,'CAM',680,220,12]],
    views:[[['Whole battle','Ganze Schlacht'],[640,400],6200,200,30],['CAM'],['RGE'],['HOP'],['MAR'],['BEP']]
  },
  totals:[[['British','Briten'],['16 East Indiamen, 11 smaller merchant ships and an armed brig','16 Ostindienfahrer, 11 kleinere Handelsschiffe und eine bewaffnete Brigg'],['1 killed and 1 wounded, no ship lost','1 Toter und 1 Verwundeter, kein Schiff verloren']],
    [['French','Franzosen'],['1 ship of the line, 2 frigates, a corvette and a Dutch brig','1 Linienschiff, 2 Fregatten, eine Korvette und eine niederländische Brigg'],['None reported','Keine gemeldet']]],
  notes:[
    ['The course of the two days follows Clowes and the order of battle in the London Gazette. The wind is assumed to be the north-east monsoon, the courses are reconstructed and the distances shortened. The island lay out of sight to the south-west.','Der Ablauf der beiden Tage folgt Clowes und der Schiffsliste der London Gazette. Als Wind ist der Nordostmonsun angenommen, die Kurse sind rekonstruiert, die Entfernungen verkürzt. Die Insel lag außer Sicht im Südwesten.'],
    ['The order of the Indiamen behind Alfred and Hope is that of the list, not of the line. Sources count eleven or twelve country ships. The Dutch brig sails under the French flag here, and all merchant ships show the red ensign.','Die Reihenfolge der Ostindienfahrer hinter Alfred und Hope ist die der Liste, nicht die der Linie. Die Quellen zählen elf oder zwölf kleinere Schiffe. Die niederländische Brigg fährt hier unter französischer Flagge, und alle Handelsschiffe zeigen die rote Flagge.'],
    ['East Indiamen are drawn as small two-deckers, which is how they looked to Linois, the other merchant ships as frigates.','Ostindienfahrer sind als kleine Zweidecker gezeichnet, denn so sahen sie für Linois aus, die übrigen Handelsschiffe als Fregatten.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Battle of Pulo Aura','https://en.wikipedia.org/wiki/Battle_of_Pulo_Aura']]
})
