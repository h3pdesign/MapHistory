import {seaBattle} from './build.js'
import ground,{shoals} from './quiberon-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
GEO|0|100|Royal George|Admiral Hawke|100||||||yellow1|hawke
0 166 638 83; 1 255 627 82; 2 346 613 83; 3 434 605 74; 3.5 480 574 54; 4 521 542 53; 4.5 565 509 55; 5 611 478 59; 6 712 421 61; 6.5 758 396 62; 6.7 762 394 310; 9 762 394 310
WAR|0|74|Warspite|Capt Sir John Bentley|74||||||yellow2|first
0 224 641 82; 1 311 629 81; 2 398 615 74; 3 475 581 62; 4 547 535 57; 5 618 489 58; 6 683 450 59; 6.15 686 448 310; 9 686 448 310
DOR|0|70|Dorsetshire|Capt Peter Denis|70||||||yellow1|first
0 208 625 82; 1 295 613 82; 2 383 599 76; 3 455 572 60; 4 522 519 50; 5 586 463 50; 6 649 412 51; 6.15 652 410 310; 9 652 410 310
REV|0|64|Revenge|Capt Storr|64||||||yellow1|safe
0 195 647 82; 1 283 635 82; 2 372 621 77; 3 456 596 66; 4 531 552 58; 5 603 505 58; 6 670 464 58; 6.15 673 462 310; 9 673 462 310
MAG|0|74|Magnanime|Capt Lord Howe|74||||||yellow2|howe
0 201 628 82; 1 288 616 82; 2 376 602 81; 2.5 428 593 65; 3 472 558 52; 3.5 516 524 51; 4 560 488 61; 5 646 452 71; 6 712 436 75; 6.15 714 434 310; 9 714 434 310
TOR|0|74|Torbay|Capt Keppel|74||||||yellow1|keppel
0 191 645 83; 1 279 634 82; 2 368 620 81; 2.5 419 611 69; 3 462 583 57; 3.4 494 562 57; 4 550 526 63; 5 650 482 69; 6 742 452 71; 6.15 744 450 310; 9 744 450 310
MON|0|60|Montagu|Capt Rowley|60||||||yellow1|safe
0 153 632 83; 1 243 621 82; 2 334 607 81; 3 420 594 67; 4 487 543 52; 5 555 487 49; 6 617 432 49; 6.15 620 430 310; 9 620 430 310
RES|0|74|Resolution|Capt Speke|74||||||yellow2|wreck
0 191 651 83; 1 280 639 81; 2 378 622 81; 2.5 418 618 81; 3 455 610 75; 4 515 592 82; 5 605 588 93; 6 712 602 101; 6.9 806 628 106; 7.1 818 632 120; 9 822 634 120
SWI|0|70|Swiftsure|Capt Sir Thomas Stanhope|70||||||yellow1|safe
0 125 637 83; 1 217 626 82; 2 310 613 82; 3 398 599 71; 4 472 558 56; 5 542 502 51; 6 606 448 50; 6.15 609 446 310; 9 609 446 310
DEF|0|60|Defiance|Capt Baird|60||||||yellow1|safe
0 113 656 83; 1 206 645 83; 2 301 632 82; 3 389 618 76; 4 479 587 65; 5 557 539 58; 6 629 493 57; 6.15 632 491 310; 9 632 491 310
UNI|0|90|Union|Vice-Admiral Hardy|90||||||yellow1|hardy
0 58 663 83; 1 154 652 83; 2 252 640 82; 3 344 626 82; 4 443 612 71; 5 525 563 58; 6 600 515 57; 6.15 603 513 310; 9 603 513 310
MAR|0|74|Mars|Capt James Young|74||||||yellow2|safe
0 47 642 83; 1 144 631 83; 2 242 619 82; 3 334 605 79; 4 423 584 64; 5 493 526 50; 6 559 469 49; 6.15 562 467 310; 9 562 467 310
HRO|0|74|Hero|Capt Edgcumbe|74||||||yellow2|safe
0 95 637 83; 1 189 625 83; 2 283 613 82; 3 373 599 74; 4 449 565 58; 5 519 507 49; 6 584 450 49; 6.15 587 448 310; 9 587 448 310
HRC|0|74|Hercules|Capt Fortescue|74||||||yellow2|safe
0 86 664 83; 1 181 652 83; 2 277 640 82; 3 367 626 79; 4 465 605 69; 5 547 558 60; 6 621 513 59; 6.15 624 511 310; 9 624 511 310
NAM|0|90|Namur|Capt Buckle|90||||||yellow1|safe
0 38 669 83; 1 136 658 83; 2 235 646 82; 3 328 632 84; 4 426 625 74; 5 519 578 61; 6 597 532 59; 6.15 600 530 310; 9 600 530 310
DUK|0|90|Duke|Capt Samuel Graves|80||||||yellow1|safe
0 33 654 83; 1 130 642 83; 2 229 630 82; 3 323 617 81; 4 418 601 69; 5 496 551 55; 6 568 497 53; 6.15 571 495 310; 9 571 495 310
BUR|0|70|Burford|Capt Gambier|70||||||yellow1|safe
0 69 638 83; 1 164 626 83; 2 260 614 82; 3 352 600 77; 4 431 574 60; 5 503 514 49; 6 567 456 48; 6.15 570 454 310; 9 570 454 310
CHI|0|70|Chichester|Capt Willett|70||||||yellow1|safe
0 65 678 83; 1 161 667 83; 2 258 655 82; 3 350 641 83; 4 461 631 76; 5 549 590 64; 6 630 549 63; 6.15 633 547 310; 9 633 547 310
TEM|0|70|Temple|Capt Shirley|70||||||yellow1|safe
0 22 635 83; 1 120 623 83; 2 220 611 82; 3 313 598 77; 4 407 570 62; 5 467 518 47; 6 530 455 46; 6.15 533 453 310; 9 533 453 310
ESX|0|64|Essex|Capt O’Brien|64||||||yellow1|essex
0 108 675 83; 1 201 664 83; 2 296 651 82; 3 386 637 79; 4 491 615 80; 5 566 606 72; 6 662 560 64; 6.2 668 557 310; 6.5 668 557 310; 7 695 560 105; 8 782 588 109; 8.7 845 612 111; 8.85 850 614 120; 9 850 614 120
KIN|0|60|Kingston|Capt Thomas Shirley|60||||||yellow1|safe
0 23 677 83; 1 122 666 83; 2 221 654 83; 3 316 640 85; 4 414 637 78; 5 517 596 65; 6 599 551 61; 6.15 602 549 310; 9 602 549 310
INT|0|60|Intrepid|Capt Maplesden|60||||||yellow1|safe
0 42 680 83; 1 139 668 83; 2 238 657 82; 3 332 643 86; 4 432 642 77; 5 534 597 65; 6 616 555 63; 6.15 619 553 310; 9 619 553 310
DUN|0|60|Dunkirk|Capt Digby|60||||||yellow1|safe
0 49 626 83; 1 146 614 83; 2 243 603 82; 3 335 588 76; 4 414 560 57; 5 475 496 43; 6 534 431 43; 6.15 537 429 310; 9 537 429 310
SOL|1|80|Soleil Royal|Vice-Admiral Conflans|80||||||yellow2|soleil
0 411 605 61; 1 484 565 58; 2 556 513 54; 3 618 466 69; 3.5 632 484 150; 4 634 498 150; 4.4 650 502 110; 5 708 484 75; 6 812 458 77; 6.3 838 455 340; 6.45 838 455 310; 7 888 478 117; 7.5 938 506 120; 8 988 536 123; 8.9 1069 592 125; 9 1073 596 130
ORI|1|80|Orient|Commodore Budes de Guébriant|80||||||yellow1|south
0 397 619 66; 1 478 583 60; 2 550 532 54; 3 624 477 55; 4 698 428 67; 5 786 407 94; 6 880 440 120; 7 964 509 143; 8 1010 610 165; 9 1018 717 176
GLO|1|74|Glorieux|Capt Villars de la Brosse|74||||||yellow2|vilaine
0 385 593 68; 1 456 565 61; 2 527 515 54; 3 601 460 55; 4 676 408 51; 5 754 337 46; 6 832 260 47; 7 913 187 48; 8 997 112 49; 9 1081 39 49
ROB|1|74|Robuste|Capt Fragnier de Vienne|74||||||yellow1|vilaine
0 376 610 72; 1 455 585 63; 2 527 535 54; 3 601 480 54; 4 675 428 51; 5 753 355 46; 6 831 277 46; 7 912 203 48; 8 996 128 49; 9 1080 55 49
DAU|1|70|Dauphin Royal|Capt d’Uturbie|70||||||yellow1|south
0 374 627 73; 1 461 600 64; 2 533 550 54; 3 607 495 54; 4 680 444 66; 5 769 422 93; 6 864 454 119; 7 949 522 142; 8 995 623 165; 9 1003 730 176
DRA|1|64|Dragon|Capt Le Vassor de La Touche|64||||||yellow2|vilaine
0 358 599 78; 1 434 583 66; 2 506 533 54; 3 579 478 54; 4 654 425 51; 5 733 352 47; 6 813 274 47; 7 895 200 48; 8 979 125 49; 9 1063 52 49
SOT|1|64|Solitaire|Capt de Langle|64||||||yellow1|south
0 355 620 79; 1 440 603 67; 2 512 552 54; 3 587 498 54; 4 659 445 65; 5 749 423 93; 6 847 455 119; 7 933 523 142; 8 979 624 165; 9 987 731 176
TON|1|80|Tonnant|Commodore de Bauffremont|80||||||yellow1|bauff
0 349 633 81; 1 437 619 68; 2 513 567 55; 3 587 512 54; 4 659 460 65; 5 749 436 92; 6 846 467 118; 7 932 534 142; 8 978 635 165; 9 986 742 176
ITR|1|74|Intrépide|Capt Le Mercerel de Chasteloger|74||||||yellow2|inter
0 338 616 81; 1 422 603 69; 2 496 557 55; 3 572 498 57; 3.6 606 486 77; 4 620 487 80; 4.4 644 479 74; 5 702 463 90; 6 806 480 111; 7 900 540 138; 8 948 640 165; 9 956 746 176
NOR|1|64|Northumberland|Capt Belingant de Kerbabut|64||||||yellow1|south
0 326 604 81; 1 410 591 71; 2 480 551 57; 3 554 497 54; 4 626 443 65; 5 719 421 93; 6 818 453 118; 7 906 521 142; 8 952 622 165; 9 960 729 176
EVE|1|64|Éveillé|Capt de La Prévalaye|64||||||yellow1|vilaine
0 328 632 81; 1 412 619 71; 2 494 575 58; 3 569 521 54; 4 641 467 50; 5 721 391 46; 6 802 311 46; 7 885 233 48; 8 969 158 49; 9 1053 85 49
BRI|1|64|Brillant|Capt de Kerémar|64||||||yellow2|vilaine
0 316 618 81; 1 400 605 73; 2 477 567 59; 3 551 514 54; 4 623 460 50; 5 705 385 46; 6 787 305 47; 7 871 228 48; 8 955 153 49; 9 1039 80 49
SPH|1|64|Sphinx|Capt de Goyon|64||||||yellow1|vilaine
0 306 603 81; 1 390 590 74; 2 461 559 60; 3 535 506 54; 4 607 452 50; 5 690 377 47; 6 773 298 47; 7 858 221 48; 8 942 146 49; 9 1026 73 49
BIZ|1|64|Bizarre|Capt Prince de Montbazon|64||||||yellow2|south
0 306 633 81; 1 390 620 74; 2 475 586 61; 3 550 532 54; 4 622 478 65; 5 715 454 92; 6 815 484 117; 7 903 550 141; 8 949 651 165; 9 957 758 176
MGF|1|74|Magnifique|Capt Bigot de Morogues|74||||||yellow1|south
0 292 617 81; 1 376 604 76; 2 455 578 63; 3 530 525 54; 4 602 471 65; 5 696 447 92; 6 797 477 117; 7 887 544 141; 8 933 645 165; 9 941 752 176
IFL|1|64|Inflexible|Capt Tancrède|64||||f4.4 mt4.5||yellow1|inflex
0 291 636 81; 1 375 623 77; 2 462 595 64; 3 537 542 54; 4 609 488 50; 5 692 411 46; 6 775 329 46; 7 860 250 48; 8 944 175 49; 9 1028 102 49
JUS|1|70|Juste|Capt de Saint-Allouarn|70||||mt3.6||yellow2|juste
0 277 612 81; 1 361 599 79; 2 439 579 65; 3 514 527 71; 4 608 522 120; 5 662 614 152; 6 712 718 151; 7 768 806 142; 7.9 838 880 137
SUP|1|70|Superbe|Capt de Montalais|70||||||yellow1|superbe
0 272 635 81; 1 356 622 79; 2 444 602 67; 2.5 466 575 53; 3 498 561 66; 3.6 517 552 62; 3.9 521 549 70; 4.4 526 547 70
HER|1|74|Héros|Capt de Sanzay|74||||ft3.2 mt3.4 zt3.7|3.85|yellow2|heros
0 261 616 81; 1 345 603 81; 2 428 589 77; 2.5 443 580 54; 3 482 550 52; 3.5 525 515 50; 4 568 478 55; 5 648 428 58; 5.4 656 422 310; 6.2 656 422 310; 7 714 460 128; 8 798 532 132; 8.7 850 582 134; 8.9 857 588 140; 9 857 588 140
THE|1|74|Thésée|Capt de Kersaint|74|||all but about 20 drowned~bis auf etwa 20 alle ertrunken|||yellow1|thesee
0 254 635 81; 1 338 622 81; 2 426 609 76; 2.5 431 599 53; 3 470 575 58; 3.4 500 556 57; 3.7 506 552 55
FOR|1|80|Formidable|Rear-Admiral Saint-André du Verger|80|||more than 200 killed~mehr als 200 Tote|ft2.5 zt2.3 mt2.8|2.95|yellow1|formid
0 241 625 81; 1 324 612 85; 2 392 611 83; 3 450 597 73; 3.6 466 589 62; 3.8 469 587 310; 9 469 587 310
VES|1|frigate|Vestale||34||||||yellow1|vilaine
0 419 584 56; 1 485 540 55; 2 555 489 54; 3 629 433 56; 4 706 385 52; 5 783 315 46; 6 859 240 47; 7 938 168 48; 8 1022 93 49; 9 1106 20 49
AIG|1|frigate|Aigrette||36||||||yellow1|vilaine
0 434 604 55; 1 505 555 55; 2 576 503 54; 3 650 449 56; 4 726 401 52; 5 801 330 45; 6 875 254 46; 7 953 181 48; 8 1037 106 49; 9 1121 33 49`

const fates={
  hawke:['Sinks the Superbe, then anchors off the island of Dumet','Versenkt die Superbe und ankert dann vor der Insel Dumet'],
  first:['Among the first to catch up with the French rear','Holt mit als Erste die französische Nachhut ein'],
  safe:['Rides out the night at anchor','Übersteht die Nacht vor Anker'],
  hardy:['Flagship of the second in command. Comes up as night falls','Flaggschiff des zweiten Befehlshabers. Kommt bei Einbruch der Nacht heran'],
  howe:['Fights the Thésée, is rammed by two friends, then forces the Héros to surrender','Kämpft gegen die Thésée, wird von zwei eigenen Schiffen gerammt und zwingt dann die Héros zur Übergabe'],
  keppel:['Ships so much water beside the sinking Thésée that she almost follows her. Keppel closes the lower ports in time','Nimmt neben der sinkenden Thésée so viel Wasser über, dass sie ihr fast folgt. Keppel schließt die unteren Pforten rechtzeitig'],
  wreck:['Takes the Formidable, then runs onto the Four Bank during the night. Lost','Erobert die Formidable und läuft in der Nacht auf die Four-Bank. Verloren'],
  essex:['Chases the Soleil Royal on the 21st and runs onto the Four Bank. Lost','Jagt am 21. die Soleil Royal und läuft auf die Four-Bank. Verloren'],
  soleil:['Anchors by mistake among the British, runs ashore at Le Croisic and is burnt by her own crew','Ankert aus Versehen mitten unter den Briten, läuft bei Le Croisic auf Grund und wird von der eigenen Besatzung verbrannt'],
  south:['Escapes south and reaches Rochefort','Entkommt nach Süden und erreicht Rochefort'],
  bauff:['Leaves for the south during the night without orders and reaches Rochefort. Bauffremont falls out of favour for it','Läuft in der Nacht ohne Befehl nach Süden ab und erreicht Rochefort. Bauffremont fällt dafür in Ungnade'],
  inter:['Puts herself between the Royal George and the Soleil Royal. Escapes to Rochefort','Stellt sich zwischen Royal George und Soleil Royal. Entkommt nach Rochefort'],
  vilaine:['Escapes into the river Vilaine and is shut in there for more than a year','Entkommt in den Fluss Vilaine und ist dort über ein Jahr lang eingeschlossen'],
  inflex:['Reaches the Vilaine with six others, but is lost there','Erreicht mit sechs anderen die Vilaine, geht dort aber verloren'],
  juste:['Captain de Saint-Allouarn and his brother are killed. Badly damaged, wrecked with her crew at the mouth of the Loire','Kapitän de Saint-Allouarn und sein Bruder fallen. Schwer beschädigt, scheitert mit der Besatzung an der Loiremündung'],
  superbe:['Goes down under the broadsides of the Royal George','Sinkt unter den Breitseiten der Royal George'],
  heros:['Surrenders, but no boat can reach her in the gale. Runs ashore the next day and is burnt','Ergibt sich, doch im Sturm kommt kein Boot heran. Läuft am nächsten Tag auf Grund und wird verbrannt'],
  thesee:['Fills through her open lower gunports and capsizes','Läuft durch die offenen unteren Stückpforten voll und kentert'],
  formid:['Fired at by every ship that passes. Rear-Admiral Saint-André du Verger is killed. Taken','Wird von jedem vorbeifahrenden Schiff beschossen. Konteradmiral Saint-André du Verger fällt. Erobert']
}

const guns=[]
const fight=(from,to,...couples)=>{for(const [i,pair] of couples.join(' ').split(' ').entries()){const [a,b]=pair.split('-'),f=(from+i%4*.06).toFixed(2);guns.push(`${f} ${to} ${a} ${b}`,`${f} ${to} ${b} ${a}`)}}
fight(.6,1.9,'WAR-FOR DOR-FOR REV-THE MAG-HER')
fight(1.8,2.9,'RES-FOR DOR-HER WAR-SUP REV-JUS MAG-THE SWI-FOR DEF-FOR')
fight(2.6,3.35,'TOR-THE')
fight(2.9,3.8,'MAG-HER WAR-SUP DOR-MGF REV-JUS SWI-IFL DEF-BIZ MON-IFL')
fight(3.6,3.95,'GEO-SUP')
fight(4,4.9,'GEO-ITR GEO-SOL TOR-ITR WAR-MGF DOR-BRI MON-IFL')

export default seaBattle({
  id:'quiberon',title:['Quiberon Bay','Bucht von Quiberon'],colours:['#a81f2d','#27468f'],
  commands:['Hawke','Conflans'],
  plan:{height:900,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    [['20 November 14:00','20. November 14:00'],['Chase in a gale','Jagd im Sturm'],['A French army waits in Brittany to be carried to Scotland. Conflans has slipped out of Brest to fetch it, and Hawke has found him that morning. Conflans runs for the bay of Quiberon behind its reefs, sure that nobody will follow him in such weather. South of Belle-Île the first shots fall.','In der Bretagne wartet ein französisches Heer auf die Überfahrt nach Schottland. Conflans ist aus Brest entwischt, um es zu holen, und Hawke hat ihn am Morgen gefunden. Conflans läuft in die Bucht von Quiberon hinter ihren Riffen, sicher, dass ihm bei solchem Wetter niemand folgt. Südlich der Belle-Île fallen die ersten Schüsse.']],
    [['14:30','14:30'],['Round the Cardinals','Um die Kardinäle'],['The Soleil Royal leads round the rocks called the Cardinals. Behind her Warspite and Dorsetshire reach the last French ships. Hawke has no pilot and no good chart. He sets more sail and signals the attack.','Die Soleil Royal führt um die Felsen herum, die man Kardinäle nennt. Hinten erreichen Warspite und Dorsetshire die letzten Franzosen. Hawke hat keinen Lotsen und keine gute Karte. Er setzt mehr Segel und gibt das Signal zum Angriff.']],
    [['15:15','15:15'],['The Formidable','Die Formidable'],['The French rear is caught. The Formidable takes a broadside from every British ship that passes her, and the Resolution stays beside her.','Die französische Nachhut ist eingeholt. Die Formidable bekommt von jedem vorbeifahrenden Briten eine Breitseite, und die Resolution bleibt bei ihr.']],
    [['16:00','16:00'],['The Thésée capsizes','Die Thésée kentert'],['The Formidable strikes her flag with more than 200 dead. Kersaint of the Thésée opens his lower gunports against Keppel’s Torbay. A squall lays her over, the sea pours in, and only some twenty men are saved. Hawke rounds the Cardinals.','Die Formidable streicht mit über 200 Toten die Flagge. Kersaint öffnet auf der Thésée gegen Keppels Torbay die unteren Stückpforten. Eine Bö legt sie um, die See stürzt herein, nur rund zwanzig Mann werden gerettet. Hawke umrundet die Kardinäle.']],
    [['16:30','16:30'],['The two flagships','Die beiden Flaggschiffe'],['The wind veers to the north-west and throws the French into confusion. Conflans tries to get out again and meets the Royal George in the entrance. The Superbe goes down under Hawke’s guns, the Intrépide takes the fire meant for the Soleil Royal. The Héros surrenders to Howe.','Der Wind dreht auf Nordwest und bringt die Franzosen durcheinander. Conflans will wieder hinaus und trifft in der Einfahrt auf die Royal George. Die Superbe versinkt unter Hawkes Kanonen, die Intrépide fängt das Feuer ab, das der Soleil Royal gilt. Die Héros ergibt sich Howe.']],
    [['17:00','17:00'],['Darkness','Dunkelheit'],['Night falls with rocks on every side. Hawke makes the signal to anchor, two guns, which hardly anybody can tell from the firing. The French fleet breaks apart, some towards the Vilaine, some towards the south.','Die Nacht kommt, ringsum liegen Felsen. Hawke gibt das Signal zum Ankern, zwei Kanonenschüsse, die kaum jemand vom Gefecht unterscheiden kann. Die französische Flotte zerfällt, ein Teil hält auf die Vilaine zu, ein Teil nach Süden.']],
    [['Night','Nacht'],['Guns of distress','Notschüsse'],['The gale grows stronger. All night distress guns are heard, and nobody can tell whose they are. The Resolution drives onto the Four Bank. The Soleil Royal has dropped her anchor in the middle of the British fleet without knowing it.','Der Sturm nimmt zu. Die ganze Nacht sind Notschüsse zu hören, und niemand weiß, von wem. Die Resolution treibt auf die Four-Bank. Die Soleil Royal hat, ohne es zu wissen, mitten in der britischen Flotte geankert.']],
    [['21 November, dawn','21. November, Morgen'],['An enemy next door','Ein Feind nebenan'],['Conflans sees where he is, cuts his cable and runs for Le Croisic, as does the Héros. Hawke sends the Essex after him, and she strikes the same bank. Eight French ships have got away to the south.','Conflans sieht, wo er liegt, kappt das Ankertau und läuft auf Le Croisic zu, ebenso die Héros. Hawke schickt ihm die Essex nach, die auf dieselbe Bank läuft. Acht Franzosen sind nach Süden entkommen.']],
    [['21 and 22 November','21. und 22. November'],['Into the river','In den Fluss'],['Seven ships and the frigates throw guns and stores overboard and cross the bar of the Vilaine with the flood. The Inflexible is lost there, the Juste in the mouth of the Loire.','Sieben Schiffe und die Fregatten werfen Kanonen und Vorräte über Bord und kommen mit der Flut über die Barre der Vilaine. Die Inflexible geht dort verloren, die Juste in der Loiremündung.']],
    [['22 November','22. November'],['The end of the invasion','Das Ende der Invasion'],['The Soleil Royal is burnt by her own crew, and the Héros is burnt too. Seven French ships of the line are gone and the rest are scattered. There will be no landing in Britain, and France can hardly help Canada any more.','Die Soleil Royal wird von der eigenen Besatzung verbrannt, auch die Héros geht in Flammen auf. Sieben französische Linienschiffe sind verloren, die übrigen zerstreut. Eine Landung in Großbritannien wird es nicht geben, und Kanada kann Frankreich kaum noch helfen.']]
  ],
  ships,fates,
  grapples:[],
  gone:{THE:3.65,SUP:4.35,JUS:7.9,GLO:8.4,ROB:8.6,DRA:8.4,EVE:8.8,BRI:8.6,SPH:8.35,VES:8.2,AIG:8.3},
  sinking:{THE:[3.2,3.65],SUP:[3.85,4.35]},
  fire:{SOL:[8.75,9.5],HER:[8.8,9.5]},
  guns:guns.join(';'),
  fights:[[.6,1.9,330,618,['The French rear is caught','Die französische Nachhut wird eingeholt'],'WAR DOR FOR THE HER'],[1.9,2.95,435,604,['Formidable shot to pieces','Die Formidable wird zerschossen'],'RES FOR SWI DEF'],[2.6,3.6,490,566,['Thésée capsizes','Die Thésée kentert'],'TOR THE MAG'],[3.5,4.9,575,510,['Royal George breaks in','Die Royal George bricht ein'],'GEO SUP ITR SOL'],[3,3.95,535,500,['Howe and the Héros','Howe und die Héros'],'MAG HER'],[6.6,8.2,855,622,['Lost on the Four Bank','Verloren auf der Four-Bank'],'RES ESX'],[8.7,9,1060,600,['Burnt off Le Croisic','Verbrannt vor Le Croisic'],'SOL HER']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:32,wind:275,winds:[[0,270],[3,275],[4,305],[9,310]],swell:275,moon:false,ensigns:['oldBlueEnsign','bourbon'],jack:'oldJack',nations:[0,0],ground,shoals,lanterns:true,flags:{UNI:'blue'},flight:[0,5],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,18,214,.75,2.6,.55],[1,15,221,.78,2.8,.55],[2,10,230,.8,2.9,.6],[3,4,239,.82,3,.6],[4,.5,243,.85,3.1,.65],[5,-4.5,249,.88,3.2,.65],[5.6,-10,256,.9,3.2,.65],[6,-12,262,.9,3.3,.65],[6.5,-10,100,.9,3.1,.6],[7,2,118,.85,2.8,.6],[8,16,150,.75,2.2,.5],[9,14,220,.6,1.6,.5]],
    shots:[[0,'FOR',460,210,10],[1,'WAR',420,200,9],[2,'FOR',380,40,9],[3,'THE',360,200,9],[4,'GEO',400,200,9],[5,'GEO',480,220,9],[6,'SOL',420,250,9],[7,'SOL',420,260,9],[8,'ESX',420,220,10],[9,'SOL',420,300,9]],
    views:[[['Whole battle','Ganze Schlacht'],[620,500],9000,200,24],['GEO'],['SOL'],['TOR'],['MAG'],['FOR'],['HER'],[['Le Croisic','Le Croisic'],[1090,620],1400,300,14]]
  },
  totals:[[['British','Briten'],['23 ships of the line, 4 of 50 guns and 6 frigates','23 Linienschiffe, 4 Schiffe zu 50 Kanonen und 6 Fregatten'],['Not more than 50 killed, about 250 wounded; 2 ships of the line wrecked','Höchstens 50 Tote, etwa 250 Verwundete; 2 Linienschiffe gestrandet']],
    [['French','Franzosen'],['21 ships of the line and 5 smaller ships','21 Linienschiffe und 5 kleinere Schiffe'],['About 2,500 dead, most of them drowned; 7 ships of the line','Etwa 2.500 Tote, die meisten ertrunken; 7 Linienschiffe']]],
  notes:[
    ['Ships, times and losses follow Clowes, who used Hawke’s report, and, for the French, Troude and the crew list printed by Lacour-Gayet from the navy’s archives. In the gale and the dusk nobody saw the whole battle, and Clowes himself writes that it is hardly possible to tell exactly what happened. The courses are reconstructed.','Schiffe, Zeiten und Verluste folgen Clowes, der Hawkes Bericht benutzte, und bei den Franzosen Troude und der Liste, die Lacour-Gayet aus dem Marinearchiv abdruckt. In Sturm und Dämmerung sah niemand die ganze Schlacht, und Clowes selbst schreibt, dass sich kaum genau sagen lässt, was geschah. Die Kurse sind rekonstruiert.'],
    ['The chase lasted from the morning and covered many miles west of this map. Here the ships sail closer together and more slowly than they did. The four British ships of 50 guns and the frigates of both sides are left out, except two French ones.','Die Jagd dauerte seit dem Morgen und lief über viele Meilen westlich dieser Karte. Hier segeln die Schiffe dichter beieinander und langsamer als in Wirklichkeit. Die vier britischen Schiffe zu 50 Kanonen und die Fregatten beider Seiten fehlen bis auf zwei französische.'],
    ['Where the Héros ended is told in two ways: near Le Croisic, as here, or on the Four Bank. Clowes has her burnt by the British, Lacour-Gayet by the French. The coast is that of today, the bank is drawn roughly.','Wo die Héros endete, wird zweierlei erzählt: bei Le Croisic wie hier oder auf der Four-Bank. Nach Clowes verbrannten sie die Briten, nach Lacour-Gayet die Franzosen. Die Küste ist die von heute, die Bank grob gezeichnet.'],
    ['3D ships are typical of their rate around 1800, the colours of their sides are assumed. The night is shown lighter than it was.','Die 3D-Schiffe sind typisch für ihre Größe um 1800, die Farben der Bordwände angenommen. Die Nacht ist heller gezeigt, als sie war.']
  ],
  links:[['Clowes, The Royal Navy, vol. 3','https://archive.org/details/royalnavyhistory03clowuoft'],['Troude, Batailles navales de la France, vol. 1','https://archive.org/details/bub_gb_cZnHADbZqnUC'],['Lacour-Gayet, La marine militaire sous Louis XV','https://archive.org/details/lamarinemilitair00lacouoft']]
})
