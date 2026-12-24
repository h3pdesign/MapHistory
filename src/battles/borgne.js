import {seaBattle} from './build.js'
import ground from './borgne-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
GUA|1|gunboat|Gunboat No. 156~Kanonenboot Nr. 156|Lieut Jones|5||||mt3.85|3.95|black|taken
0 576 590 250; 1 582 590 250; 1.8 590 590 250; 6 590 590 250
GUB|1|gunboat|Gunboat No. 163~Kanonenboot Nr. 163|Sailing Master Ulrick|3||||mt4.20|4.3|black|taken
0 574 558 250; 1 580 558 250; 1.8 588 558 250; 6 588 558 250
GUC|1|gunboat|Gunboat No. 162~Kanonenboot Nr. 162|Lieut Speddes|5||||mt4.45|4.55|black|taken
0 572 526 250; 1 572 526 250; 1.8 572 526 250; 6 572 526 250
GUD|1|gunboat|Gunboat No. 5~Kanonenboot Nr. 5|Sailing Master Ferris|5||||mt4.65|4.75|black|taken
0 570 494 250; 1 570 494 250; 1.8 570 494 250; 6 570 494 250
GUE|1|gunboat|Gunboat No. 23~Kanonenboot Nr. 23|Lieut McKeever|5||||mt4.85|4.95|black|taken
0 568 462 250; 1 568 462 250; 1.8 568 462 250; 6 568 462 250
ALL|1|gunboat|Tender Alligator|Sailing Master Sheppard|1|||||.62|black|tender
0 1010 330 230; .35 950 372 240; .6 930 384 240; 1 934 392 230; 1.6 930 400 220; 6 930 400 220
LAX|0|boat|Capt Lockyer’s barge~Barkasse von Kapitän Lockyer|Capt Lockyer|1||||||black|boat
0 1130 611 285; 1.2 905 575 275; 1.7 892 571 270; 2 850 571 270; 2.6 715 571 270; 2.93 605 580 270; 3.5 596 592 270; 3.95 596 592 270; 6 596 592 270
LBX|0|boat|Lieutenant Tatnall’s barge~Barkasse von Leutnant Tatnall||1||||||black|sunk
0 1132 620 285; 1.2 908 584 275; 1.7 894 580 270; 2 852 580 270; 2.6 718 580 270; 2.93 611 582 270; 3.5 593 595 270; 3.95 593 595 270; 6 593 595 270
LCX|0|boat|Boat 3 of the first division~Boot 3 der ersten Abteilung||1||||||black|boat
0 1130 630 285; 1.2 905 594 275; 1.7 892 590 270; 2 850 590 270; 2.6 715 590 270; 2.93 608 586 270; 3.5 587 595 250; 3.95 587 595 250; 6 587 595 250
LDX|0|boat|Boat 4 of the first division~Boot 4 der ersten Abteilung||1||||||black|boat
0 1132 640 285; 1.2 908 604 275; 1.7 894 600 270; 2 852 600 270; 2.6 718 600 270; 2.93 614 588 270; 3.5 584 592 250; 3.95 584 592 250; 6 584 592 250
LEX|0|boat|Boat 5 of the first division~Boot 5 der ersten Abteilung||1||||||black|sunk
0 1130 649 285; 1.2 905 613 275; 1.7 892 609 270; 2 850 609 270; 2.6 715 609 270; 2.93 609 592 270; 3.5 584 588 250; 3.95 584 588 250; 6 584 588 250
LFX|0|boat|Boat 6 of the first division~Boot 6 der ersten Abteilung||1||||||black|boat
0 1139 611 285; 1.2 914 575 275; 1.7 901 571 270; 2 859 571 270; 2.6 724 571 270; 2.93 613 594 270; 3.5 587 585 250; 3.95 587 585 250; 6 587 585 250
LGX|0|boat|Boat 7 of the first division~Boot 7 der ersten Abteilung||1||||||black|boat
0 1142 620 285; 1.2 916 584 275; 1.7 904 580 270; 2 862 580 270; 2.6 726 580 270; 2.93 606 598 270; 3.5 593 585 270; 3.95 593 585 270; 6 593 585 270
LHX|0|boat|Boat 8 of the first division~Boot 8 der ersten Abteilung||1||||||black|boat
0 1139 630 285; 1.2 914 594 275; 1.7 901 590 270; 2 859 590 270; 2.6 724 590 270; 2.93 610 600 270; 3.5 596 588 270; 3.95 596 588 270; 6 596 588 270
LIX|0|boat|Boat 9 of the first division~Boot 9 der ersten Abteilung||1||||||black|boat
0 1142 640 285; 1.2 916 604 275; 1.7 904 600 270; 2 862 600 270; 2.6 726 600 270; 2.95 619 580 270; 3.9 615 580 270; 4.2 594 560 270; 4.4 594 560 270; 6 594 560 270
LJX|0|boat|Boat 10 of the first division~Boot 10 der ersten Abteilung||1||||||black|boat
0 1139 649 285; 1.2 914 613 275; 1.7 901 609 270; 2 859 609 270; 2.6 724 609 270; 2.95 626 583 270; 3.9 622 583 270; 4.2 589 563 270; 4.4 589 563 270; 6 589 563 270
LKX|0|boat|Boat 11 of the first division~Boot 11 der ersten Abteilung||1||||||black|boat
0 1148 611 285; 1.2 923 575 275; 1.7 910 571 270; 2 868 571 270; 2.6 733 571 270; 2.95 622 587 270; 3.9 618 587 270; 4.2 584 562 250; 4.4 584 562 250; 6 584 562 250
LLX|0|boat|Boat 12 of the first division~Boot 12 der ersten Abteilung||1||||||black|boat
0 1150 620 285; 1.2 926 584 275; 1.7 912 580 270; 2 870 580 270; 2.6 736 580 270; 2.95 629 590 270; 3.9 625 590 270; 4.2 581 558 250; 4.4 581 558 250; 6 581 558 250
LMX|0|boat|Boat 13 of the first division~Boot 13 der ersten Abteilung||1||||||black|boat
0 1148 630 285; 1.2 923 594 275; 1.7 910 590 270; 2 868 590 270; 2.6 733 590 270; 2.95 622 593 270; 3.9 618 593 270; 4.2 584 554 250; 4.4 584 554 250; 6 584 554 250
LNX|0|boat|Boat 14 of the first division~Boot 14 der ersten Abteilung||1||||||black|boat
0 1150 640 285; 1.2 926 604 275; 1.7 912 600 270; 2 870 600 270; 2.6 736 600 270; 2.95 626 597 270; 3.9 622 597 270; 4.2 589 553 270; 4.4 589 553 270; 6 589 553 270
LOX|0|boat|Boat 15 of the first division~Boot 15 der ersten Abteilung||1||||||black|boat
0 1148 649 285; 1.2 923 613 275; 1.7 910 609 270; 2 868 609 270; 2.6 733 609 270; 2.95 619 600 270; 3.9 615 600 270; 4.2 594 556 270; 4.4 594 556 270; 6 594 556 270
MAX|0|boat|Capt Montresor’s barge~Barkasse von Kapitän Montresor|Capt Montresor|1||||||black|boat
0 1130 556 285; 1.2 905 520 275; 1.7 892 516 270; 2 850 516 270; 2.6 715 516 270; 3.1 623 548 270; 3.85 619 548 270; 4.4 578 528 270; 6 578 528 270
MBX|0|boat|Boat 2 of the second division~Boot 2 der zweiten Abteilung||1||||||black|boat
0 1132 566 285; 1.2 908 530 275; 1.7 894 526 270; 2 852 526 270; 2.6 718 526 270; 3.1 629 550 270; 3.85 625 550 270; 4.4 575 531 270; 6 575 531 270
MCX|0|boat|Boat 3 of the second division~Boot 3 der zweiten Abteilung||1||||||black|boat
0 1130 575 285; 1.2 905 539 275; 1.7 892 535 270; 2 850 535 270; 2.6 715 535 270; 3.1 626 554 270; 3.85 622 554 270; 4.4 569 531 250; 6 569 531 250
MDX|0|boat|Boat 4 of the second division~Boot 4 der zweiten Abteilung||1||||||black|boat
0 1132 584 285; 1.2 908 548 275; 1.7 894 544 270; 2 852 544 270; 2.6 718 544 270; 3.1 632 556 270; 3.85 628 556 270; 4.4 566 528 250; 6 566 528 250
MEX|0|boat|Boat 5 of the second division~Boot 5 der zweiten Abteilung||1||||||black|boat
0 1130 594 285; 1.2 905 558 275; 1.7 892 554 270; 2 850 554 270; 2.6 715 554 270; 3.1 627 560 270; 3.85 623 560 270; 4.4 566 524 250; 6 566 524 250
MFX|0|boat|Boat 6 of the second division~Boot 6 der zweiten Abteilung||1||||||black|boat
0 1139 556 285; 1.2 914 520 275; 1.7 901 516 270; 2 859 516 270; 2.6 724 516 270; 3.1 631 562 270; 3.85 627 562 270; 4.4 569 521 250; 6 569 521 250
MGX|0|boat|Boat 7 of the second division~Boot 7 der zweiten Abteilung||1||||||black|boat
0 1142 566 285; 1.2 916 530 275; 1.7 904 526 270; 2 862 526 270; 2.6 726 526 270; 3.1 624 566 270; 3.85 620 566 270; 4.4 575 521 270; 6 575 521 270
MHX|0|boat|Boat 8 of the second division~Boot 8 der zweiten Abteilung||1||||||black|boat
0 1139 575 285; 1.2 914 539 275; 1.7 901 535 270; 2 859 535 270; 2.6 724 535 270; 3.1 628 568 270; 3.85 624 568 270; 4.4 578 524 270; 6 578 524 270
MIX|0|boat|Boat 9 of the second division~Boot 9 der zweiten Abteilung||1||||||black|boat
0 1142 584 285; 1.2 916 548 275; 1.7 904 544 270; 2 862 544 270; 2.6 726 544 270; 3.1 607 516 270; 4.05 601 516 270; 4.65 576 496 270; 6 576 496 270
MJX|0|boat|Boat 10 of the second division~Boot 10 der zweiten Abteilung||1||||||black|boat
0 1139 594 285; 1.2 914 558 275; 1.7 901 554 270; 2 859 554 270; 2.6 724 554 270; 3.1 614 519 270; 4.05 608 519 270; 4.65 571 499 270; 6 571 499 270
MKX|0|boat|Boat 11 of the second division~Boot 11 der zweiten Abteilung||1||||||black|boat
0 1148 556 285; 1.2 923 520 275; 1.7 910 516 270; 2 868 516 270; 2.6 733 516 270; 3.1 610 523 270; 4.05 604 523 270; 4.65 566 498 250; 6 566 498 250
MLX|0|boat|Boat 12 of the second division~Boot 12 der zweiten Abteilung||1||||||black|boat
0 1150 566 285; 1.2 926 530 275; 1.7 912 526 270; 2 870 526 270; 2.6 736 526 270; 3.1 617 526 270; 4.05 611 526 270; 4.65 563 494 250; 6 563 494 250
MMX|0|boat|Boat 13 of the second division~Boot 13 der zweiten Abteilung||1||||||black|boat
0 1148 575 285; 1.2 923 539 275; 1.7 910 535 270; 2 868 535 270; 2.6 733 535 270; 3.1 610 529 270; 4.05 604 529 270; 4.65 566 490 250; 6 566 490 250
MNX|0|boat|Boat 14 of the second division~Boot 14 der zweiten Abteilung||1||||||black|boat
0 1150 584 285; 1.2 926 548 275; 1.7 912 544 270; 2 870 544 270; 2.6 736 544 270; 3.1 614 533 270; 4.05 608 533 270; 4.65 571 489 270; 6 571 489 270
MOX|0|boat|Boat 15 of the second division~Boot 15 der zweiten Abteilung||1||||||black|boat
0 1148 594 285; 1.2 923 558 275; 1.7 910 554 270; 2 868 554 270; 2.6 733 554 270; 3.1 607 536 270; 4.05 601 536 270; 4.65 576 492 270; 6 576 492 270
RAX|0|boat|Capt Roberts’s barge~Barkasse von Kapitän Roberts|Capt Roberts|1||||||black|boat
0 1090 386 280; .45 974 374 280; .7 958 376 260; 1 944 404 230; 1.35 905 461 262; 1.7 892 461 270; 2 850 461 270; 2.6 715 461 270; 3.1 609 452 270; 4.5 597 452 270; 4.85 574 464 270; 6 574 464 270
RBX|0|boat|Boat 2 of the third division~Boot 2 der dritten Abteilung||1||||||black|boat
0 1090 393 280; .45 974 381 280; .7 958 383 260; 1 944 412 230; 1.35 908 470 262; 1.7 894 470 270; 2 852 470 270; 2.6 718 470 270; 3.1 615 454 270; 4.5 603 454 270; 4.85 571 467 270; 6 571 467 270
RCX|0|boat|Boat 3 of the third division~Boot 3 der dritten Abteilung||1||||||black|boat
0 1090 400 280; .45 974 388 280; .7 958 390 260; 1 944 420 230; 1.35 905 480 262; 1.7 892 480 270; 2 850 480 270; 2.6 715 480 270; 3.1 612 458 270; 4.5 600 458 270; 4.85 565 467 250; 6 565 467 250
RDX|0|boat|Boat 4 of the third division~Boot 4 der dritten Abteilung||1||||||black|boat
0 1090 407 280; .45 974 395 280; .7 958 397 260; 1 944 428 230; 1.35 908 490 262; 1.7 894 490 270; 2 852 490 270; 2.6 718 490 270; 3.1 618 460 270; 4.5 606 460 270; 4.85 562 464 250; 6 562 464 250
REX|0|boat|Boat 5 of the third division~Boot 5 der dritten Abteilung||1||||||black|boat
0 1090 414 280; .45 974 402 280; .7 958 404 260; 1 944 436 230; 1.35 905 499 262; 1.7 892 499 270; 2 850 499 270; 2.6 715 499 270; 3.1 613 464 270; 4.5 601 464 270; 4.85 562 460 250; 6 562 460 250
RFX|0|boat|Boat 6 of the third division~Boot 6 der dritten Abteilung||1||||||black|boat
0 1098 386 280; .45 982 374 280; .7 966 376 260; 1 952 404 230; 1.35 914 461 262; 1.7 901 461 270; 2 859 461 270; 2.6 724 461 270; 3.1 617 466 270; 4.5 605 466 270; 4.85 565 457 250; 6 565 457 250
RGX|0|boat|Boat 7 of the third division~Boot 7 der dritten Abteilung||1||||||black|boat
0 1098 393 280; .45 982 381 280; .7 966 383 260; 1 952 412 230; 1.35 916 470 262; 1.7 904 470 270; 2 862 470 270; 2.6 726 470 270; 3.1 610 470 270; 4.5 598 470 270; 4.85 571 457 270; 6 571 457 270
RHX|0|boat|Boat 8 of the third division~Boot 8 der dritten Abteilung||1||||||black|boat
0 1098 400 280; .45 982 388 280; .7 966 390 260; 1 952 420 230; 1.35 914 480 262; 1.7 901 480 270; 2 859 480 270; 2.6 724 480 270; 3.1 614 472 270; 4.5 602 472 270; 4.85 574 460 270; 6 574 460 270
RIX|0|boat|Boat 9 of the third division~Boot 9 der dritten Abteilung||1||||||black|boat
0 1098 407 280; .45 982 395 280; .7 966 397 260; 1 952 428 230; 1.35 916 490 262; 1.7 904 490 270; 2 862 490 270; 2.6 726 490 270; 3.1 613 484 270; 4.6 607 484 270; 5 624 470 270; 6 624 470 270
RJX|0|boat|Boat 10 of the third division~Boot 10 der dritten Abteilung||1||||||black|boat
0 1098 414 280; .45 982 402 280; .7 966 404 260; 1 952 436 230; 1.35 914 499 262; 1.7 901 499 270; 2 859 499 270; 2.6 724 499 270; 3.1 620 487 270; 4.6 614 487 270; 5 606 477 270; 6 606 477 270
RKX|0|boat|Boat 11 of the third division~Boot 11 der dritten Abteilung||1||||||black|boat
0 1106 386 280; .45 990 374 280; .7 974 376 260; 1 960 404 230; 1.35 923 461 262; 1.7 910 461 270; 2 868 461 270; 2.6 733 461 270; 3.1 616 491 270; 4.6 610 491 270; 5 615 484 270; 6 615 484 270
RLX|0|boat|Boat 12 of the third division~Boot 12 der dritten Abteilung||1||||||black|boat
0 1106 393 280; .45 990 381 280; .7 974 383 260; 1 960 412 230; 1.35 926 470 262; 1.7 912 470 270; 2 870 470 270; 2.6 736 470 270; 3.1 623 494 270; 4.6 617 494 270; 5 624 491 270; 6 624 491 270
RMX|0|boat|Boat 13 of the third division~Boot 13 der dritten Abteilung||1||||||black|boat
0 1106 400 280; .45 990 388 280; .7 974 390 260; 1 960 420 230; 1.35 923 480 262; 1.7 910 480 270; 2 868 480 270; 2.6 733 480 270; 3.1 616 497 270; 4.6 610 497 270; 5 606 498 270; 6 606 498 270
RNX|0|boat|Boat 14 of the third division~Boot 14 der dritten Abteilung||1||||||black|boat
0 1106 407 280; .45 990 395 280; .7 974 397 260; 1 960 428 230; 1.35 926 490 262; 1.7 912 490 270; 2 870 490 270; 2.6 736 490 270; 3.1 620 501 270; 4.6 614 501 270; 5 615 505 270; 6 615 505 270
ROX|0|boat|Boat 15 of the third division~Boot 15 der dritten Abteilung||1||||||black|boat
0 1106 414 280; .45 990 402 280; .7 974 404 260; 1 960 436 230; 1.35 923 499 262; 1.7 910 499 270; 2 868 499 270; 2.6 733 499 270; 3.1 613 504 270; 4.6 607 504 270; 5 624 512 270; 6 624 512 270`

const fates={
  taken:['Boarded and taken','Geentert und erobert'],
  tender:['Taken by the third division on the way','Von der dritten Abteilung unterwegs erobert'],
  boat:['Which boats lost men is not known','Welche Boote Verluste hatten, ist nicht bekannt'],
  sunk:['Sunk alongside No. 156','Neben Nr. 156 gesunken']
}

export default seaBattle({
  id:'borgne',title:['Battle of Lake Borgne','Gefecht auf dem Lake Borgne'],colours:['#a81f2d','#2459a8'],
  commands:['Lockyer','Jones'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    [['Morning','Morgens'],['Nine miles of water','Neun Meilen Wasser'],['A British army wants to go to New Orleans across the shallow Lake Borgne, where its big ships cannot sail. Five small gunboats bar the way. Nearly a thousand sailors have been rowing for a day and a half. Roberts’s division catches the tender Alligator on the way.','Ein britisches Heer will über den flachen Lake Borgne nach New Orleans, wo seine großen Schiffe nicht fahren können. Fünf kleine Kanonenboote versperren den Weg. Fast tausend Seeleute rudern seit anderthalb Tagen. Roberts’ Abteilung erbeutet unterwegs den Tender Alligator.']],
    ['10:00',['Breakfast before the fight','Frühstück vor dem Gefecht'],['Just out of range Lockyer has the boats anchored, so that the men can eat and rest. The Americans use the time to hang nets round their decks. But the current pulls No. 156 and No. 163 a hundred yards out of the line.','Knapp außer Schussweite lässt Lockyer die Boote ankern, damit die Männer essen und ausruhen. Die Amerikaner spannen derweil Netze um ihre Decks. Doch die Strömung zieht Nr. 156 und Nr. 163 hundert Meter aus der Linie.']],
    ['10:50',['Into the fire','Ins Feuer'],['In open order the boats pull against the strong current. The long guns of the gunboats fire at them for an hour. They answer with the short guns in their bows.','In lockerer Ordnung rudern die Boote gegen die starke Strömung an. Eine Stunde lang feuern die langen Kanonen der Kanonenboote auf sie. Sie antworten mit den kurzen Geschützen im Bug.']],
    ['11:50',['No. 156','Nr. 156'],['Lockyer comes alongside the first gunboat. Most of the men in his barge are killed or wounded, he is hit himself, and two boats sink. Jones is shot too. A young midshipman takes over from him.','Lockyer legt am ersten Kanonenboot an. Die meisten Männer seiner Barkasse sind tot oder verwundet, er selbst ist getroffen, zwei Boote sinken. Auch Jones wird angeschossen. Ein junger Seekadett übernimmt für ihn.']],
    ['12:10',['Turned guns','Gedrehte Kanonen'],['More and more boats arrive, and No. 156 is taken. The British turn her guns on No. 163, then they go on to the next.','Immer mehr Boote kommen an, Nr. 156 wird erobert. Die Briten richten ihre Kanonen auf Nr. 163, dann geht es zum nächsten.']],
    ['12:30',['The last one','Das letzte'],['No. 23 stands alone and hauls down her flag. The lake is open, and the army lands eight miles from New Orleans. But the fight has cost time that Jackson needs. On 8 January he beats the British before the town.','Nr. 23 steht allein und holt die Flagge ein. Der See ist frei, das Heer landet acht Meilen vor New Orleans. Doch das Gefecht hat Zeit gekostet, die Jackson braucht. Am 8. Januar schlägt er die Briten vor der Stadt.']]
  ],
  ships,fates,grapples:[],sinking:{LBX:[3.1,3.5],LEX:[3.3,3.7]},
  guns:`1.98 2.95 GUA LAX;1.99 3.3 GUB MAX;2 3.6 GUC MCX;2 3.9 GUD RAX;2.02 4.3 GUE RCX;2.25 2.9 LAX GUA;2.3 2.9 LDX GUA;2.3 3.3 MAX GUB;2.35 3.4 MJX GUC;2.3 3.6 RAX GUE;2.4 3.6 RJX GUD;4 4.25 GUA GUB;4.3 4.5 GUB GUC;4.05 4.6 GUD MJX;4.4 4.8 GUE RAX`,
  fights:[[.3,.7,945,386,['Alligator','Alligator'],'ALL RAX'],[2.9,4,590,590,['Boarding of No. 156','Entern von Nr. 156'],'GUA LAX LBX'],[4,5,572,510,['One after the other','Eines nach dem anderen'],'GUB GUC GUD GUE']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:8,wind:67,swell:67,anchored:true,ensigns:['white','usa'],nations:[0,1],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,20,134,.5,.15,.5],[1,27,147,.5,.15,.4],[2,34,161,.45,.15,.4],[3,37,179,.45,.15,.45],[4,37,184,.45,.15,.5],[5,36,190,.45,.15,.45]],
    shots:[[0,'ALL',330,70,14],[1,'MCX',330,60,16],[2,'MCX',420,90,16],[3,'GUA',170,60,18],[4,'GUB',210,60,18],[5,'GUD',330,60,18]],
    views:[[['The passage','Die Durchfahrt'],[660,520],2600,70,30],['GUA'],['GUE'],['LAX'],['RAX']]
  },
  totals:[
    [['British','Briten'],['45 rowing boats with 980 men','45 Ruderboote mit 980 Mann'],['17 killed and 77 wounded, at least 2 boats sunk','17 Tote und 77 Verwundete, mindestens 2 Boote gesunken']],
    [['Americans','Amerikaner'],['5 gunboats and a tender with 190 men','5 Kanonenboote und ein Tender mit 190 Mann'],['6 killed and 35 wounded, all taken','6 Tote und 35 Verwundete, alle erobert']]
  ],
  notes:[
    ['Times, numbers and the order in which the gunboats fell follow Roosevelt and the letters he cites. The times before 10:50 are estimated. Which boat attacked which gunboat, and the order of the line, are assumed.','Zeiten, Zahlen und die Reihenfolge der Eroberung folgen Roosevelt und den Briefen, die er zitiert. Die Zeiten vor 10:50 sind geschätzt. Welches Boot welches Kanonenboot angriff und die Ordnung der Linie sind angenommen.'],
    ['The marsh islands of the passage have changed a great deal since 1814 and are drawn roughly. The three gigs are shown among the 45 boats.','Die Marschinseln der Durchfahrt haben sich seit 1814 stark verändert und sind grob gezeichnet. Die drei Gigs sind unter den 45 Booten mitgezählt.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 2','https://archive.org/details/navalwarof1812or02roosrich'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
