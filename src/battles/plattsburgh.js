import {seaBattle} from './build.js'
import ground from './plattsburgh-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
CNF|0|frigate|HMS Confiance|Capt Downie|37|41|40|||5.95|yellow1|prize
0 1090 70 190; .45 1086 230 185; .8 1050 345 215; 1 1020 392 235; 1.3 988 420 255; 1.6 940 432 270; 2.4 720 462 268; 2.8 640 474 280; 3 624 478 340; 3.25 620 480 0; 5 620 480 0; 5.3 620 478 25; 5.7 620 477 45; 8 620 477 45
LIN|0|brig|HMS Linnet|Capt Pring|16|10|14|||6.92|yellow1|prize
0 1112 40 190; .45 1112 196 185; .85 1090 320 210; 1 1064 350 235; 1.3 1020 384 255; 1.6 956 398 270; 2.4 730 418 268; 2.8 648 428 280; 3 632 432 340; 3.25 628 434 0; 5.4 628 434 0; 5.8 626 436 335; 8 626 436 335
CHU|0|schooner|HMS Chubb|Lieut McGhie|11|6|16|||3.55|black|drift
0 1080 104 190; .45 1064 262 190; .85 1022 370 225; 1 1000 384 245; 1.3 970 392 262; 1.6 930 372 270; 2.4 720 392 266; 2.8 626 402 262; 3 600 412 240; 3.3 566 452 235; 3.6 520 474 250; 4 480 486 255; 5 456 490 200; 8 456 490 200
FIN|0|schooner|HMS Finch|Lieut Hicks|11|0|2|||5.3|black|ashore
0 1100 14 190; .45 1100 164 187; .85 1080 306 200; 1.05 1056 398 230; 1.3 1022 452 250; 1.6 960 478 265; 2.4 730 530 255; 2.8 646 566 250; 3.1 606 590 235; 3.5 598 640 180; 4 590 720 180; 4.5 566 800 200; 4.8 540 850 215; 8 540 850 215
BGA|0|gunboat|British gunboat 1~Britisches Kanonenboot 1||||||||black|away
0 1122 24 190; .5 1118 190 188; .95 1080 330 210; 1.3 1040 430 240; 1.7 980 492 262; 2.5 780 560 262; 3 620 572 275; 3.6 582 548 280; 4.4 578 546 280; 5.2 620 580 110; 6 700 600 90; 7 740 590 70; 8 900 500 58
BGB|0|gunboat|British gunboat 2~Britisches Kanonenboot 2||||||||black|away
0 1122 46 190; .5 1118 212 188; .95 1080 350 210; 1.3 1040 446 240; 1.7 980 508 262; 2.5 780 574 262; 3 640 569 275; 3.6 602 546 280; 4.4 598 544 280; 5.2 640 578 110; 6 720 598 90; 7 760 588 70; 8 920 498 58
BGC|0|gunboat|British gunboat 3~Britisches Kanonenboot 3||||||||black|away
0 1122 68 190; .5 1118 234 188; .95 1080 370 210; 1.3 1040 462 240; 1.7 980 524 262; 2.5 780 588 262; 3 660 566 275; 3.6 622 544 280; 4.4 618 542 280; 5.2 660 576 110; 6 740 596 90; 7 780 586 70; 8 940 496 58
BGD|0|gunboat|British gunboat 4~Britisches Kanonenboot 4||||||||black|away
0 1122 90 190; .5 1118 256 188; .95 1080 390 210; 1.3 1040 478 240; 1.7 980 540 262; 2.5 780 602 262; 3 680 563 275; 3.6 642 542 280; 4.4 638 540 280; 5.2 680 574 110; 6 760 594 90; 7 800 584 70; 8 960 494 58
BGE|0|gunboat|British gunboat 5~Britisches Kanonenboot 5||||||||black|away
0 1140 27 190; .5 1136 190 188; .95 1098 330 210; 1.3 1054 430 240; 1.7 994 492 262; 2.5 796 560 262; 3 630 594 275; 3.6 592 570 280; 4.4 588 568 280; 5.2 630 602 110; 6 710 622 90; 7 750 612 70; 8 910 522 58
BGF|0|gunboat|British gunboat 6~Britisches Kanonenboot 6||||||||black|away
0 1140 49 190; .5 1136 212 188; .95 1098 350 210; 1.3 1054 446 240; 1.7 994 508 262; 2.5 796 574 262; 3 650 591 275; 3.6 612 568 280; 4.4 608 566 280; 5.2 650 600 110; 6 730 620 90; 7 770 610 70; 8 930 520 58
BGG|0|gunboat|British gunboat 7~Britisches Kanonenboot 7||||||||black|away
0 1140 71 190; .5 1136 234 188; .95 1098 370 210; 1.3 1054 462 240; 1.7 994 524 262; 2.5 796 588 262; 3 670 588 275; 3.6 632 566 280; 4.4 628 564 280; 5.2 670 598 110; 6 750 618 90; 7 790 608 70; 8 950 518 58
BGH|0|gunboat|British gunboat 8~Britisches Kanonenboot 8||||||||black|away
0 1140 93 190; .5 1136 256 188; .95 1098 390 210; 1.3 1054 478 240; 1.7 994 540 262; 2.5 796 602 262; 3 690 585 275; 3.6 652 564 280; 4.4 648 562 280; 5.2 690 596 110; 6 770 616 90; 7 810 606 70; 8 970 516 58
BGI|0|gunboat|British gunboat 9~Britisches Kanonenboot 9||||||||black|away
0 1158 30 190; .5 1154 190 188; .95 1116 330 210; 1.3 1068 430 240; 1.7 1008 492 262; 2.5 812 560 262; 3 640 616 275; 3.6 602 592 280; 4.4 598 590 280; 5.2 640 624 110; 6 720 644 90; 7 760 634 70; 8 920 544 58
BGJ|0|gunboat|British gunboat 10~Britisches Kanonenboot 10||||||||black|away
0 1158 52 190; .5 1154 212 188; .95 1116 350 210; 1.3 1068 446 240; 1.7 1008 508 262; 2.5 812 574 262; 3 660 613 275; 3.6 622 590 280; 4.4 618 588 280; 5.2 660 622 110; 6 740 642 90; 7 780 632 70; 8 940 542 58
BGK|0|gunboat|British gunboat 11~Britisches Kanonenboot 11||||||||black|away
0 1158 74 190; .5 1154 234 188; .95 1116 370 210; 1.3 1068 462 240; 1.7 1008 524 262; 2.5 812 588 262; 3 680 610 275; 3.6 642 588 280; 4.4 638 586 280; 5.2 680 620 110; 6 760 640 90; 7 800 630 70; 8 960 540 58
BGL|0|gunboat|British gunboat 12~Britisches Kanonenboot 12||||||||black|away
0 1158 96 190; .5 1154 256 188; .95 1116 390 210; 1.3 1068 478 240; 1.7 1008 540 262; 2.5 812 602 262; 3 700 607 275; 3.6 662 586 280; 4.4 658 584 280; 5.2 700 618 110; 6 780 638 90; 7 820 628 70; 8 980 538 58
EAG|1|brig|USS Eagle|Capt Henley|20|13|20||||yellow1|moved
0 554 436 8; 3.9 554 436 8; 4.1 552 432 40; 4.3 530 426 270; 4.55 510 456 185; 4.85 510 494 175; 5.05 514 504 190; 8 514 504 190
SAR|1|corvette|USS Saratoga|Capt Macdonough|26|28|29||||yellow1|turned
0 546 474 8; 5.1 546 474 8; 5.35 546 473 80; 5.6 546 473 150; 5.8 546 474 186; 6.1 546 474 186; 6.4 546 474 215; 8 546 474 215
TIC|1|schooner|USS Ticonderoga|Lieut Cassin|17|6|6||||black|held
0 536 530 8; 8 536 530 8
PRE|1|schooner|USS Preble|Lieut Budd|7|2|0||||black|inshore
0 528 566 8; 3.4 528 566 8; 3.6 520 576 250; 4 470 606 250; 4.6 390 640 250; 5 370 648 200; 8 370 648 200
GAA|1|gunboat|Galley Allen~Galeere Allen||2||||||black|galley
0 500 420 60; 8 500 420 60
GAB|1|gunboat|Galley Burrows~Galeere Burrows||2||||||black|galley
0 488 440 60; 8 488 440 60
GAC|1|gunboat|Galley Borer~Galeere Borer||2|3|1||||black|galley
0 500 458 60; 8 500 458 60
GAD|1|gunboat|Galley Nettle~Galeere Nettle||2||||||black|galley
0 484 478 60; 8 484 478 60
GAE|1|gunboat|Galley Viper~Galeere Viper||2||||||black|galley
0 470 452 60; 8 470 452 60
GAF|1|gunboat|Galley Centipede~Galeere Centipede||2|0|1||||black|galley
0 466 430 60; 8 466 430 60
GAG|1|gunboat|Galley Ludlow~Galeere Ludlow||1||||||black|galley
0 490 530 60; 8 490 530 60
GAH|1|gunboat|Galley Wilmer~Galeere Wilmer||1|0|1||||black|galley
0 486 552 60; 8 486 552 60
GAI|1|gunboat|Galley Aylwin~Galeere Aylwin||1||||||black|galley
0 476 572 60; 8 476 572 60
GAJ|1|gunboat|Galley Ballard~Galeere Ballard||1||||||black|galley
0 468 540 60; 8 468 540 60`

const fates={
  prize:['Taken, close to sinking','Erobert, dem Sinken nah'],
  drift:['Loses her cable and bowsprit, drifts through the line and is taken','Verliert Ankertau und Bugspriet, treibt durch die Linie und wird erobert'],
  ashore:['Drifts onto Crab Island and gives up','Treibt auf Crab Island und ergibt sich'],
  away:['Escapes. Which boats were hit is not known','Entkommt. Welche Boote getroffen wurden, ist nicht bekannt'],
  moved:['Cuts her cable and finds a new place in the line','Kappt ihr Tau und sucht sich einen neuen Platz in der Linie'],
  turned:['Turned round on her anchors, 55 holes in the hull','An ihren Ankern gedreht, 55 Löcher im Rumpf'],
  held:['Beats off the gunboats','Schlägt die Kanonenboote ab'],
  inshore:['Driven out of the line','Aus der Linie vertrieben'],
  galley:['Fires from the second line','Feuert aus der zweiten Reihe']
}

export default seaBattle({
  id:'plattsburgh',title:['Battle of Plattsburgh','Schlacht von Plattsburgh'],colours:['#a81f2d','#2459a8'],
  commands:['Downie','Macdonough'],
  plan:{height:950,drawn:true,coast:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    ['07:30',['Topmasts over the headland','Masten über der Landspitze'],['Eleven thousand British soldiers under Prevost stand before Plattsburgh. Without ships on the lake he does not dare go on. Downie has to fight for him in a frigate on which the carpenters are still at work. The Americans see his masts pass behind Cumberland Head.','Elftausend britische Soldaten unter Prevost stehen vor Plattsburgh. Ohne Schiffe auf dem See wagt er sich nicht weiter. Downie muss für ihn kämpfen, mit einer Fregatte, auf der noch die Zimmerleute arbeiten. Die Amerikaner sehen seine Masten hinter Cumberland Head vorbeiziehen.']],
    ['08:30',['Round the headland','Um die Landspitze'],['Macdonough waits at anchor in the bay. Who wants to fight him must come in slowly, bows on and against a light wind. From Saratoga’s stern and sides he has laid extra anchors and ropes under water. They will decide the battle.','Macdonough wartet vor Anker in der Bucht. Wer ihn angreifen will, muss langsam, mit dem Bug voran und bei schwachem Wind hereinkommen. Von Heck und Seiten der Saratoga hat er zusätzliche Anker und Trossen unter Wasser ausgelegt. Sie werden die Schlacht entscheiden.']],
    ['09:00',['The cock crows','Der Hahn kräht'],['The first British shot smashes a hen coop in Saratoga. The gamecock flies onto a gun, flaps his wings and crows, and the men cheer. Macdonough fires the first American gun himself, along the whole deck of Confiance.','Der erste britische Schuss zerschlägt auf der Saratoga einen Hühnerstall. Der Kampfhahn flattert auf eine Kanone, schlägt mit den Flügeln und kräht, die Männer jubeln. Macdonough feuert den ersten amerikanischen Schuss selbst ab, er fährt der Länge nach durch die Confiance.']],
    ['09:20',['One broadside','Eine Breitseite'],['Confiance anchors three hundred metres off without firing. Then all her guns go off at once, and almost half the crew of Saratoga lies on the deck. A quarter of an hour later Downie is dead, struck by one of his own guns that a ball has thrown over. Chubb drifts through the American line and is taken.','Die Confiance ankert in dreihundert Metern Entfernung, ohne zu feuern. Dann gehen alle Kanonen auf einmal los, und fast die halbe Besatzung der Saratoga liegt am Boden. Eine Viertelstunde später ist Downie tot, erschlagen von einer eigenen Kanone, die eine Kugel umgeworfen hat. Die Chubb treibt durch die amerikanische Linie und wird erobert.']],
    ['10:00',['The gunboats come on','Die Kanonenboote greifen an'],['Finch loses her rigging and drifts onto Crab Island, where the sick of the hospital fire a gun at her. Preble is driven off. Rowing gunboats come within a few metres of Ticonderoga, but Cassin walks on his rail and beats them back.','Die Finch verliert ihre Takelage und treibt auf Crab Island, wo die Kranken des Lazaretts mit einer Kanone auf sie feuern. Die Preble wird vertrieben. Geruderte Kanonenboote kommen bis auf wenige Meter an die Ticonderoga heran, doch Cassin geht auf der Reling auf und ab und schlägt sie zurück.']],
    ['10:40',['Not one gun left','Keine Kanone mehr'],['Eagle has cut her cable and moved to the south. Now Linnet fires along the decks of Saratoga. The last gun on her fighting side breaks loose. Macdonough orders the men to the ropes and begins to turn his ship on the spot.','Die Eagle hat ihr Tau gekappt und sich nach Süden verlegt. Nun feuert die Linnet der Länge nach durch die Saratoga. Die letzte Kanone der kämpfenden Seite reißt sich los. Macdonough schickt die Männer an die Trossen und beginnt, sein Schiff auf der Stelle zu drehen.']],
    ['11:00',['A fresh broadside','Eine frische Breitseite'],['Saratoga shows her untouched port side. Confiance tries to turn as well, but hangs with her bow to the wind. With 105 holes in her hull and more than half her crew down, she strikes.','Die Saratoga zeigt ihre unberührte Backbordseite. Auch die Confiance will drehen, bleibt aber mit dem Bug im Wind hängen. Mit 105 Löchern im Rumpf und mehr als der halben Besatzung am Boden ergibt sie sich.']],
    ['11:20',['Linnet gives up','Die Linnet gibt auf'],['Saratoga turns a little further, and after a quarter of an hour Linnet strikes too. Not one mast on either side can carry a sail any more. Macdonough gives the British officers their swords back.','Die Saratoga dreht noch etwas weiter, nach einer Viertelstunde ergibt sich auch die Linnet. Auf beiden Seiten kann kein Mast mehr ein Segel tragen. Macdonough gibt den britischen Offizieren ihre Degen zurück.']],
    [['Noon','Mittag'],['The army turns back','Das Heer kehrt um'],['The gunboats escape round the headland. Prevost stops his attack and marches back to Canada the same night. Three months later the peace leaves the border where it was.','Die Kanonenboote entkommen um die Landspitze. Prevost bricht den Angriff ab und marschiert noch in der Nacht nach Kanada zurück. Drei Monate später lässt der Frieden die Grenze, wo sie war.']]
  ],
  ships,fates,grapples:[],
  guns:`1.95 2.9 LIN SAR;2 2.9 SAR CNF;2.1 3 EAG CHU;2.3 3 TIC FIN;2.4 3 PRE FIN;3.05 5.9 CNF SAR;3.05 5.1 SAR CNF;3.05 4 LIN EAG;3.05 3.9 EAG LIN;3 3.4 CHU EAG;3.1 4.2 FIN TIC;3.1 4 TIC FIN;3.2 4 GAA LIN;3.2 3.9 GAB LIN;3.2 4.1 GAF CHU;4.3 6.85 LIN SAR;5.1 5.9 EAG CNF;5.7 5.95 SAR CNF;6.2 6.9 SAR LIN;3.5 5 BGA TIC;3.5 5 BGE TIC;3.6 5 BGI TIC;3.5 5.2 TIC BGE;3.1 3.4 BGB PRE;3.3 5 GAG BGA;3.4 5 GAH BGI`,
  fights:[[2.9,6,584,474,['Saratoga against Confiance','Saratoga gegen Confiance'],'SAR CNF LIN EAG'],[3.4,5.1,560,552,['The gunboats attack','Angriff der Kanonenboote'],'TIC BGA BGE BGI GAG']],
  sea:{
    printed:0,keep:[[0,0,1200,950]],
    metres:6,wind:45,swell:45,anchored:true,ensigns:['white','usa'],nations:[0,1],ground,
    towns:[{at:[[70,240],[120,250],[130,330],[80,330]],step:26,spires:[[100,290,24]]}],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,20,103,.35,.18,.45],[1,30,116,.35,.18,.35],[2,34,123,.35,.18,.35],[3,38,129,.35,.18,.45],[4,43,139,.35,.18,.55],[5,47,151,.35,.18,.55],[6,48,159,.35,.18,.5],[7,50,166,.35,.18,.45],[8,51,180,.35,.18,.3]],
    shots:[[0,'CNF',450,60,12],[1,'CNF',400,80,10],[2,'CNF',320,250,10],[3,'SAR',250,30,11],[4,'TIC',210,40,11],[5,'SAR',250,60,12],[6,'SAR',230,60,11],[7,'LIN',250,220,11],[8,'SAR',420,30,12]],
    views:[[['Whole bay','Ganze Bucht'],[620,480],4400,200,30],[['The two lines','Beide Linien'],[584,480],1500,240,22],['SAR'],['CNF'],['TIC'],['LIN']]
  },
  totals:[
    [['British','Briten'],['1 frigate, a brig, 2 sloops and 12 gunboats','1 Fregatte, eine Brigg, 2 Slups und 12 Kanonenboote'],['At least 57 killed and 72 wounded, probably over 300 in all, the 4 larger ships taken','Mindestens 57 Tote und 72 Verwundete, wahrscheinlich insgesamt über 300, die 4 größeren Schiffe erobert']],
    [['Americans','Amerikaner'],['1 corvette, a brig, 2 schooners and sloops, 10 galleys','1 Korvette, eine Brigg, 2 Schoner und Slups, 10 Galeeren'],['52 killed and 58 wounded, about 90 more lightly hurt','52 Tote und 58 Verwundete, dazu etwa 90 Leichtverletzte']]
  ],
  notes:[
    ['Order of the lines, course of the battle and losses follow Roosevelt, the British figures Captain Pring’s first report. Distances in the bay and the places of the gunboats are reconstructed, the times after nine o’clock are rough.','Reihenfolge, Ablauf und Verluste folgen Roosevelt, die britischen Zahlen dem ersten Bericht von Kapitän Pring. Abstände in der Bucht und Plätze der Kanonenboote sind rekonstruiert, die Zeiten nach neun Uhr sind grob.'],
    ['Oared gunboats are shown under sail as small schooners. The one-masted sloops Chubb, Finch and Preble are shown as schooners as well. The shore is that of today.','Geruderte Kanonenboote sind als kleine Schoner unter Segeln gezeigt, ebenso die einmastigen Slups Chubb, Finch und Preble. Das Ufer ist das heutige.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 2','https://archive.org/details/navalwarof1812or02roosrich'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
