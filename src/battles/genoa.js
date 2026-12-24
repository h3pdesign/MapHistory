import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
TAN|0|74|Tancredi|Capt Caracciolo|74|1|5||||yellow1|afloat
0 1000 250 240; 1 950 279 240; 2 908 303 240; 3 884 317 261; 4 697 336 249; 5 467 476 232; 6 327 629 201; 7 437 553 55; 8 465 532 54; 9 489 515 54; 10 517 494 53
PRI|0|98|HMS Princess Royal|Vice-Admiral Goodall · Capt Purvis|98|3|8||||chequer|afloat
0 960 300 240; 1 910 329 240; 2 868 353 240; 3 844 367 281; 4 718 323 255; 5 487 464 234; 6 303 626 214; 7 417 567 61; 8 446 546 54; 9 470 529 54; 10 498 508 53
AGA|0|64|HMS Agamemnon|Capt Nelson|64|0|13||||yellow2|afloat
0 1000 278 240; 1 925 335 235; 1.9 852 380 231; 2.2 846 398 215; 2.5 850 384 285; 2.8 826 408 215; 3 832 400 250; 3.4 820 380 250; 4 738 311 257; 5 508 451 236; 6 300 604 220; 7 398 581 71; 8 426 560 54; 9 451 543 54; 10 479 522 53
BRI|0|100|HMS Britannia|Vice-Admiral Hotham · Capt Holloway|100|1|18||||chequer|afloat
0 1040 240 240; 1 990 269 240; 2 948 293 240; 3 924 307 272; 4 779 286 252; 5 549 427 238; 6 324 566 226; 7 359 609 110; 8 387 589 54; 9 412 571 54; 10 440 551 54
EGM|0|74|HMS Egmont|Capt Sutton|74|1|21||||yellow1|afloat
0 1010 236 240; 1 915 296 240; 2 818 345 242; 2.6 790 362 221; 3 800 366 240; 4 759 298 255; 5 528 439 238; 6 307 583 224; 7 378 595 85; 8 407 575 54; 9 431 557 54; 10 460 536 54
WIN|0|98|HMS Windsor Castle|Rear-Admiral Linzee · Capt Gore|98|6|31||||chequer|afloat
0 1064 190 240; 1 1014 219 240; 2 972 243 240; 3 948 257 260; 4 800 273 247; 5 569 414 239; 6 343 552 228; 7 340 623 154; 8 368 603 54; 9 392 585 54; 10 421 565 55
DIA|0|64|HMS Diadem|Capt Tyler|64|3|7||||yellow2|afloat
0 1020 200 240; 1 970 229 240; 2 928 253 240; 3 904 267 266; 4 820 261 247; 5 590 402 239; 6 364 539 230; 7 318 628 192; 8 348 617 62; 9 373 599 54; 10 401 579 54
STG|0|98|HMS St George|Vice-Admiral Hyde Parker · Capt Foley|98|4|13||||chequer|afloat
0 1100 196 240; 1 1050 225 240; 2 1008 249 240; 3 984 263 270; 4 841 248 251; 5 610 389 239; 6 384 527 233; 7 300 619 208; 8 329 630 84; 9 353 613 55; 10 382 593 55
TER|0|74|HMS Terrible|Capt Campbell|74|0|6||||yellow1|afloat
0 1084 140 240; 1 1034 169 240; 2 992 193 240; 3 968 207 252; 4 861 236 243; 5 631 377 239; 6 405 514 237; 7 300 595 222; 8 305 626 133; 9 334 627 72; 10 362 607 54
FOR|0|74|HMS Fortitude|Capt Young|74|1|4||||yellow2|afloat
0 1130 150 240; 1 1080 179 240; 2 1038 203 240; 3 1014 217 263; 4 882 223 248; 5 651 364 239; 6 425 502 238; 7 313 577 230; 8 300 606 182; 9 311 627 109; 10 343 621 79
CAP|0|74|HMS Captain|Capt Reeve|74|3|19||||yellow2|towed
0 975 262 240; 1 900 316 235; 1.9 846 352 235; 2.4 836 360 243; 3 806 372 266; 4 640 375 252; 5 470 478 235; 5.35 462 508 150; 5.7 500 506 70; 6 528 486 60; 6.6 534 484 60; 7 522 476 60; 7.5 498 462 60; 8 480 450 60; 9 470 446 60; 10 460 440 60
BED|0|74|HMS Bedford|Capt Gould|74|7|18||||yellow1|towed
0 985 220 240; 1 890 280 239; 2 800 330 241; 2.6 772 346 222; 3 780 352 240; 4 676 350 251; 5 494 450 235; 5.4 474 488 190; 5.75 482 522 100; 6 500 520 60; 6.5 520 512 60; 7 520 508 60; 7.6 500 494 60; 8 484 486 60; 9 466 476 60; 10 456 470 60
ILL|0|74|HMS Illustrious|Capt Frederick|74|20|70||ft7.6 m7.88 z7.9||yellow2|wreck
0 1046 270 240; 1 990 302 240; 2 944 330 239; 3 920 344 267; 4 730 340 259; 5 540 420 240; 5.4 494 440 270; 5.7 490 425 40; 6 516 412 70; 6.5 590 420 101; 7 676 442 60; 7.5 694 436 60; 8 700 440 60; 9 694 446 60; 10 672 456 60
COU|0|74|HMS Courageux|Capt Montgomery|74|15|33||m7.93 z7.95||yellow1|damaged
0 1076 246 240; 1 1024 276 240; 2 976 304 240; 3 950 318 266; 4 768 318 258; 5 578 398 240; 5.4 524 416 270; 5.7 510 396 40; 6 534 386 70; 6.5 590 446 100; 7 646 470 60; 7.5 660 464 60; 8 666 468 60; 9 660 476 60; 10 640 486 60
INC|0|frigate|HMS Inconstant|Capt Fremantle|36|3|14||||yellow1|afloat
0 930 336 240; .8 880 384 240; 1 862 394 250; 1.2 836 410 230; 1.4 846 436 90; 1.6 884 420 40; 1.8 880 392 300; 2.1 900 360 40; 3 930 320 240; 4 800 300 240; 5 610 360 240; 6 420 470 240; 7 400 520 50; 8 420 510 50; 9 440 500 50; 10 470 480 50
LOW|0|frigate|HMS Lowestoft|Capt Hallowell|32|0|0||||yellow1|afloat
0 1120 226 240; 1 1070 256 240; 2 1020 284 241; 3 990 300 274; 4 800 270 264; 5 620 340 240; 5.4 580 356 270; 5.7 590 340 40; 6 620 350 90; 6.6 750 420 90; 7 770 440 100; 7.4 790 460 130; 8 800 490 160; 9 780 520 220; 10 740 540 240
MIN|0|frigate|Minerva (Naples)~Minerva (Neapel)||32|0|4||||yellow2|afloat
0 1150 190 240; 1 1104 218 239; 2 1056 246 241; 3 1024 262 273; 4 840 236 262; 5 660 310 240; 5.4 622 326 270; 5.7 630 306 40; 6 660 320 90; 6.7 780 400 100; 7 800 430 110; 7.5 800 440 200; 8 770 460 220; 9 740 490 220; 10 710 510 240
DUQ|1|74|Duquesne|Capt Allemand|74||||||yellow2|damaged
0 602 521 240; 1 576 536 240; 2 541 556 240; 3 506 576 239; 3.5 471 598 217; 4 462 634 87; 4.5 539 594 57; 5 628 525 52; 5.5 722 451 52; 6 816 379 4; 7 726 395 265; 8 626 397 276; 9 479 367 282; 10 216 307 283
GEN|1|74|Généreux|Capt Louis|74||||||yellow1|away
0 624 508 240; 1 598 523 240; 2 567 541 240; 3 550 551 240; 3.5 522 567 240; 4 489 586 217; 4.5 472 633 85; 5 557 580 55; 5.5 644 513 52; 6 729 446 61; 7 855 397 28; 8 756 396 271; 9 607 393 279; 10 343 333 283
GUE|1|74|Guerrier|Capt Infernet|74||||||yellow2|away
0 647 495 240; 1 621 510 240; 2 589 528 240; 3 572 538 240; 3.5 544 554 240; 4 511 573 233; 4.5 456 620 133; 5 536 596 61; 5.5 623 529 52; 6 708 462 59; 7 871 380 49; 8 782 397 266; 9 632 398 278; 10 369 340 282
CON|1|74|Conquérant|Capt Lemancq|74||||||yellow1|away
0 669 482 240; 1 643 497 240; 2 612 515 240; 3 595 525 240; 3.5 567 541 240; 4 534 560 239; 4.5 466 602 199; 5 516 612 67; 5.5 602 545 52; 6 688 478 54; 7 857 363 56; 8 808 398 260; 9 658 399 277; 10 394 346 281
HEU|1|74|Heureux|Capt Lacaille|74||||||yellow2|away
0 692 469 240; 1 666 484 240; 2 634 502 240; 3 617 512 240; 3.5 589 528 240; 4 557 547 240; 4.5 487 587 217; 5 495 628 75; 5.5 582 561 52; 6 667 494 52; 7 833 365 60; 8 834 399 258; 9 684 397 276; 10 419 352 280
ALC|1|74|Alcide|Capt Saint-Hilaire|74||||||yellow1|away
0 714 456 240; 1 688 471 240; 2 657 489 240; 3 640 499 240; 3.5 612 515 240; 4 579 534 240; 4.5 510 574 228; 5 470 633 93; 5.5 561 577 55; 6 647 510 52; 7 812 381 61; 8 858 395 262; 9 710 396 275; 10 444 358 278
SOU|1|74|Peuple Souverain|Capt Charbonnier|74||||||yellow1|away
0 737 443 240; 1 711 458 240; 2 680 476 240; 3 662 486 241; 3.5 634 502 240; 4 602 521 240; 4.5 532 561 237; 5 455 618 164; 5.5 541 592 62; 6 626 526 52; 7 792 397 58; 8 870 376 271; 9 736 396 272; 10 470 364 277
TON|1|80|Tonnant|Capt Cosmao-Kerjulien|80||||||yellow2|damaged
0 759 430 240; 1 733 445 240; 2 694 467 240; 3 638 500 240; 3.5 591 527 240; 4 538 557 239; 4.5 452 612 164; 5 547 588 62; 5.5 652 506 52; 6 755 426 49; 7 778 397 290; 8 678 398 274; 9 530 378 281; 10 267 317 283
VIC|1|80|Victoire|Capt Savary|80||||||yellow2|damaged
0 804 404 240; 1 778 419 240; 2 737 443 240; 3 667 483 240; 3.5 614 514 240; 4 555 548 239; 4.5 461 605 195; 5 544 590 62; 5.5 655 504 52; 6 764 419 42; 7 752 396 280; 8 652 399 275; 9 505 373 282; 10 241 312 283
BAR|1|74|Barra|Capt Maureau|74||||||yellow1|away
0 827 391 240; 1 801 406 240; 2 760 429 240; 3 695 467 240; 3.5 644 497 240; 4 587 529 240; 4.5 494 583 221; 5 511 616 67; 5.5 619 531 52; 6 726 448 54; 7 804 398 337; 8 704 396 273; 9 556 383 280; 10 292 322 283
TIM|1|74|Timoléon|Capt Khrom|74||||||yellow2|damaged
0 849 378 240; 1 823 393 240; 2 783 416 240; 3 718 454 240; 3.5 666 484 240; 4 609 516 240; 4.5 516 570 226; 5 490 632 75; 5.5 599 547 52; 6 706 464 57; 7 830 399 19; 8 730 395 273; 9 581 388 279; 10 318 328 283
SAN|1|120|Sans Culotte|Rear-Admiral Martin · Capt Lapalisse|120||||||chequer|lost
0 872 365 240; 1 846 380 240; 2 811 400 240; 3 777 420 208; 3.5 790 440 200; 4 850 470 100; 5 1010 430 60; 6 1130 350 50; 7 1170 320 50; 10 1170 320 50
CEN|1|74|Censeur|Capt Benoît|74|||||8.95|yellow1|prize
0 782 417 240; 1 756 432 240; 2 721 452 240; 3 686 472 60; 3.5 742 440 240; 4 666 468 240; 5 566 518 240; 5.6 580 506 60; 6 586 504 60; 7 590 508 70; 8 598 514 90; 9 604 520 110; 9.4 610 526 110; 10 640 552 100
CAI|1|80|Ça Ira|Capt Coudé|80||||ft.06 mt.09|8.95|yellow2|prize
0 849 378 240; 1 840 383 240; 2 815 398 240; 3 790 412 245; 4 690 455 245; 5 592 503 240; 5.6 556 524 60; 6 560 522 60; 7 564 526 70; 8 570 532 90; 9 576 536 110; 9.4 584 540 110; 10 612 562 100
VES|1|frigate|Vestale|Lieut Foucaud|36||||||yellow1|away
0 760 392 240; .6 790 384 60; .9 806 394 240; 1 814 397 240; 2 789 412 240; 3 764 426 240; 3.5 730 450 240; 4 670 515 240; 5 710 535 60; 6 800 440 50; 7 850 350 0; 8 790 350 270; 9 640 340 262; 10 330 280 258`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  towed:['Hull and rigging badly hit, towed out of the fight','Rumpf und Takelage schwer getroffen, aus dem Kampf geschleppt'],
  wreck:['Loses two masts, stranded in a gale four days later and burnt','Verliert zwei Masten, strandet vier Tage später im Sturm und wird verbrannt'],
  damaged:['Badly damaged, stays afloat','Schwer beschädigt, bleibt flott'],
  away:['Escapes westwards','Entkommt nach Westen'],
  lost:['Loses the fleet in the night and runs into Genoa','Verliert nachts die Flotte und läuft Genua an'],
  prize:['Taken after a brave defence','Nach tapferer Gegenwehr erobert']
}

export default seaBattle({
  id:'genoa',title:['Battle of Genoa','Seeschlacht von Genua'],colours:['#a81f2d','#2459a8'],
  commands:['Hotham','Martin'],
  plan:{height:860,drawn:true},
  armies:[['British and Neapolitans','Briten und Neapolitaner'],['French','Franzosen']],
  phases:[
    [['13 March 08:00','13. März 08:00'],['A collision','Eine Kollision'],['Martin came out of Toulon with fifteen ships of the line to win back Corsica. Now he is on his way home, and Hotham gives chase in a fresh, squally wind. The big Ça Ira runs into Victoire and loses her fore and main topmasts.','Martin ist mit fünfzehn Linienschiffen aus Toulon ausgelaufen, um Korsika zurückzuholen. Jetzt ist er auf dem Rückweg, und Hotham jagt ihn bei frischem, böigem Wind. Die große Ça Ira rammt die Victoire und verliert Vor- und Großmarsstenge.']],
    ['09:00',['A frigate bites first','Eine Fregatte beißt zuerst zu'],['Fremantle in the frigate Inconstant is far ahead of the British fleet. He fires two broadsides into the crippled giant, more than twice his size. Vestale takes her in tow. Then Ça Ira clears away the wreckage and answers, and Inconstant has to turn away.','Fremantle ist mit der Fregatte Inconstant der britischen Flotte weit voraus. Er feuert zwei Breitseiten in das angeschlagene, mehr als doppelt so große Schiff. Die Vestale nimmt es in Schlepp. Dann räumt die Ça Ira die Trümmer weg und antwortet, und die Inconstant muss abdrehen.']],
    ['10:45',['Nelson under her stern','Nelson unter ihrem Heck'],['Nelson’s Agamemnon is one of the smallest ships of the line. He stays behind Ça Ira, where few of her guns can reach him, and swings from side to side to fire whole broadsides. Bedford and Egmont fight the last ships of the French line.','Nelsons Agamemnon ist eines der kleinsten Linienschiffe. Er bleibt hinter der Ça Ira, wo ihn nur wenige Geschütze erreichen, und schwenkt hin und her, um ganze Breitseiten abzugeben. Bedford und Egmont kämpfen mit den letzten Schiffen der französischen Linie.']],
    ['14:15',['Nelson is called back','Nelson wird zurückgerufen'],['Several French ships bear down to protect Ça Ira. Agamemnon falls back into her place in the line with thirteen wounded. The firing stops.','Mehrere französische Schiffe kommen der Ça Ira zu Hilfe. Die Agamemnon geht mit dreizehn Verwundeten auf ihren Platz in der Linie zurück. Das Feuer endet.']],
    [['Night','Nacht'],['The largest ship is gone','Das größte Schiff ist weg'],['In the darkness the flagship Sans Culotte with 120 guns loses touch with the fleet. Martin had already moved to a frigate. Censeur takes over the tow of Ça Ira, and both fall further and further behind.','In der Dunkelheit verliert die Sans Culotte, das Flaggschiff mit 120 Geschützen, die Flotte. Martin war schon auf eine Fregatte gewechselt. Die Censeur übernimmt den Schlepp der Ça Ira, und beide fallen immer weiter zurück.']],
    [['14 March 05:30','14. März 05:30'],['The wind changes','Der Wind dreht'],['Genoa lies twenty miles to the north-east. The wind goes round to the north-west, and now the British have it on their side.','Genua liegt zwanzig Meilen im Nordosten. Der Wind dreht auf Nordwest und ist nun auf der Seite der Briten.']],
    ['06:30',['Two against two','Zwei gegen zwei'],['Captain and Bedford attack the two ships left behind. For a quarter of an hour Captain takes the fire of both without being able to answer. In the end both British ships have to be towed away.','Captain und Bedford greifen die beiden zurückgebliebenen Schiffe an. Eine Viertelstunde lang steckt die Captain das Feuer beider ein, ohne antworten zu können. Am Ende müssen beide britischen Schiffe weggeschleppt werden.']],
    ['08:00',['Allemand takes the other side','Allemand nimmt die andere Seite'],['Martin orders his line to turn and to pass between the British and his two lost ships. But the wind dies, and Allemand leads Duquesne along the wrong side of the British. With Victoire and Tonnant behind him he meets Illustrious and Courageux.','Martin lässt seine Linie wenden, sie soll zwischen den Briten und seinen beiden verlorenen Schiffen hindurch. Doch der Wind schläft ein, und Allemand führt die Duquesne auf der falschen Seite an den Briten vorbei. Mit Victoire und Tonnant hinter sich trifft er auf Illustrious und Courageux.']],
    ['09:15',['Two British ships lose their masts','Zwei britische Schiffe verlieren ihre Masten'],['The main mast of Illustrious falls and takes the mizen mast with it. Courageux loses the same two. In the calm nobody can help them. At last the three French ships drift past.','Der Großmast der Illustrious stürzt und reißt den Besanmast mit. Die Courageux verliert dieselben beiden. In der Flaute kann ihnen niemand helfen. Endlich treiben die drei Franzosen vorbei.']],
    ['10:05',['Ça Ira and Censeur give up','Ça Ira und Censeur geben auf'],['Cut off from their fleet and with about 400 dead and wounded, both ships strike their flags. The rest of Martin’s fleet makes for the west.','Von ihrer Flotte abgeschnitten und mit etwa 400 Toten und Verwundeten streichen beide die Flagge. Der Rest von Martins Flotte läuft nach Westen ab.']],
    ['14:00',['“We have done very well”','„Wir haben es sehr gut gemacht“'],['Nelson has himself rowed to the flagship and begs Hotham to go on. The admiral refuses: “We must be contented, we have done very well.” Corsica stays British for another year and a half.','Nelson lässt sich zum Flaggschiff rudern und bittet Hotham, die Jagd fortzusetzen. Der Admiral lehnt ab: „Wir müssen zufrieden sein, wir haben es sehr gut gemacht.“ Korsika bleibt noch anderthalb Jahre britisch.']]
  ],
  ships,fates,grapples:[],
  guns:`.95 1.12 INC CAI;1.3 1.42 INC CAI;1.05 1.5 CAI INC;.8 1.3 VES INC;1.9 2.95 AGA CAI;1.95 2.9 CAI AGA;1.9 2.4 CAP CAI;1.8 2.8 BED TIM;1.9 2.8 EGM SAN;1.9 2.8 SAN EGM;1.8 2.8 TIM BED;5.9 6.9 CAI CAP;5.9 6.9 CEN CAP;6.1 6.9 CAP CEN;6.2 7.4 BED CAI;6.3 7.4 CAI BED;6.75 7.1 DUQ LOW;6.9 7.4 MIN DUQ;6.9 7.9 DUQ ILL;7 7.9 ILL DUQ;7.05 8.1 VIC ILL;7.6 8.2 ILL VIC;7.2 8.15 VIC COU;7.2 8.1 COU VIC;7.4 8.3 TON COU;7.6 8.2 COU TON;7.1 8.6 AGA CAI;7.2 8.7 PRI CEN;7.2 8.6 CEN PRI;7.3 8.6 CAI AGA`,
  fights:[[0,1.6,850,390,['Inconstant against Ça Ira','Inconstant gegen Ça Ira'],'INC CAI VES'],[1.9,2.95,830,385,['Nelson behind Ça Ira','Nelson hinter der Ça Ira'],'AGA CAP CAI'],[5.9,7.4,558,502,['The ships left behind','Die zurückgebliebenen Schiffe'],'CAP BED CAI CEN'],[6.9,8.3,690,418,['Allemand against the British van','Allemand gegen die britische Spitze'],'DUQ VIC TON ILL COU']],
  sea:{
    printed:0,keep:[[0,0,1200,860]],
    metres:11,wind:315,swell:260,moon:false,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],flags:{BRI:'red',STG:'blue',WIN:'red'},approach:[-1,3],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,17,112,.55,1.3,.5],[1,26,124,.55,1.3,.4],[2,38,150,.5,1.2,.4],[3,36,220,.5,1,.4],[3.6,2,264,.45,.8,.5],[4,-9.5,290,.4,.7,.6],[4.6,-9.5,60,.4,.6,.6],[5,-8.9,85,.35,.5,.6],[6,2,95,.3,.4,.6],[7,18,112,.3,.3,.4],[8,29,127,.3,.25,.4],[9,36,140,.3,.3,.4],[10,37,216,.35,.5,.3]],
    shots:[[0,'CAI',420,30,9],[1,'CAI',300,340,9],[2,'AGA',320,330,9],[3,'CAI',460,20,10],[4,'CAI',380,340,9],[5,'CEN',520,330,10],[6,'CAP',340,200,9],[7,'ILL',420,150,9],[8,'ILL',360,160,9],[9,'CAI',380,190,9],[10,'BRI',480,200,10]],
    views:[[['Whole battle','Ganze Schlacht'],[640,430],6200,20,30],['CAI'],['AGA'],['CEN'],['CAP'],['ILL'],['DUQ'],['BRI']]
  },
  totals:[[['British and Neapolitans','Briten und Neapolitaner'],['14 ships of the line, one of them Neapolitan, frigates and small vessels','14 Linienschiffe, davon eines aus Neapel, Fregatten und kleine Schiffe'],['74 killed and 284 wounded, no ship lost in the battle','74 Tote und 284 Verwundete, in der Schlacht kein Schiff verloren']],
    [['French','Franzosen'],['14 ships of the line, 13 on the second day, frigates and brigs','14 Linienschiffe, am zweiten Tag 13, Fregatten und Briggs'],['2 ships of the line taken, about 400 killed and wounded in them','2 Linienschiffe erobert, auf ihnen etwa 400 Tote und Verwundete']]],
  notes:[
    ['Times, the wind of the second day and who fought whom follow Clowes. The order of the French line is known only for a few ships, the rest is assumed. All courses are reconstructed and much shortened.','Zeiten, der Wind des zweiten Tages und die Gegner folgen Clowes. Die Reihenfolge der französischen Linie ist nur für wenige Schiffe bekannt, der Rest ist angenommen. Alle Kurse sind rekonstruiert und stark verkürzt.'],
    ['On the first day the wind came from the south-west and later from the south-south-east. The sails are set for the north-west wind of the second day throughout.','Am ersten Tag kam der Wind aus Südwest, später aus Südsüdost. Die Segel stehen durchgehend für den Nordwestwind des zweiten Tages.'],
    ['Clowes gives 74 killed in all, his figures for the single ships add up to 68. Mercure, damaged in the night before, and most frigates and small vessels are left out. 3D ships are typical of their rate, the colours of their sides are assumed.','Clowes nennt insgesamt 74 Tote, seine Zahlen für die einzelnen Schiffe ergeben 68. Die in der Nacht zuvor beschädigte Mercure und die meisten Fregatten und kleinen Schiffe fehlen. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Battle of Genoa','https://en.wikipedia.org/wiki/Battle_of_Genoa_(1795)'],['Fleets and captains','https://en.wikipedia.org/wiki/Battle_of_Genoa_order_of_battle']]
})
