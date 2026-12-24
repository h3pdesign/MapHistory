import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
BRU|0|74|HMS Brunswick|Capt Fitzgerald|74|0|0||||yellow1|afloat
0 640 372 262; 1 588 376 265; 1.5 566 378 264; 2 548 380 262; 3 452 386 262; 4 388 392 262; 5 268 402 262; 6 212 406 262; 7 188 409 262
SOV|0|100|HMS Royal Sovereign|Vice-Admiral Cornwallis · Capt Whitby|100|0|0||||chequer|afloat
0 668 376 262; 1 626 380 262; 1.5 612 381 262; 2 612 382 262; 3 516 390 262; 4 454 396 262; 4.55 408 402 255; 4.8 392 420 180; 5 390 446 165; 5.2 392 464 175; 5.5 372 482 250; 6 326 468 285; 7 268 420 268
BEL|0|74|HMS Bellerophon|Capt Cranstoun|74|0|0||||yellow1|afloat
0 700 380 262; 1 656 384 255; 1.4 624 398 262; 2 578 396 275; 2.4 552 384 270; 3 488 386 262; 4 426 392 262; 5 308 400 262; 6 252 405 262; 7 230 410 262
TRI|0|74|HMS Triumph|Capt Gower|74|0|0||||yellow2|triumph
0 732 384 262; 1 690 388 262; 2 666 392 262; 3 548 394 262; 4 486 402 262; 4.6 438 408 250; 4.85 424 432 180; 5 420 452 165; 5.2 422 470 180; 5.5 402 488 250; 6 356 474 285; 7 298 424 268
MAR|0|74|HMS Mars|Capt Cotton|74|0|12||||yellow2|mars
0 764 388 262; 1 722 392 262; 2 698 398 262; 3 582 408 262; 4 518 420 262; 4.5 474 442 250; 5 414 494 255; 5.4 376 500 275; 6 294 474 285; 7 240 430 268
PHA|0|frigate|HMS Phaeton|Capt Stopford|38|0|0||||yellow1|trick
0 520 330 262; 1 440 314 283; 2 390 300 283; 3 290 280 282; 4 210 262 284; 5 130 240 285; 5.7 110 236 200; 6 118 262 130; 7 160 330 150
PAL|0|frigate|HMS Pallas|Capt Curzon|32|0|0||||yellow1|afloat
0 700 440 262; 1 658 444 262; 2 640 445 262; 3 550 454 262; 4 485 459 262; 5 370 470 262; 6 315 475 262; 7 290 477 262
ZEL|1|74|Zélé|Capt Magnac|74||||||yellow1|topgallant
0 860 330 255; .6 806 352 248; 1 772 366 252; 2 744 372 262; 3 632 384 262; 3.8 584 390 262; 4.2 590 384 275; 5 540 350 270; 6 500 330 266; 7 486 316 60
DRO|1|74|Droits de l’Homme|Capt Cornic|74||||||yellow2|second
0 900 316 255; 1 818 356 246; 2 790 364 262; 3 676 376 262; 3.7 598 398 258; 4 566 410 258; 4.5 526 440 245; 5 474 486 255; 5.35 440 478 290; 6 398 440 280; 6.6 390 424 330; 7 408 404 60
TIG|1|74|Tigre|Capt Bedout|74||||||yellow2|gives
0 936 300 255; 1 860 342 243; 2 834 352 262; 3 716 368 262; 4 602 398 258; 4.6 556 438 245; 5 506 470 255; 5.4 470 460 290; 6 432 424 280; 6.6 424 406 330; 7 440 386 60
VIR|1|frigate|Virginie|Capt Bergeret|||||||yellow2|gives
0 846 440 262; .6 790 432 279; 1 744 424 267; 2 722 436 262; 3 610 444 262; 4 556 458 262; 5 470 540 262; 6 400 540 270; 7 392 530 70
PRO|1|frigate|Proserpine|Capt Daugier|||||||yellow1|gives
0 900 250 262; 1 856 254 262; 2 835 255 262; 3 744 264 262; 4 677 269 262; 5 562 280 262; 6 505 285 262; 6.5 497 279 330; 7 517 263 60
REG|1|frigate|Régénérée|Capt Héron|||||||yellow1|gives
0 942 236 262; 1 898 240 262; 2 877 241 262; 3 786 250 262; 4 719 255 262; 5 604 266 262; 6 547 271 262; 6.5 539 265 330; 7 559 249 60
FRT|1|frigate|Fraternité||||||||yellow1|gives
0 984 222 262; 1 940 226 262; 2 919 227 262; 3 828 236 262; 4 761 241 262; 5 646 252 262; 6 589 257 262; 6.5 581 251 330; 7 601 235 60
INS|1|frigate|Insurgente||||||||yellow1|gives
0 1026 208 262; 1 982 212 262; 2 961 213 262; 3 870 222 262; 4 803 227 262; 5 688 238 262; 6 631 243 262; 6.5 623 237 330; 7 643 221 60
RED|1|74|Redoutable|Rear-Admiral Kerguelen · Capt Moncousu|74||||||yellow2|gives
0 880 430 262; 1 836 434 262; 2 816 435 262; 3 726 444 262; 4 659 449 262; 5 545 460 262; 6 489 465 262; 6.5 481 459 330; 7 501 443 60
FRM|1|74|Formidable|Capt Linois|74||||||yellow1|gives
0 912 433 262; 1 868 437 262; 2 848 438 262; 3 758 446 262; 4 691 452 262; 5 577 463 262; 6 521 468 262; 6.5 513 462 330; 7 533 446 60
PEU|1|120|Peuple|Vice-Admiral Villaret de Joyeuse · Capt Angot|120||||||chequer|gives
0 944 436 262; 1 900 440 262; 2 880 441 262; 3 790 450 262; 4 723 455 262; 5 609 466 262; 6 553 471 262; 6.5 545 465 330; 7 565 449 60
MUC|1|74|Mucius|Capt Larréguy|74||||||yellow1|gives
0 976 439 262; 1 932 443 262; 2 912 444 262; 3 822 452 262; 4 755 458 262; 5 641 469 262; 6 585 474 262; 6.5 577 468 330; 7 597 452 60
WAT|1|74|Wattignies|Capt Donat|74||||||yellow2|gives
0 1008 442 262; 1 964 446 262; 2 944 447 262; 3 854 456 262; 4 787 461 262; 5 673 472 262; 6 617 477 262; 6.5 609 471 330; 7 629 455 60
BRV|1|50|Brave||50||||||black|gives
0 930 374 262; 1 886 378 262; 2 866 379 262; 3 776 388 262; 4 709 393 262; 5 595 404 262; 6 539 409 262; 6.5 531 403 330; 7 551 387 60
DRY|1|frigate|Dryade||||||||yellow2|gives
0 976 366 262; 1 932 370 262; 2 912 371 262; 3 822 380 262; 4 755 385 262; 5 641 396 262; 6 585 401 262; 6.5 577 395 330; 7 597 379 60
NES|1|74|Nestor|Rear-Admiral Vence · Capt Henry|74||||||yellow1|gives
0 836 560 262; 1 792 558 266; 2 770 554 268; 3 664 534 270; 4 592 508 276; 4.6 532 494 281; 5 490 488 266; 5.4 462 476 290; 6 424 452 290; 6.6 416 438 340; 7 436 422 70
FOU|1|74|Fougueux|Capt Giot-Labrière|74||||||yellow2|gives
0 870 564 262; 1 826 562 266; 2 804 558 268; 3 698 538 270; 4 626 512 276; 4.6 566 498 281; 5 524 492 266; 5.4 496 480 290; 6 458 456 290; 6.6 450 442 340; 7 470 426 70
ALE|1|74|Alexandre|Capt Guillemet|74||||||yellow2|gives
0 904 568 262; 1 860 572 262; 2 840 573 262; 3 750 582 262; 4 683 587 262; 5 569 598 262; 6 513 603 262; 6.5 505 597 330; 7 525 581 60
JEB|1|74|Jean Bart|Capt Le Gouardun|74||||||yellow2|gives
0 938 572 262; 1 894 576 262; 2 874 577 262; 3 784 586 262; 4 717 591 262; 5 603 602 262; 6 547 607 262; 6.5 539 601 330; 7 559 585 60
SCE|1|50|Scévola||50||||||black|gives
0 900 620 262; 1 856 624 262; 2 836 625 262; 3 746 634 262; 4 679 639 262; 5 565 650 262; 6 509 655 262; 6.5 501 649 330; 7 521 633 60
COC|1|frigate|Cocarde||||||||yellow1|gives
0 942 626 262; 1 898 630 262; 2 878 631 262; 3 788 640 262; 4 721 645 262; 5 607 656 262; 6 551 661 262; 6.5 543 655 330; 7 563 639 60
FID|1|frigate|Fidèle||||||||yellow1|gives
0 984 632 262; 1 940 636 262; 2 920 637 262; 3 830 646 262; 4 763 651 262; 5 649 662 262; 6 593 667 262; 6.5 585 661 330; 7 605 645 60`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  mars:['Main mast, topsail yards and rigging damaged','Großmast, Marsrahen und Takelage beschädigt'],
  triumph:['Cuts away much of her stern to fit more guns','Sägt einen großen Teil des Hecks weg, um mehr Geschütze aufzustellen'],
  trick:['Signals to a fleet that does not exist','Gibt Signale an eine Flotte, die es nicht gibt'],
  topgallant:['Loses the top of her main mast and falls back','Verliert die Spitze des Großmasts und fällt zurück'],
  second:['Carries on the attack on Mars, then hauls off','Führt den Angriff auf die Mars fort und zieht sich dann zurück'],
  gives:['Gives up the chase in the evening','Gibt die Jagd am Abend auf']
}

export default seaBattle({
  id:'cornwallis',title:['Cornwallis’s Retreat','Cornwallis’ Rückzug'],colours:['#a81f2d','#2459a8'],
  commands:['Cornwallis','Villaret de Joyeuse'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['04:00',['Three groups at daybreak','Drei Gruppen bei Tagesanbruch'],['The day before, Cornwallis ran into Villaret’s whole fleet with five ships of the line and two frigates. During the night Bellerophon and Brunswick threw anchors and provisions overboard to sail faster. In vain: the French are coming up in three groups.','Am Vortag ist Cornwallis mit fünf Linienschiffen und zwei Fregatten auf Villarets ganze Flotte gestoßen. In der Nacht haben Bellerophon und Brunswick Anker und Vorräte über Bord geworfen, um schneller zu werden. Vergebens: Die Franzosen kommen in drei Gruppen heran.']],
    ['09:00',['Mars under fire','Die Mars unter Feuer'],['The leading French ship opens fire on Mars, the last of the line. The frigate Virginie keeps yawing under her quarter to fire at her.','Das vorderste französische Schiff eröffnet das Feuer auf die Mars, das letzte der Linie. Die Fregatte Virginie dreht immer wieder schräg hinter ihr bei und feuert.']],
    ['09:30',['Bellerophon to the front','Die Bellerophon nach vorn'],['Bellerophon sails badly and can least afford to lose a spar. Cornwallis shortens sail and lets her pass him on the lee side.','Die Bellerophon segelt schlecht und kann am wenigsten eine Rah entbehren. Cornwallis nimmt Segel weg und lässt sie in Lee an sich vorbei.']],
    ['12:00',['Guns through the stern','Geschütze durchs Heck'],['All five fire from their sterns. The crews cut away windows and galleries to fit more guns, in Triumph almost the whole stern.','Alle fünf feuern aus dem Heck. Die Besatzungen schlagen Fenster und Galerien heraus, um mehr Geschütze aufzustellen, auf der Triumph fast das ganze Heck.']],
    ['13:30',['The leader drops back','Der Vorderste fällt zurück'],['The leading French ship loses her main topgallant mast and falls behind. The second has taken her place. Far ahead the frigate Phaeton signals that friendly ships of the line are in sight.','Das vorderste französische Schiff verliert die Großbramstenge und bleibt zurück. Das zweite hat seinen Platz eingenommen. Weit voraus meldet die Fregatte Phaeton mit Signalen befreundete Linienschiffe in Sicht.']],
    ['17:00',['Cornwallis turns back','Cornwallis kehrt um'],['Mars has been badly hit aloft and drifts towards the enemy. Four French ships bear down on her. Cornwallis turns round with Royal Sovereign and Triumph and fires along the decks of the nearest from ahead.','Die Mars ist in der Takelage schwer getroffen und treibt auf den Gegner zu. Vier Franzosen stoßen auf sie herab. Cornwallis macht mit Royal Sovereign und Triumph kehrt und beschießt die nächsten von vorn der Länge nach.']],
    ['18:10',['A chance sail','Zufällige Segel'],['The firing ends. Just where Phaeton has been signalling all day, a few small sails really do appear.','Das Feuer endet. Genau dort, wohin die Phaeton den ganzen Tag Signale gegeben hat, tauchen wirklich ein paar kleine Segel auf.']],
    ['18:40',['Villaret gives up','Villaret gibt auf'],['The French shorten sail and turn east. Five ships have got away from twelve. Six days later Bridport’s fleet meets Villaret off Groix.','Die Franzosen kürzen die Segel und drehen nach Osten ab. Fünf Schiffe sind zwölf entkommen. Sechs Tage später trifft Bridports Flotte vor Groix auf Villaret.']]
  ],
  ships,fates,grapples:[],
  guns:`.95 3.9 ZEL MAR;.95 4 MAR ZEL;.95 3.9 VIR MAR;1.1 3.9 MAR VIR;2.7 4.3 TRI ZEL;2.7 4 SOV ZEL;2.8 4 BEL VIR;2.8 4 BRU VIR;3.4 5.1 DRO MAR;3.6 5.1 MAR DRO;3.8 5.6 TRI DRO;3.9 5.2 TIG MAR;4.2 5.1 NES MAR;4.4 5.1 FOU MAR;4.75 5.4 SOV DRO;4.85 5.5 TRI TIG;4.75 5.5 SOV NES;5.2 5.9 DRO SOV;5.3 6.05 TRI NES;5.4 6 NES TRI`,
  fights:[[.95,3.9,735,400,['Mars at the end of the line','Die Mars am Ende der Linie'],'MAR ZEL VIR'],[4.4,5.7,440,475,['Cornwallis saves Mars','Cornwallis rettet die Mars'],'SOV TRI MAR DRO TIG NES FOU']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:11,wind:0,swell:300,moon:false,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],flags:{SOV:'blue'},approach:[-1,8],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-1,53,.4,.8,.7],[1,47,108,.35,.8,.4],[2,51,115,.35,.8,.4],[3,66,180,.3,.8,.3],[4,59,222,.3,.8,.3],[5,27,276,.35,.8,.4],[6,15,288,.4,.7,.5],[7,10,293,.4,.7,.5]],
    shots:[[0,'MAR',560,300,10],[1,'MAR',340,230,9],[2,'SOV',380,200,9],[3,'TRI',340,220,9],[4,'MAR',400,330,9],[5,'SOV',420,300,9],[6,'PHA',460,120,10],[7,'SOV',520,280,10]],
    views:[[['Whole battle','Ganze Schlacht'],[620,420],6200,200,28],['SOV'],['MAR'],['TRI'],['BEL'],['PHA'],['PEU'],['VIR']]
  },
  totals:[[['British','Briten'],['5 ships of the line and 2 frigates','5 Linienschiffe und 2 Fregatten'],['12 wounded, all in Mars, no ship lost','12 Verwundete, alle auf der Mars, kein Schiff verloren']],
    [['French','Franzosen'],['12 ships of the line, 2 cut-down ships, 12 or more frigates and small vessels','12 Linienschiffe, 2 um ein Deck verkleinerte Schiffe, mindestens 12 Fregatten und kleine Schiffe'],['Not known, no ship lost','Nicht bekannt, kein Schiff verloren']]],
  notes:[
    ['Times, the British order and the size of the three French groups follow Clowes. He does not name the leading French ships: that Zélé, Droits de l’Homme, Tigre, Nestor and Fougueux attacked Mars is an assumption, and so is the place of every French ship except Virginie.','Zeiten, die britische Reihenfolge und die Größe der drei französischen Gruppen folgen Clowes. Die vordersten Franzosen nennt er nicht: Dass Zélé, Droits de l’Homme, Tigre, Nestor und Fougueux die Mars angriffen, ist angenommen, ebenso der Platz aller französischen Schiffe außer der Virginie.'],
    ['The chase went on for many miles to the west; the map shortens it. All courses are reconstructed. Five frigates and the small vessels are left out.','Die Jagd ging viele Meilen nach Westen, die Karte verkürzt sie. Alle Kurse sind rekonstruiert. Fünf Fregatten und die kleinen Schiffe fehlen.'],
    ['3D ships are typical of their rate, the colours of their sides are assumed. The broken sterns are not shown.','Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen. Die herausgeschlagenen Hecks sind nicht dargestellt.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Cornwallis’s Retreat','https://en.wikipedia.org/wiki/Cornwallis%27s_Retreat'],['Fleets and captains','https://en.wikipedia.org/wiki/Biscay_campaign_of_June_1795_order_of_battle']]
})
