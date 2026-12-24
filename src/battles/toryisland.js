import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
ROB|0|74|HMS Robust|Capt Thornbrough|74|11|38||mt4.6||yellow2|damaged
0 980 60 225; 1 846 192 225; 1.5 758 286 224; 2 674 364 226; 3 604 402 230; 4 574 424 230; 5 562 434 225; 7 548 446 225
MGN|0|frigate|HMS Magnanime|Capt de Courcy|44|0|7||||yellow1|afloat
0 1030 40 225; 1 892 170 225; 1.7 800 274 222; 2.2 730 346 215; 2.6 664 404 220; 3 624 436 230; 3.6 590 452 240; 4 588 456 260; 5 590 442 260; 7 580 456 225
AME|0|frigate|HMS Amelia|Capt Herbert|38|0|0||||yellow1|afloat
0 960 140 225; 1 858 236 225; 2 742 372 222; 3 640 470 228; 4 590 496 235; 5 540 520 232; 6 480 580 228; 7 440 620 225
ETH|0|frigate|HMS Ethalion|Capt Countess|38|1|4||||yellow1|afloat
0 1010 180 225; 1 900 280 225; 2 776 420 222; 3 670 510 230; 4 540 560 240; 5 424 626 232; 6 338 700 228; 6.8 296 740 225; 7 290 746 225
MEL|0|frigate|HMS Melampus|Capt Moore|36|0|1||||yellow1|afloat
0 900 210 225; 1 800 310 225; 2 690 420 224; 3 590 490 232; 4 500 530 236; 5 400 600 232; 6 300 668 230; 7 210 730 228
FOU|0|80|HMS Foudroyant|Capt Byard|80|0|9||||yellow2|afloat
0 880 620 280; 1 790 580 282; 2 700 520 284; 3 610 466 270; 4 550 474 232; 5 450 560 230; 6 356 640 228; 7 250 720 228
CAN|0|74|HMS Canada|Commodore Warren|74|1|0||||yellow2|afloat
0 620 640 285; 1 610 590 340; 2 600 530 330; 3 556 500 270; 4 470 570 235; 5 380 650 232; 6 280 740 230; 7 180 800 230
ANS|0|frigate|HMS Anson|Capt Durham|44|2|13||z.02||yellow1|afloat
0 720 820 290; 2 580 800 285; 4 420 790 285; 5 330 780 285; 6 250 750 290; 7 190 770 230
HOC|1|74|Hoche|Capt Maistral · Commodore Bompart|74|||270|mt.02 zt3.2 f4.3|3.95|yellow2|prize
0 800 190 225; 1 730 260 225; 2 660 352 226; 3 592 394 230; 4 562 416 230; 5 550 426 225; 7 536 438 225
EMB|1|frigate|Embuscade|Capt La Roncière|36|15|26|||5|yellow1|prize
0 850 170 225; 1 772 220 225; 2 706 296 224; 3 650 356 226; 4 624 394 228; 5 610 412 228; 7 596 428 225
COQ|1|frigate|Coquille|Capt Deperonne|36|18|31|||5.95|yellow1|prize
0 820 230 225; 1 750 240 225; 2 676 312 224; 3 590 356 232; 4 520 424 232; 5 466 480 230; 6 436 510 228; 7 424 522 225
LOI|1|frigate|Loire|Capt Segond|40|10|24||||yellow1|later
0 750 180 225; 1 708 282 225; 2 628 366 226; 2.6 590 424 200; 3 556 440 240; 4 466 500 232; 5 370 590 228; 6 276 684 226; 7 180 744 235
IMM|1|frigate|Immortalité|Capt Legrand|40||||||yellow2|later
0 730 260 225; 1 686 304 225; 2 604 388 226; 2.6 566 444 200; 3 532 464 238; 4 436 530 232; 5 340 620 228; 6 246 700 230; 7 140 776 235
BEL|1|frigate|Bellone|Capt Jacob|36|20|45|||6.9|yellow1|prize
0 690 220 225; 1 664 326 225; 2 582 410 226; 2.6 542 464 200; 3 504 490 238; 4 420 566 232; 5 364 634 226; 6 312 692 226; 7 276 726 225
ROM|1|frigate|Romaine|Capt Bergevin|40|0|3||||yellow2|brest
0 700 300 225; 1 642 348 225; 2 556 432 226; 3 456 510 232; 4 356 590 232; 5 270 660 232; 6 180 740 230; 7 96 810 230
SEM|1|frigate|Sémillante|Capt Lacouture|36|0|0||||yellow1|brest
0 640 270 225; 1 620 370 225; 2 534 454 226; 3 420 540 232; 4 310 620 232; 5 214 690 232; 6 124 760 230; 7 40 820 230`

const fates={
  damaged:['Badly damaged, takes Hoche in tow all the same','Schwer beschädigt, nimmt trotzdem die Hoche in Schlepp'],
  afloat:['Stays afloat','Bleibt flott'],
  prize:['Taken','Erobert'],
  later:['Escapes, but is taken within ten days','Entkommt, wird aber binnen zehn Tagen erobert'],
  brest:['Reaches France','Erreicht Frankreich']
}

export default seaBattle({
  id:'toryisland',title:['Battle of Tory Island','Seeschlacht vor Tory Island'],colours:['#a81f2d','#2459a8'],
  commands:['Warren','Bompart'],
  plan:{height:860,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['05:30',['Surrounded at dawn','Bei Tagesanbruch umstellt'],['Bompart is to land 3,000 soldiers and guns in Ireland, where the rebellion has already been crushed. A storm at night has taken the topmasts of his flagship Hoche. At first light the British are behind him, beside him and ahead of him. Only the south-west is open.','Bompart soll 3.000 Soldaten und Geschütze nach Irland bringen, wo der Aufstand schon niedergeschlagen ist. Der Sturm der Nacht hat seinem Flaggschiff Hoche Stengen gekostet. Beim ersten Licht stehen die Briten hinter, neben und vor ihm. Nur der Südwesten ist offen.']],
    ['07:00',['Eight ships in one line','Acht Schiffe in einer Linie'],['The French form a straggling line, seven frigates around one ship of the line. Warren orders Robust to lead and the others to follow as they come up. The last two French frigates open fire over their sterns.','Die Franzosen bilden eine lockere Linie, sieben Fregatten um ein Linienschiff. Warren lässt die Robust führen, die anderen folgen, wie sie herankommen. Die beiden letzten französischen Fregatten eröffnen über das Heck das Feuer.']],
    ['08:50',['Robust and Hoche','Robust und Hoche'],['Robust passes the two frigates, draws level with Hoche and takes in sail to stay beside her. The two ships of the line fight broadside to broadside.','Die Robust läuft an den beiden Fregatten vorbei, erreicht die Hoche und nimmt Segel weg, um neben ihr zu bleiben. Die beiden Linienschiffe kämpfen Breitseite gegen Breitseite.']],
    ['09:30',['Three frigates turn back','Drei Fregatten drehen um'],['Magnanime swings round Robust. Loire, Immortalité and Bellone leave the line and fire into her bows, until Foudroyant and the British frigates come up.','Die Magnanime schwenkt um die Robust herum. Loire, Immortalité und Bellone verlassen die Linie und feuern ihr in den Bug, bis die Foudroyant und die britischen Fregatten heran sind.']],
    ['10:50',['Hoche surrenders','Die Hoche ergibt sich'],['One British ship after another has fired into Hoche. With 270 killed and wounded she gives up. On board is Wolfe Tone, a leader of the Irish rebellion, in French uniform.','Ein britisches Schiff nach dem anderen hat auf die Hoche gefeuert. Mit 270 Toten und Verwundeten gibt sie auf. An Bord ist in französischer Uniform Wolfe Tone, ein Anführer des irischen Aufstands.']],
    ['11:30',['Embuscade strikes','Die Embuscade streicht die Flagge'],['Embuscade surrenders to Magnanime. The other French frigates run to the south-west, the British after them.','Die Embuscade ergibt sich der Magnanime. Die übrigen französischen Fregatten fliehen nach Südwesten, die Briten hinterher.']],
    ['12:30',['Anson in the way','Die Anson im Weg'],['Coquille is overtaken and gives up. Further on, Anson struggles up from the south-east. She lost her mizen mast in the storm and now has the fleeing frigates pass her one by one, firing.','Die Coquille wird eingeholt und gibt auf. Weiter vorn kämpft sich von Südosten die Anson heran. Sie hat im Sturm den Besanmast verloren, und nun ziehen die fliehenden Fregatten eine nach der anderen feuernd an ihr vorbei.']],
    ['13:30',['Bellone fights to the last','Die Bellone kämpft bis zuletzt'],['Bellone resists Foudroyant, Melampus and finally Ethalion for almost two hours, then she strikes. Three more frigates are caught in the following days. Wolfe Tone is recognised, condemned to death and dies in prison in Dublin.','Die Bellone wehrt sich fast zwei Stunden gegen Foudroyant, Melampus und zuletzt Ethalion, dann ergibt sie sich. Drei weitere Fregatten werden in den Tagen danach gefasst. Wolfe Tone wird erkannt, zum Tod verurteilt und stirbt in Dublin im Gefängnis.']]
  ],
  ships,fates,grapples:[],
  guns:`1.1 1.9 EMB ROB;1.1 1.9 COQ ROB;1.2 1.8 ROB EMB;1.6 3.2 MGN EMB;1.7 3 EMB MGN;1.8 2.4 MGN COQ;1.9 3.95 ROB HOC;1.9 3.95 HOC ROB;2.5 3.1 LOI MGN;2.5 3.1 IMM MGN;2.55 3.1 BEL MGN;2.6 3.2 MGN LOI;2.8 3.9 AME HOC;3 3.9 FOU HOC;2.9 3.8 MEL HOC;3.1 3.8 CAN HOC;3.9 4.95 MGN EMB;3.8 4.7 FOU EMB;4 4.9 EMB FOU;4.3 5.9 AME COQ;4.4 5.8 COQ AME;4.8 5.9 FOU BEL;4.8 5.9 BEL FOU;5.5 6.3 MEL BEL;5.8 6.85 ETH BEL;5.8 6.85 BEL ETH;5.6 6.4 LOI ANS;5.6 6.5 IMM ANS;5.6 6.5 ANS LOI;5.3 5.9 ROM ANS;5.9 6.6 ANS IMM`,
  fights:[[1.9,4,612,390,['Robust against Hoche','Robust gegen Hoche'],'ROB HOC'],[2.4,3.2,590,440,['Three frigates against Magnanime','Drei Fregatten gegen die Magnanime'],'MGN LOI IMM BEL'],[5.3,6.6,250,730,['Anson under fire','Die Anson unter Feuer'],'ANS LOI IMM ROM'],[4.8,6.9,320,690,['The chase of Bellone','Die Jagd auf die Bellone'],'BEL FOU MEL ETH']],
  sea:{
    printed:0,keep:[[0,0,1200,860]],
    metres:10,wind:338,swell:335,moon:false,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],approach:[-1,1.8],flight:[3.8,9],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-5,91,.7,1.9,.8],[1,5,109,.65,1.8,.6],[2,17,133,.6,1.7,.5],[3,21,143,.6,1.6,.5],[4,26,164,.55,1.5,.4],[5,27,175,.55,1.5,.4],[6,26,192,.55,1.4,.4],[7,23,208,.5,1.4,.4]],
    shots:[[0,'HOC',620,45,10],[1,'ROB',420,240,9],[2,'HOC',380,20,9],[3,'MGN',460,30,9],[4,'HOC',360,330,9],[5,'EMB',400,20,9],[6,'ANS',460,20,9],[7,'BEL',380,330,9]],
    views:[[['Whole battle','Ganze Schlacht'],[600,430],5200,30,28],['HOC'],['ROB'],['MGN'],['CAN'],['ANS'],['BEL']]
  },
  totals:[[['British','Briten'],['3 ships of the line and 5 frigates','3 Linienschiffe und 5 Fregatten'],['15 killed and 72 wounded, no ship lost','15 Tote und 72 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['1 ship of the line, 8 frigates and a schooner','1 Linienschiff, 8 Fregatten und ein Schoner'],['Hoche and 3 frigates taken on this day, 3 more frigates by 20 October. About 460 killed and wounded','Hoche und 3 Fregatten an diesem Tag erobert, bis zum 20. Oktober 3 weitere. Etwa 460 Tote und Verwundete']]],
  notes:[
    ['The positions at dawn, the order of the French line and the course of the fight follow Clowes, who quotes James. The distances at the beginning are shortened, and the courses are reconstructed.','Die Stellungen bei Tagesanbruch, die Reihenfolge der französischen Linie und der Ablauf folgen Clowes, der James zitiert. Die Entfernungen am Anfang sind verkürzt, die Kurse rekonstruiert.'],
    ['Résolue, leaking badly, and the schooner Biche had left before the fight and are not shown. The battle was fought well south-west of Tory Island, out of sight of land on this map. Losses per ship differ a little between the sources.','Die leckgeschlagene Résolue und der Schoner Biche waren vor dem Gefecht abgedreht und fehlen. Gekämpft wurde ein gutes Stück südwestlich von Tory Island, die Küste liegt außerhalb der Karte. Die Verluste je Schiff weichen in den Quellen etwas ab.'],
    ['3D ships are typical of their rate, the colours of the ships’ sides and the falling masts of Hoche are assumed.','Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände und die fallenden Masten der Hoche sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Losses per ship','https://en.wikipedia.org/wiki/Battle_of_Tory_Island_order_of_battle']]
})
