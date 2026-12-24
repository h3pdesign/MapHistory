import {seaBattle} from './build.js'
import ground from './dardanelles-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
CAN|0|80|HMS Canopus|Rear-Admiral Louis · Capt Shortland|80|0|3||||yellow2|afloat
0.0 590 820 30; 0.25 602 799 29; 0.5 613 778 18; 0.75 622 738 9; 1.0 626 694 2; 1.25 626 622 0; 1.5 626 549 2; 1.75 631 476 5; 2.0 639 404 9; 2.25 653 336 12; 2.5 668 268 18; 2.75 697 202 40; 3.0 754 164 67; 3.25 822 148 79; 3.5 887 139 82; 3.75 954 130 85; 4.0 1020 127 87; 4.2 1028 126 86; 4.4 1035 126 265; 5.2 885 139 257; 6.0 748 191 246; 6.25 707 219 215; 6.5 686 279 196; 6.75 670 350 191; 7.0 658 421 188; 7.25 649 492 185; 7.5 646 562 181; 7.75 646 633 180; 8.0 645 706 184; 8.25 635 778 198; 8.5 603 839 207; 8.75 571 901 216; 9 521 953 224
REP|0|74|HMS Repulse|Capt Legge|74|10|10||||yellow1|hit
0.0 578 843 28; 0.25 589 822 29; 0.5 601 801 27; 0.75 619 764 16; 1.0 624 719 3; 1.25 626 648 1; 1.5 626 575 1; 1.75 628 502 4; 2.0 636 430 22; 2.6 702 318 15; 3 704 312 15; 3.83 704 312 15; 4.17 677 229 1; 4.34 707 195 48; 4.51 741 172 61; 4.68 782 153 100; 6.0 770 177 226; 6.25 728 205 226; 6.5 692 253 204; 6.75 675 324 192; 7.0 661 396 189; 7.25 652 466 186; 7.5 646 536 182; 7.75 646 607 180; 8.0 646 678 182; 8.25 640 749 193; 8.5 615 816 204; 8.75 583 878 213; 9 539 935 218
ROY|0|100|HMS Royal George|Vice-Admiral Duckworth · Capt Dunn|100|3|27||||chequer|afloat
0.0 566 866 28; 0.25 577 845 29; 0.5 589 824 28; 0.75 609 784 22; 1.0 621 745 9; 1.25 626 674 2; 1.5 626 601 0; 1.75 626 529 3; 2.0 633 456 6; 2.25 642 387 10; 2.5 656 319 13; 2.75 672 252 23; 3.0 711 192 45; 3.25 770 155 70; 3.5 836 146 82; 3.75 901 137 83; 4.0 968 129 84; 4.2 976 129 86; 4.4 983 128 264; 5.2 885 139 257; 6.0 791 172 249; 6.25 750 190 239; 6.5 698 228 212; 6.75 681 299 193; 7.0 666 371 190; 7.25 655 440 188; 7.5 647 511 184; 7.75 646 581 180; 8.0 646 652 181; 8.25 643 723 188; 8.5 627 793 200; 8.75 595 855 209; 9 558 916 211
WIN|0|98|HMS Windsor Castle|Capt Boyles|98|3|13||||chequer|mast
0.0 554 889 28; 0.25 565 868 29; 0.5 577 847 28; 0.75 597 807 27; 1.0 618 767 15; 1.25 626 700 3; 1.5 626 627 0; 1.75 626 555 2; 2.0 630 482 5; 2.25 638 413 9; 2.5 651 345 12; 2.75 666 277 15; 3.0 689 207 36; 3.25 744 170 64; 3.5 810 149 77; 3.75 876 140 82; 4.0 941 131 82; 4.2 950 130 86; 4.4 957 130 262; 5.2 885 139 255; 6.0 816 169 252; 6.25 772 176 246; 6.5 711 216 221; 6.75 687 274 197; 7.0 671 345 192; 7.25 658 415 189; 7.5 650 485 185; 7.75 646 555 182; 8.0 646 626 180; 8.25 646 696 183; 8.5 639 766 196; 8.75 607 832 207; 9 575 893 208
STA|0|64|HMS Standard|Capt Harvey|64|8|47||||yellow2|explosion
0.0 539 907 41; 0.25 553 891 34; 0.5 564 870 28; 0.75 585 830 28; 1.0 606 790 20; 1.25 623 725 8; 1.5 626 653 1; 1.75 626 581 0; 2.0 627 507 18; 2.6 688 390 15; 3 690 384 15; 3.83 690 384 15; 4.43 674 243 9; 4.73 721 185 51; 5.03 788 152 73; 5.32 859 143 104; 6.0 842 165 246; 6.25 793 172 251; 6.5 732 202 232; 6.75 693 249 205; 7.0 676 320 192; 7.25 662 390 189; 7.5 653 460 187; 7.75 646 529 183; 8.0 646 600 180; 8.25 646 670 182; 8.5 641 740 191; 8.75 619 809 203; 9 587 870 208
POM|0|80|HMS Pompée|Rear-Admiral Smith · Capt Dacres|74|0|0||||yellow2|afloat
0.0 521 925 45; 0.25 538 908 44; 0.5 552 893 32; 0.75 573 853 28; 1.0 594 813 25; 1.25 620 750 13; 1.5 626 679 2; 1.75 626 607 0; 2.0 626 534 15; 2.7 692 352 15; 3 694 346 15; 3.83 694 346 15; 4.4 690 206 17; 4.69 747 168 65; 4.98 817 148 78; 5.27 885 139 105; 6.0 868 162 247; 6.25 818 168 257; 6.5 754 188 245; 6.75 699 224 214; 7.0 682 295 193; 7.25 667 364 191; 7.5 656 434 188; 7.75 648 504 184; 8.0 646 574 181; 8.25 646 644 181; 8.5 644 714 186; 8.75 631 786 199; 9 599 847 208
THU|0|74|HMS Thunderer|Capt Talbot|74|2|14||||yellow1|afloat
0.0 503 943 43; 0.25 519 926 44; 0.5 536 909 40; 0.75 561 876 32; 1.0 582 836 28; 1.25 616 772 18; 1.5 625 704 4; 1.75 626 633 0; 2.0 626 560 16; 2.65 684 424 15; 3 686 418 15; 3.83 686 418 15; 4.57 674 243 11; 4.95 735 176 57; 5.32 822 148 77; 5.69 911 135 98; 6.0 894 158 246; 6.25 844 165 262; 6.5 771 175 249; 6.75 714 214 221; 7.0 688 270 199; 7.25 672 339 192; 7.5 659 408 189; 7.75 651 479 185; 8.0 646 548 182; 8.25 646 618 180; 8.5 646 687 183; 8.75 639 758 194; 9 611 824 203
ACT|0|frigate|HMS Active|Capt Moubray|38|0|8||||yellow1|watch
0.0 466 980 45; 0.25 483 963 45; 0.5 500 946 45; 0.75 532 914 42; 1.0 558 882 32; 1.25 592 818 26; 1.5 620 756 14; 1.75 626 685 2; 2.0 626 612 13; 2.65 676 474 40; 3 690 484 60; 3.6 684 460 0; 3.83 690 440 0; 4.5 672 330 355; 5.05 712 192 45; 5.5 806 158 80; 6 919 154 93; 6.25 870 161 262; 6.5 797 171 254; 6.75 736 199 235; 7.0 694 244 207; 7.25 678 313 192; 7.5 664 383 190; 7.75 654 453 187; 8.0 646 522 183; 8.25 646 592 180; 8.5 646 661 182; 8.75 642 732 189; 9 623 801 195
END|0|frigate|HMS Endymion|Capt Capell|40|0|0||||yellow2|afloat
0.0 484 962 45; 0.25 501 945 45; 0.5 518 928 45; 0.75 550 896 37; 1.0 570 859 28; 1.25 604 795 22; 1.5 622 730 9; 1.75 626 659 2; 2.0 626 586 0; 2.25 626 517 3; 2.5 634 448 7; 2.75 644 379 10; 3.0 657 312 12; 3.25 673 247 25; 3.5 713 191 47; 3.75 773 155 70; 4.0 838 145 81; 4.2 846 144 82; 4.4 853 143 82; 5.2 898 137 95; 6.0 945 151 185; 6.25 896 158 262; 6.5 823 168 259; 6.75 758 185 245; 7.0 697 226 216; 7.25 683 288 192; 7.5 669 358 191; 7.75 657 427 188; 8.0 649 498 185; 8.25 646 566 181; 8.5 646 635 180; 8.75 645 706 184; 9 635 778 188
MET|0|brig|HMS Meteor (bomb vessel)~HMS Meteor (Bombenschiff)|Commander Collins|8|0|8||||black|mortar
0.0 530 916 45; 0.25 547 899 39; 0.5 558 881 29; 0.75 579 842 28; 1.0 600 802 22; 1.25 622 738 11; 1.5 626 666 2; 1.75 626 594 10; 2.8 664 446 15; 3.1 666 436 15; 3.83 666 436 15; 4.64 677 231 19; 5.04 760 160 65; 5.45 869 141 82; 5.85 976 129 96; 6.0 957 150 248; 6.25 908 156 262; 6.5 836 166 261; 6.75 769 178 248; 7.0 707 218 220; 7.25 686 276 196; 7.5 671 345 191; 7.75 658 414 189; 8.0 650 485 185; 8.25 646 553 182; 8.5 646 622 180; 8.75 646 692 183; 9 639 762 186
LUC|0|brig|HMS Lucifer (bomb vessel)~HMS Lucifer (Bombenschiff)|Commander Elliot|8|0|0||||black|afloat
0.0 493 953 45; 0.25 510 936 45; 0.5 527 919 43; 0.75 555 888 35; 1.0 576 848 28; 1.25 610 784 20; 1.5 624 717 7; 1.75 626 646 1; 2.0 626 573 12; 2.7 664 470 15; 3 666 464 15; 3.83 666 464 15; 4.64 668 266 12; 5.04 726 182 53; 5.45 823 148 76; 5.85 924 134 96; 6.0 906 156 247; 6.25 857 163 262; 6.5 784 173 252; 6.75 725 207 228; 7.0 691 257 203; 7.25 675 326 192; 7.5 661 396 189; 7.75 652 466 186; 8.0 646 535 182; 8.25 646 605 180; 8.5 646 674 182; 8.75 641 745 192; 9 617 813 199
TSH|1|64|Turkish ship of 64 guns~Türkisches Linienschiff mit 64 Kanonen||64|||||2.95|yellow1|burnt
0 716 312 200; 2.6 716 312 200; 2.95 737 318 150; 5 737 318 150
TFA|1|frigate|Turkish frigate, 40 guns~Türkische Fregatte, 40 Kanonen||40|||||2.9|black|burnt
0 720 340 200; 2.55 720 340 200; 2.9 744 346 150; 5 744 346 150
TFB|1|frigate|First Turkish frigate, 36 guns~Erste türkische Fregatte, 36 Kanonen||36|||||2.9|yellow1|burnt
0 718 368 200; 2.55 718 368 200; 2.9 738 374 150; 5 738 374 150
TFC|1|frigate|Second Turkish frigate, 36 guns~Zweite türkische Fregatte, 36 Kanonen||36|||||2.95|black|burnt
0 712 396 200; 2.6 712 396 200; 2.95 728 402 150; 5 728 402 150
TFD|1|frigate|Turkish frigate, 32 guns~Türkische Fregatte, 32 Kanonen||32|||||3.2|yellow1|burntactive
0 708 424 200; 2.3 708 424 200; 2.6 712 462 175; 2.95 722 500 170; 5 722 500 170
TCA|1|brig|Turkish corvette, 22 guns~Türkische Korvette, 22 Kanonen||22|||||2.9|black|ashore
0 738 300 200; 2.5 738 300 200; 2.9 754 306 140; 5 754 306 140
TCB|1|brig|Turkish corvette, 18 guns~Türkische Korvette, 18 Kanonen||18|||||2.9|yellow1|taken
0 740 326 200; 3.6 740 326 200; 5 740 326 200
TCC|1|brig|First Turkish corvette, 10 guns~Erste türkische Korvette, 10 Kanonen||10|||||2.85|black|ashore
0 734 386 200; 2.5 734 386 200; 2.85 738 392 140; 5 738 392 140
TCD|1|brig|Second Turkish corvette, 10 guns~Zweite türkische Korvette, 10 Kanonen||10|||||2.85|black|ashore
0 724 416 200; 2.5 724 416 200; 2.85 728 420 140; 5 728 420 140
TBA|1|brig|First Turkish brig~Erste türkische Brigg||||||||black|escaped
0 726 286 200; 1.75 726 286 200; 1.95 722 270 340; 2.2 730 226 20; 2.6 800 206 80; 3.5 1000 200 80; 4.3 1176 196 80; 9 1176 190 80
TBB|1|brig|Second Turkish brig~Zweite türkische Brigg|||||||2.85|black|ashore
0 712 446 200; 2.5 712 446 200; 2.85 722 450 140; 5 722 450 140
TGA|1|schooner|First Turkish gunboat~Erstes türkisches Kanonenboot|||||||2.9|black|taken
0 700 446 200; 5 700 446 200
TGB|1|schooner|Second Turkish gunboat~Zweites türkisches Kanonenboot|||||||2.85|black|ashore
0 704 470 200; 2.4 704 470 200; 2.85 722 474 140; 5 722 474 140
TGC|1|schooner|Third Turkish gunboat~Drittes türkisches Kanonenboot|||||||2.85|black|ashore
0 752 340 200; 2.4 752 340 200; 2.85 758 334 140; 5 758 334 140
KIL|1|fort|Castle of Kilid Bahr~Festung Kilitbahir||||||||black|castle
0 562 746 90
CHA|1|fort|Castle of Chanak~Festung Çanakkale||||||||black|castle
0 706 736 270
NAG|1|fort|Redoubt on Point Pesquies~Schanze auf Kap Nagara||31||||||black|redoubt
0 750 278 250`

const fates={
  afloat:['Comes back','Kommt zurück'],
  hit:['Hit by a stone ball on the way back, ten men killed','Auf dem Rückweg von einer Steinkugel getroffen, zehn Tote'],
  mast:['A stone ball of 800 pounds nearly cuts her main mast in two','Eine Steinkugel von 360 Kilogramm schlägt den Großmast fast durch'],
  explosion:['A stone ball sets off an explosion on board','Eine Steinkugel löst an Bord eine Explosion aus'],
  mortar:['Loses her tow on the way back and narrowly escapes','Verliert auf dem Rückweg die Schleppleine und entkommt knapp'],
  watch:['Stays behind to guard the strait','Bleibt zurück und bewacht die Meerenge'],
  burnt:['Runs ashore and is burnt','Läuft auf Grund und wird verbrannt'],
  burntactive:['Driven ashore by Active and burnt','Von der Active auf den Strand getrieben und verbrannt'],
  ashore:['Runs ashore','Läuft auf Grund'],
  taken:['Strikes her flag and is taken','Streicht die Flagge und wird erobert'],
  escaped:['Cuts her cable and sails for Constantinople','Kappt das Ankertau und segelt nach Konstantinopel'],
  castle:['Fires on the ships both times','Feuert beide Male auf die Schiffe'],
  redoubt:['Unfinished. Stormed and spiked, armed again two weeks later','Unfertig. Gestürmt und vernagelt, zwei Wochen später wieder bewaffnet']
}

export default seaBattle({
  id:'dardanelles',title:['Duckworth in the Dardanelles','Duckworth in den Dardanellen'],colours:['#a81f2d','#2c6e49'],
  commands:['Duckworth','Ottoman Rear-Admiral'],
  plan:{height:1000,drawn:true,coast:true},
  armies:[['British','Briten'],['Ottomans','Osmanen']],
  phases:[
    [['19 February 08:00','19. Februar 08:00'],['Past the outer castles','An den äußeren Burgen vorbei'],['The Ottoman Empire has turned to Napoleon. Duckworth is to force the strait with seven ships of the line and make Constantinople hand over its fleet. The castles at the entrance, south of this map, have already fired on him. He hardly answered.','Das Osmanische Reich hat sich Napoleon zugewandt. Duckworth soll mit sieben Linienschiffen die Meerenge erzwingen und Konstantinopel zur Übergabe der Flotte bringen. Die Burgen an der Einfahrt, südlich dieser Karte, haben ihn schon beschossen. Er hat kaum geantwortet.']],
    ['09:30',['The narrows','Die engste Stelle'],['Between Kilid Bahr and Chanak the strait is little more than a kilometre wide. Both castles fire, and this time every ship answers. Up to here the squadron has six dead and 51 wounded.','Zwischen Kilitbahir und Çanakkale ist die Meerenge kaum mehr als einen Kilometer breit. Beide Festungen feuern, und diesmal antwortet jedes Schiff. Bis hierher hat das Geschwader sechs Tote und 51 Verwundete.']],
    ['10:00',['The Turkish squadron','Das türkische Geschwader'],['Below Point Pesquies, today Nagara, an Ottoman squadron lies at anchor: one ship of the line, four frigates and smaller vessels. A brig cuts her cable and escapes to warn the capital. The others open fire.','Vor Kap Nagara liegt ein osmanisches Geschwader vor Anker: ein Linienschiff, vier Fregatten und kleinere Schiffe. Eine Brigg kappt das Ankertau und entkommt in Richtung Hauptstadt. Die übrigen eröffnen das Feuer.']],
    ['10:30',['Half an hour','Eine halbe Stunde'],['Sir Sidney Smith anchors his ships close alongside. After half an hour all the Turkish ships have run ashore except two, which are taken. Boats set the large ones on fire, and sailors and marines storm the redoubt. Four British are killed, 26 wounded.','Sir Sidney Smith ankert mit seinen Schiffen dicht daneben. Nach einer halben Stunde sind alle türkischen Schiffe auf den Strand gelaufen bis auf zwei, die erobert werden. Boote stecken die großen in Brand, Matrosen und Seesoldaten stürmen die Schanze. Vier Briten fallen, 26 werden verwundet.']],
    ['17:00',['On to Constantinople','Weiter nach Konstantinopel'],['The rest of the squadron has anchored three miles further up. In the evening Smith follows, and all sail into the Sea of Marmara. Only Active stays to guard the strait.','Das übrige Geschwader hat drei Meilen weiter oben geankert. Am Abend folgt Smith, und alle segeln ins Marmarameer. Nur die Active bleibt zurück und bewacht die Meerenge.']],
    [['20 February to 2 March','20. Februar bis 2. März'],['Ten lost days','Zehn verlorene Tage'],['Duckworth anchors eight miles off the city, too far to threaten it, and negotiates. The Turks gain time and set up guns, in the capital and along the strait. On 1 March he turns back without having achieved anything.','Duckworth ankert acht Meilen vor der Stadt, zu weit weg für eine Drohung, und verhandelt. Die Türken gewinnen Zeit und stellen Geschütze auf, in der Hauptstadt und an der Meerenge. Am 1. März kehrt er um, ohne etwas erreicht zu haben.']],
    [['3 March 08:15','3. März 08:15'],['The way back','Der Rückweg'],['With a fresh north-east wind the squadron comes down the strait in the same order.','Mit frischem Nordostwind kommt das Geschwader in derselben Reihenfolge die Meerenge herunter.']],
    [['Morning','Vormittag'],['Thirteen guns in greeting','Dreizehn Schuss zum Gruß'],['Duckworth has a salute of thirteen guns fired. The answer comes with balls, from the castles and from the redoubt that was destroyed two weeks ago.','Duckworth lässt dreizehn Schuss Salut feuern. Die Antwort kommt scharf, aus den Festungen und aus der Schanze, die vor zwei Wochen zerstört wurde.']],
    [['Late morning','Später Vormittag'],['Balls of stone','Kugeln aus Stein'],['The old Turkish guns throw stone balls of up to 800 pounds. One nearly cuts through the main mast of Windsor Castle, another causes an explosion in Standard: 8 dead and 47 wounded.','Die alten türkischen Geschütze werfen Steinkugeln von bis zu 360 Kilogramm. Eine schlägt den Großmast der Windsor Castle fast durch, eine andere löst auf der Standard eine Explosion aus: 8 Tote und 47 Verwundete.']],
    ['11:35',['Out of range','Außer Reichweite'],['The last battery is behind them. The Russian admiral Senyavin asks Duckworth to go back with him and try again. He refuses. In 1915 a British and French fleet will fail in the same strait.','Die letzte Batterie liegt hinter ihnen. Der russische Admiral Senjawin bittet Duckworth, mit ihm noch einmal umzukehren. Er lehnt ab. 1915 scheitert eine britisch-französische Flotte an derselben Meerenge.']]
  ],
  ships,fates,grapples:[],
  guns:`.85 1.35 KIL CAN;.85 1.3 CAN CHA;1 1.5 CHA ROY;1.05 1.5 ROY KIL;1.1 1.6 KIL WIN;1.15 1.6 WIN CHA;1.25 1.7 STA KIL;1.3 1.75 CHA POM;1.35 1.8 POM CHA;1.4 1.85 KIL THU;1.4 1.9 THU KIL;1.5 1.95 CHA END;1.95 2.4 TSH CAN;2 2.4 CAN TSH;2.1 2.6 TFA ROY;2.1 2.6 ROY TFA;2.2 2.7 WIN TFB;2.35 2.9 REP TSH;2.35 2.75 TSH REP;2.55 2.95 POM TFA;2.4 2.7 TFA POM;2.5 2.95 STA TFB;2.45 2.8 TFC STA;2.5 2.95 THU TFC;2.4 2.8 TFD ACT;2.6 3.1 ACT TFD;2.2 3.2 NAG REP;3 3.4 REP NAG;6.4 7 NAG CAN;6.6 7.2 NAG ROY;6.6 7.2 ROY NAG;6.8 7.4 NAG STA;6.9 7.4 THU NAG;7.1 7.7 NAG END;7.6 8.2 CHA CAN;7.7 8.3 KIL REP;7.8 8.3 ROY CHA;7.8 8.4 CHA WIN;7.9 8.5 KIL STA;8 8.6 WIN KIL;8.1 8.7 CHA THU;8.1 8.7 THU CHA;8.2 8.8 KIL ACT;8.3 8.9 CHA END;8.3 8.9 END CHA`,
  fire:{TSH:[3.1,4.7],TFA:[3.05,4.7],TFB:[3.1,4.7],TFC:[3.15,4.7],TFD:[3.25,4.7],STA:[8.25,8.4]},
  sinking:{TSH:[4.6,5],TFA:[4.6,5],TFB:[4.6,5],TFC:[4.6,5],TFD:[4.6,5]},
  fights:[[.85,1.9,636,740,['The narrows','Die engste Stelle'],'CAN ROY WIN POM THU KIL CHA'],[2,3.2,712,360,['Sidney Smith against the Turkish squadron','Sidney Smith gegen das türkische Geschwader'],'POM REP STA THU ACT TSH TFA TFB TFC TFD NAG'],[6.4,7.6,705,280,['The redoubt fires again','Die Schanze feuert wieder'],'CAN ROY STA NAG'],[7.6,8.9,636,735,['Stone balls','Steinkugeln'],'WIN STA THU END KIL CHA']],
  sea:{
    printed:0,keep:[[0,0,1200,1000]],
    metres:12,wind:202,winds:[[0,202],[4.8,202],[5.8,45]],swell:200,moon:false,ensigns:['white','ottoman'],jack:'jack',nations:[0,1],flags:{POM:'blue'},approach:[-1,0],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,12,116,.45,.35,.5],[1,26,134,.45,.35,.4],[2,30,142,.45,.35,.4],[3,33,149,.45,.35,.4],[4,6,249,.4,.35,.5],[5,30,150,.6,.4,.5],[6,18,116,.4,.4,.4],[7,28,130,.4,.4,.4],[8,36,146,.4,.4,.4],[9,42,168,.4,.4,.4]],
    shots:[[0,'ROY',520,230,12],[1,'CAN',460,20,10],[2,'TSH',620,290,11],[3,'TSH',620,90,12],[4,'POM',480,220,10],[5,'ROY',520,200,10],[6,'CAN',520,250,10],[7,'ROY',420,300,9],[8,'WIN',420,20,9],[9,'STA',460,330,10]],
    views:[[['Whole battle','Ganze Schlacht'],[660,480],7800,200,30],['ROY'],['CAN'],['POM'],['STA'],['TSH'],[['Point Nagara','Kap Nagara'],[730,340],1700,270,16],[['The narrows','Die engste Stelle'],[636,740],1900,190,15]]
  },
  totals:[[['British','Briten'],['7 ships of the line, 2 frigates and 2 bomb vessels','7 Linienschiffe, 2 Fregatten und 2 Bombenschiffe'],['10 killed and 77 wounded on the way up, 26 killed and 130 wounded on the way back','Auf dem Hinweg 10 Tote und 77 Verwundete, auf dem Rückweg 26 Tote und 130 Verwundete']],
    [['Ottomans','Osmanen'],['1 ship of the line, 4 frigates, 4 corvettes, 2 brigs, 3 gunboats and the batteries','1 Linienschiff, 4 Fregatten, 4 Korvetten, 2 Briggs, 3 Kanonenboote und die Batterien'],['13 ships driven ashore, burnt or taken, casualties not known','13 Schiffe auf den Strand getrieben, verbrannt oder erobert, Verluste nicht bekannt']]],
  notes:[
    ['Times, the order of the squadron and the list of Turkish ships follow Clowes. The losses on the ships’ cards are those of the way back; for the way up only totals are known. The hours between 08:15 and 11:35 on 3 March are estimated.','Zeiten, Reihenfolge des Geschwaders und die Liste der türkischen Schiffe folgen Clowes. Die Verluste auf den Karten der Schiffe sind die des Rückwegs, vom Hinweg kennt man nur die Summe. Die Zeiten zwischen 08:15 und 11:35 am 3. März sind geschätzt.'],
    ['No source at hand names the Turkish ships. Their places at anchor and all courses are reconstructed, the Sea of Marmara lies outside the map. Losses of the ship Ajax, which burnt off Tenedos before the attack, are not counted.','Keine der benutzten Quellen nennt die Namen der türkischen Schiffe. Ihre Ankerplätze und alle Kurse sind rekonstruiert, das Marmarameer liegt außerhalb der Karte. Die Toten der Ajax, die vor dem Angriff bei Tenedos verbrannte, sind nicht mitgezählt.'],
    ['The coast is that of today. Castles and redoubt are drawn as simple batteries. 3D ships are typical of their rate, the colours of their sides are assumed.','Die Küste ist die von heute. Festungen und Schanze sind als einfache Batterien gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Dardanelles operation','https://en.wikipedia.org/wiki/Dardanelles_operation']]
})
