import {seaBattle} from './build.js'
import ground from './buceo-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
HER|0|frigate|Hércules|Commodore Brown|36|2|1||||yellow1|flag
0 510 572 110; .5 600 604 110; 1 688 636 110; 1.4 744 652 80; 1.6 752 640 300; 2 690 612 290; 2.5 672 604 290; 3 700 620 60; 3.6 740 556 100; 4 760 560 200; 4.6 720 610 225; 5 670 640 235; 5.2 640 652 240; 5.5 596 636 280; 6 552 602 305; 6.4 500 550 312; 6.8 446 494 316; 7 424 470 320
BEL|0|corvette|Belfast|Capt Russell|18||||||yellow1|took
0 536 558 110; .5 626 590 110; 1 714 622 110; 1.4 770 638 80; 1.6 778 626 300; 2 716 598 290; 2.5 698 590 290; 3 726 606 60; 3.6 780 544 100; 4 800 548 200; 4.6 760 600 225; 5 716 640 235; 5.3 700 660 230; 6 690 664 230; 7 690 660 330
ZEP|0|corvette|Zephyr|Capt King|18||||||black|took
0 562 548 110; .5 652 580 110; 1 740 612 110; 1.4 796 628 80; 1.6 804 616 300; 2 742 588 290; 2.5 724 580 290; 3 752 596 60; 3.6 810 566 100; 4 830 570 200; 4.6 790 640 220; 5 752 690 220; 5.4 736 712 220; 6 730 716 220; 7 730 712 330
NAN|0|brig|Nancy|Capt Leech|10||||||black|slow
0 586 534 110; .5 676 566 110; 1 764 598 110; 1.4 820 614 80; 1.6 828 602 300; 2 766 574 290; 2.5 748 566 290; 3 776 582 60; 3.6 850 556 100; 4 870 560 200; 5 850 600 230; 6 780 580 280; 7 680 560 290
AGR|0|brig|Agreeable|Capt Lamarca|16||||||yellow1|slow
0 610 524 110; .5 700 556 110; 1 788 588 110; 1.4 844 604 80; 1.6 852 592 300; 2 790 564 290; 2.5 772 556 290; 3 800 572 60; 3.6 880 576 100; 4 900 580 200; 5 880 620 230; 6 820 600 280; 7 730 580 290
TRI|0|brig|Santísima Trinidad|Capt Wack|12||||||black|with
0 486 590 110; .5 576 622 110; 1 664 654 110; 1.4 720 670 80; 1.6 728 658 300; 2 666 630 290; 2.5 648 622 290; 3 676 638 60; 3.6 770 596 100; 4 790 600 200; 5 700 700 240; 6 600 660 295; 7 480 580 300
JUL|0|schooner|Juliet|Capt MacDougall|7||||||black|with
0 630 512 110; .5 720 544 110; 1 808 576 110; 1.4 864 592 80; 1.6 872 580 300; 2 810 552 290; 2.5 792 544 290; 3 820 560 60; 3.6 920 556 100; 4 940 560 200; 5 850 640 230; 6 720 590 290; 7 600 520 295
ITA|0|schooner|Itatí|Capt Ferreri|10||||||black|broken
0 980 700 280; 2.6 970 698 280; 3 926 680 290; 3.5 842 634 300; 4 758 594 260; 4.4 700 612 230; 5 740 656 230; 6 640 690 290; 7 520 610 300
HIE|1|brig|Hiena|Capt de la Sierra|18||||||yellow1|lone
0 390 450 150; .5 452 516 125; 1 536 560 112; 1.4 600 584 112; 1.8 626 572 330; 2.2 610 560 200; 2.6 630 594 140; 3 662 650 140; 3.5 734 720 130; 4 800 768 115; 4.5 850 782 110; 7 860 782 110
MER|1|frigate|Mercurio|Capt Hurtado de Corcuera|32||||||yellow1|port
0 420 470 150; .5 482 536 125; 1 566 580 112; 1.4 630 604 112; 1.8 656 592 330; 2.2 628 574 285; 2.6 600 566 270; 3 580 600 180; 3.6 640 664 110; 4 690 660 230; 4.5 640 690 240; 5 580 690 280; 5.5 550 640 300; 6 496 566 312; 6.4 446 506 318; 6.8 390 442 320; 7 370 410 335
NEP|1|frigate|Neptuno|Capt de Posadas|24|||||5.35|yellow1|taken
0 364 436 150; .5 426 502 125; 1 510 546 112; 1.4 574 570 112; 1.8 600 558 330; 2.2 572 540 285; 2.6 544 532 270; 3 566 588 160; 3.6 654 668 120; 4 716 676 230; 4.5 696 694 230; 5 662 664 235; 5.3 676 672 240; 7 676 672 240
MDC|1|corvette|Mercedes|Capt de Clemente|16||||||yellow1|lone
0 340 426 150; .5 402 492 125; 1 486 536 112; 1.4 550 560 112; 1.8 576 548 330; 2.2 548 530 285; 2.6 520 522 270; 3 520 566 200; 3.5 570 640 120; 4 640 690 235; 4.5 590 720 220; 5 540 750 200; 5.6 560 776 120; 6.5 680 782 100; 7 700 782 100
PAL|1|corvette|Paloma|Capt Osorio|18|||||5.45|yellow1|taken
0 316 412 150; .5 378 478 125; 1 462 522 112; 1.4 526 546 112; 1.8 552 534 330; 2.2 524 516 285; 2.6 496 508 270; 3 524 542 140; 3.5 590 614 125; 4 664 686 200; 4.5 722 722 225; 5 722 732 230; 5.4 716 740 230; 7 716 740 230
SJO|1|brig|San José|Capt Chávarri|16|||||5.3|yellow1|taken
0 294 400 150; .5 356 466 125; 1 440 510 112; 1.4 504 534 112; 1.8 530 522 330; 2.2 502 504 285; 2.6 474 496 270; 3 512 530 140; 3.5 580 600 130; 4 640 668 200; 4.5 676 716 230; 5 654 634 300; 5.3 640 610 310; 7 640 610 310
CIS|1|brig|Cisne|Capt Sostoa|10||||||black|blown
0 398 416 150; .5 460 482 125; 1 544 526 112; 1.4 608 550 112; 1.8 634 538 330; 2.2 606 520 285; 2.6 578 512 270; 3 540 540 200; 3.6 540 600 140; 4 570 640 240; 4.5 490 596 308; 5 420 528 313; 5.5 342 452 313; 6 266 384 312; 6.35 228 356 310; 7 226 356 310
BAL|1|schooner|Corsario|Capt Castro|8||||||black|beached
0 374 398 150; .5 436 464 125; 1 520 508 112; 1.4 584 532 112; 1.8 610 520 330; 2.2 582 502 285; 2.6 554 494 270; 3 520 520 200; 3.6 520 580 140; 4 548 612 240; 4.5 470 570 308; 5 396 502 311; 5.5 318 436 312; 6 238 386 300; 6.35 198 370 300; 7 196 370 300
MAR|1|schooner|María|Capt Alayol|4|||||6.3|black|taken
0 352 386 150; .5 414 452 125; 1 498 496 112; 1.4 562 520 112; 1.8 588 508 330; 2.2 560 490 285; 2.6 532 482 270; 3 500 520 190; 3.6 510 620 130; 4 556 656 235; 4.5 540 720 240; 5 520 700 290; 6 480 600 310; 6.3 466 580 315; 7 466 580 315
SCA|1|gunboat|San Carlos|Capt Uriarte|8||||||black|port
0 350 406 150; .5 412 472 125; 1 496 516 112; 1.4 560 540 112; 1.8 586 528 330; 2.2 558 510 285; 2.6 530 502 270; 3 490 536 180; 3.5 550 596 110; 4 594 626 230; 4.5 560 636 270; 5 530 616 300; 5.5 486 552 312; 6 436 484 318; 6.5 390 412 325; 7 356 352 340
FAM|1|gunboat|Fama|Capt Bousquet|1||||||black|port
0 334 394 150; .5 396 460 125; 1 480 504 112; 1.4 544 528 112; 1.8 570 516 330; 2.2 542 498 285; 2.6 514 490 270; 3 474 524 180; 3.5 534 584 110; 4 578 614 230; 4.5 544 624 270; 5 514 604 300; 5.5 470 540 312; 6 420 472 318; 6.5 374 400 325; 7 340 340 340`

const fates={
  flag:['Flagship. No more losses after the first day','Flaggschiff. Nach dem ersten Tag keine Verluste mehr'],
  took:['Takes one of the royalist ships in the night','Erobert in der Nacht eines der royalistischen Schiffe'],
  slow:['Too slow, comes too late for the night battle','Zu langsam, kommt zu spät zum Nachtgefecht'],
  with:['Takes part in the chase','Nimmt an der Verfolgung teil'],
  broken:['Joins on 16 May. Brown is wounded on board','Stößt am 16. Mai dazu. An Bord wird Brown verwundet'],
  lone:['Loses the squadron and stays at sea','Verliert das Geschwader und bleibt auf See'],
  port:['Reaches the harbour','Erreicht den Hafen'],
  taken:['Taken','Erobert'],
  blown:['Run ashore below the Cerro and blown up','Unter dem Cerro auf Strand gesetzt und gesprengt'],
  beached:['Run ashore below the Cerro and burnt','Unter dem Cerro auf Strand gesetzt und verbrannt']
}

export default seaBattle({
  id:'buceo',title:['Naval battle of Buceo','Seeschlacht von Buceo'],colours:['#2f7fb8','#b8862b'],
  commands:['Brown','de la Sierra'],
  plan:{height:800,drawn:true,coast:true},
  armies:[['United Provinces','Vereinigte Provinzen'],['Royalists','Royalisten']],
  phases:[
    [['14 May 08:00','14. Mai 08:00'],['The town on the rooftops','Die Stadt auf den Dächern'],['Montevideo is the last Spanish fortress on the Río de la Plata. An army besieges it by land, the Irishman William Brown closes it by sea with bought merchant ships. Now the Spanish ships come out with a light north wind, and the whole town watches from roofs and church towers.','Montevideo ist die letzte spanische Festung am Río de la Plata. Ein Heer belagert es zu Land, der Ire William Brown sperrt mit gekauften Handelsschiffen die See. Nun laufen die spanischen Schiffe bei leichtem Nordwind aus, und die ganze Stadt schaut von Dächern und Kirchtürmen zu.']],
    [['14 May 09:00','14. Mai 09:00'],['Brown pretends to flee','Brown täuscht eine Flucht vor'],['Brown sails off to the south-east as if he wanted to avoid the fight. He wants the enemy far away from the guns of the fortress, and he wants to cut off the way back.','Brown segelt nach Südosten davon, als wollte er dem Kampf ausweichen. Er will den Gegner weit weg von den Kanonen der Festung haben und ihm den Rückweg abschneiden.']],
    [['14 May 11:00','14. Mai 11:00'],['He turns round','Er dreht um'],['After two hours his ships turn. Hércules and Mercurio fire at each other for half an hour, and two men die in Hércules. Then the wind falls asleep. The Spaniards let big rowing boats tow them to the east.','Nach zwei Stunden wenden seine Schiffe. Hércules und Mercurio beschießen sich eine halbe Stunde, auf der Hércules sterben zwei Mann. Dann schläft der Wind ein. Die Spanier lassen sich von großen Ruderbooten nach Osten schleppen.']],
    [['15 May','15. Mai'],['The admiral is missing','Der Befehlshaber fehlt'],['In the night Hiena, with the Spanish commander on board, came within musket shot of Hércules, took two broadsides and vanished to the south. Posadas now leads from Neptuno. It is calm all day. When a north-east wind comes up in the dark, he slips away unseen.','In der Nacht geriet die Hiena mit dem spanischen Befehlshaber an Bord auf Musketenschussweite an die Hércules, bekam zwei Breitseiten und verschwand nach Süden. Nun führt Posadas von der Neptuno aus. Den ganzen Tag ist es windstill. Als im Dunkeln Nordostwind aufkommt, macht er sich ungesehen davon.']],
    [['16 May, afternoon','16. Mai, Nachmittag'],['A broken leg','Ein gebrochenes Bein'],['At dawn Brown sees the enemy again and gives chase, often towed by his boats. He goes ahead in the fast Itatí and is hit; his leg is broken. He is taken back to Hércules and refuses to leave the deck.','Im Morgengrauen sieht Brown den Gegner wieder und jagt ihm nach, oft im Schlepp seiner Boote. Er fährt auf der schnellen Itatí voraus und wird getroffen, sein Bein ist gebrochen. Man bringt ihn auf die Hércules zurück, er weigert sich, das Deck zu verlassen.']],
    [['16 May 22:00','16. Mai 22:00'],['Between two enemies','Zwischen zwei Gegnern'],['A wind from the south-east has come up. In the dark Hércules sails in between Neptuno and San José and fires both broadsides. San José runs aground and strikes. Neptuno gives up to Belfast, Paloma to Zephyr.','Wind aus Südosten ist aufgekommen. Im Dunkeln läuft die Hércules zwischen Neptuno und San José hinein und feuert beide Breitseiten. Die San José läuft auf Grund und ergibt sich. Die Neptuno gibt vor der Belfast auf, die Paloma vor der Zephyr.']],
    [['17 May, dawn','17. Mai, Morgengrauen'],['Ashore under the Cerro','Gestrandet unter dem Cerro'],['The rest flee towards the harbour, and Hércules is between them and the town. María is taken. Cisne and Castro’s sloop run ashore below the Cerro. Their crews light a fuse and climb to the castle on the hill, and Cisne blows up as the besiegers come on board.','Der Rest flieht zum Hafen, doch die Hércules ist zwischen ihnen und der Stadt. Die María wird erobert. Die Cisne und Castros Slup laufen unter dem Cerro auf Strand. Ihre Mannschaften legen Lunten und steigen zur Burg auf dem Hügel, die Cisne explodiert, als die Belagerer an Bord kommen.']],
    [['17 May, morning','17. Mai, Vormittag'],['Up to the guns of the town','Bis vor die Kanonen der Stadt'],['Hércules chases Mercurio until the batteries can reach her. Only Mercurio and two small vessels get in. Brown writes that a mile more would have given him these as well. Five weeks later Montevideo surrenders.','Die Hércules verfolgt die Mercurio bis in Reichweite der Batterien. Nur die Mercurio und zwei kleine Schiffe kommen hinein. Eine Meile mehr, schreibt Brown, und er hätte auch sie gehabt. Fünf Wochen später kapituliert Montevideo.']]
  ],
  ships,fates,grapples:[],fire:{CIS:[6.4,6.8],BAL:[6.45,7]},blast:{CIS:6.8},
  guns:`1.95 2.6 HER MER;1.95 2.6 MER HER;2 2.5 BEL NEP;2 2.4 NEP BEL;2.86 3.02 HER HIE;4.1 4.4 ITA CIS;4.9 5.25 HER NEP;4.9 5.25 HER SJO;4.95 5.25 NEP HER;4.95 5.25 SJO HER;5 5.3 BEL NEP;5 5.4 ZEP PAL;5.05 5.35 PAL ZEP;6.3 6.9 HER MER;6.4 6.8 MER HER`,
  fights:[[1.9,2.7,650,590,['First fight','Erstes Gefecht'],'HER MER BEL NEP'],[4.85,5.5,680,670,['The night battle','Das Nachtgefecht'],'HER NEP SJO PAL BEL ZEP'],[6.3,7,390,430,['Under the batteries','Unter den Batterien'],'HER MER']],
  sea:{
    printed:0,keep:[[0,0,1200,800]],
    metres:17,wind:45,winds:[[0,0],[1.5,0],[2.5,-45],[3.3,-45],[3.6,45],[4.1,45],[4.6,112],[7,112]],swell:130,ensigns:['argentina','spanish'],nations:[0,1],lanterns:true,moon:false,ground,
    towns:[{at:[[462,364],[500,350],[560,360],[570,390],[520,392],[470,380]],step:26,spires:[[520,372,34]]}],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,14,51,.3,.4,.4],[1,30,32,.3,.4,.3],[2,35,3,.3,.3,.35],[2.4,33,350,.35,.25,.35],[2.6,2,295,.4,.25,.4],[2.75,-10,280,.45,.3,.4],[2.9,2,68,.5,.35,.4],[3,30,30,.55,.4,.4],[3.4,20,315,.5,.4,.4],[3.55,-8,285,.45,.4,.4],[3.7,3,66,.4,.4,.4],[4,28,326,.35,.4,.35],[4.4,1,294,.35,.4,.4],[4.7,-9.5,280,.35,.4,.5],[5,-9.5,230,.35,.4,.5],[5.5,-9.5,100,.35,.4,.5],[5.8,-5,72,.35,.4,.45],[6,2,65,.35,.4,.4],[7,22,45,.35,.4,.35]],
    shots:[[0,'MER',620,330,13],[1,'HER',560,310,12],[2,'HER',380,200,10],[3,'HER',620,320,14],[4,'HER',420,300,11],[5,'HER',260,140,12],[6,'CIS',380,340,12],[7,'HER',420,320,11]],
    views:[[['Off Montevideo','Vor Montevideo'],[560,560],9000,180,30],['HER'],['MER'],['NEP'],['CIS']]
  },
  totals:[
    [['United Provinces','Vereinigte Provinzen'],['8 ships','8 Schiffe'],['2 killed, 1 wounded, and Brown’s broken leg','2 Tote, 1 Verwundeter und Browns gebrochenes Bein']],
    [['Royalists','Royalisten'],['11 ships shown, 155 guns and 1,180 men in all','11 Schiffe gezeigt, insgesamt 155 Kanonen und 1180 Mann'],['4 ships taken, 2 destroyed, about 500 prisoners','4 Schiffe erobert, 2 zerstört, etwa 500 Gefangene']]
  ],
  notes:[
    ['The course follows Brown’s own report of 19 May 1814 and the account of Carranza, who printed it. Both give no chart of the later days; courses, distances and the pairs on the first day are reconstructed. The times on 14 May are estimated.','Der Ablauf folgt Browns eigenem Bericht vom 19. Mai 1814 und der Darstellung Carranzas, der ihn abdruckte. Einen Plan der späteren Tage gibt es dort nicht; Kurse, Abstände und Paarungen am ersten Tag sind rekonstruiert. Die Zeiten am 14. Mai sind geschätzt.'],
    ['A few guns of Brown’s ships come from later accounts, and several ship types are approximate. The light blue and white flag is assumed. Twenty towing boats and two small Spanish craft are not shown. The coast is that of today.','Einige Geschützzahlen von Browns Schiffen stammen aus späteren Darstellungen, mehrere Schiffstypen sind angenähert. Die hellblau-weiße Flagge ist angenommen. Zwanzig Schleppboote und zwei kleine spanische Schiffe sind nicht gezeigt. Die Küste ist die heutige.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Carranza, Campañas navales de la República Argentina, vol. 2','https://archive.org/details/campaasnavales02carr'],['Combate naval del Buceo','https://es.wikipedia.org/wiki/Combate_naval_del_Buceo']]
})
