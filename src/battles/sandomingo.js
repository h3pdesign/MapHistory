import {seaBattle} from './build.js'
import ground from './sandomingo-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
SUP|0|74|HMS Superb|Capt Keats · Vice-Admiral Duckworth|74|6|56||||chequer|afloat
0 1040 520 285; 1 940 465 285; 2 814 426 266; 2.4 762 427 265; 3 696 427 266; 4 602 420 272; 5 518 392 288; 5.6 478 368 285; 6 438 372 240; 6.4 440 400 170; 7 480 440 120
NOR|0|74|HMS Northumberland|Capt Morrison · Rear-Admiral Cochrane|74|21|79||m6.85||yellow2|afloat
0 1068 535 285; 1 968 478 285; 2 846 424 266; 3 724 416 267; 4 605 406 272; 5 524 378 290; 5.6 508 372 270; 6 500 402 190; 7 520 440 150
SPE|0|74|HMS Spencer|Capt Stopford|74|18|50||||chequer|afloat
0 1096 550 285; 1 996 491 285; 2 874 431 266; 2.4 820 434 262; 2.75 768 452 245; 3.05 744 478 200; 3.5 757 503 168; 4 763 522 172; 4.3 748 540 225; 5 650 470 305; 5.6 578 384 312; 6.1 528 338 310; 6.5 520 330 300; 7 560 390 150
AGA|0|64|HMS Agamemnon|Capt Berry|64|1|13||||yellow2|slow
0 1124 565 285; 1 1062 530 285; 2 975 496 280; 3 890 480 275; 4 812 474 272; 5 700 448 280; 6 600 418 280; 7 580 440 230
CAN|0|80|HMS Canopus|Capt Austen · Rear-Admiral Louis|80|8|22||||yellow2|afloat
0 1090 588 285; 1 1040 562 285; 2 946 528 280; 3 838 520 272; 3.4 788 532 270; 3.8 730 525 290; 4.4 650 474 305; 5 585 420 305; 5.5 532 370 310; 6 494 330 308; 6.5 492 326 300; 7 535 400 150
DON|0|74|HMS Donegal|Capt Malcolm|74|12|33||||yellow2|afloat
0 1120 603 285; 1 1070 578 285; 2 984 546 282; 3 872 536 274; 3.4 814 544 280; 3.75 768 500 330; 4.05 742 428 285; 4.6 716 430 262; 5 650 412 262; 5.4 636 416 260; 7 640 450 220
ATL|0|74|HMS Atlas|Capt Pym|74|8|11||b5.22||chequer|afloat
0 1150 618 285; 1 1100 594 285; 2 1020 566 282; 3 910 556 276; 3.5 838 562 280; 3.9 756 550 300; 4.3 690 470 325; 4.6 662 426 285; 4.95 604 398 285; 5.25 566 394 300; 5.7 546 340 310; 6.5 522 296 308; 7 575 370 150
ACA|0|frigate|HMS Acasta|Capt Dunn|40||||||yellow1|afloat
0 1090 462 280; 1 1040 432 275; 2 980 424 265; 3 900 424 262; 5 760 440 250; 7 680 470 240
MAG|0|frigate|HMS Magicienne|Capt Mackenzie|36||||||yellow1|afloat
0 1116 474 280; 1 1066 444 275; 2 1010 430 265; 3 935 430 262; 5 806 470 240; 7 730 510 240
KIN|0|brig|HMS Kingfisher|Commander Cochrane|16||||||black|afloat
0 1142 486 280; 1 1094 456 275; 2 1040 440 265; 3 970 440 262; 5 850 480 250; 7 760 550 240
EPE|0|brig|HMS Epervier|Lieut Higginson|14||||||black|afloat
0 1168 498 280; 1 1124 468 275; 2 1070 450 265; 3 1005 450 262; 5 890 490 250; 7 800 560 240
ALX|1|80|Alexandre|Capt Garreau|80|||about 300~etwa 300|m3.6 z3.75 f4.1|4.55|yellow2|alexandre
0 990 372 254; 1 905 392 257; 2 800 406 262; 2.25 772 410 250; 2.6 760 426 185; 3 766 460 165; 3.5 778 494 168; 4 784 514 172; 7 792 536 175
IMP|1|120|Impérial|Capt Bigot · Vice-Admiral Leissègues|130|||nearly 500~fast 500|m5.1 z5.45 f6.06|6.02|chequer|burnt
0 1020 365 254; 1 935 385 257; 2 830 400 262; 3 715 404 264; 4 610 393 270; 5 526 360 290; 5.8 458 296 325; 7 458 295 325
DIO|1|74|Diomède|Capt Henry|74|||about 250~etwa 250|m6.3 z6.36 f6.42|6.75|yellow2|burnt
0 1050 357 254; 1 965 378 257; 2 860 394 262; 3 745 398 264; 4 640 385 270; 5 562 350 292; 5.6 532 316 305; 6.25 497 281 318; 7 497 280 318
JUP|1|74|Jupiter|Capt Laignel|74|||about 200~etwa 200||5.1|yellow2|jupiter
0 1080 350 254; 1 995 371 257; 2 890 388 262; 3 775 393 264; 4 692 399 262; 4.6 668 402 262; 5 662 404 262; 7 660 440 230
BRA|1|74|Brave|Commodore Coudé|74|||about 260~etwa 260|z4.3 m4.6|4.7|yellow2|brave
0 1110 342 254; 1 1025 364 257; 2 920 382 262; 3 808 388 264; 4 732 407 258; 4.7 708 418 250; 7 700 428 240
COM|1|frigate|Comète||40||||||yellow1|away
0 1000 330 252; 1 915 348 257; 2 810 356 263; 3 700 360 262; 4 590 360 255; 5 460 392 242; 6 330 460 238; 7 190 540 238
FEL|1|frigate|Félicité||40||||||yellow1|away
0 1034 320 252; 1 950 339 257; 2 845 351 263; 3 735 353 264; 4 625 354 257; 5 492 384 244; 6 362 444 238; 7 222 522 238
DIL|1|brig|Diligente|Commander Cocault|16||||||black|away
0 1064 312 252; 1 982 330 257; 2 878 345 263; 3 768 346 266; 4 660 348 260; 5 524 376 246; 6 394 428 238; 7 254 504 238`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  slow:['Sails badly and comes up when the fight is nearly over','Segelt schlecht und kommt erst gegen Ende heran'],
  alexandre:['Taken, too badly shot to pieces to be repaired','Erobert, zu zerschossen für eine Reparatur'],
  burnt:['Runs ashore. Burnt by British frigates on 8 February','Läuft auf Grund. Am 8. Februar von britischen Fregatten verbrannt'],
  jupiter:['Taken and renamed Maida','Erobert und in Maida umbenannt'],
  brave:['Taken. Founders on the way to England','Erobert. Sinkt auf dem Weg nach England'],
  away:['Escapes to the south-west','Entkommt nach Südwesten']
}

export default seaBattle({
  id:'sandomingo',title:['Battle of San Domingo','Seeschlacht bei Santo Domingo'],colours:['#a81f2d','#2459a8'],
  commands:['Duckworth','Leissègues'],
  plan:{height:720,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['08:00',['The French cut their cables','Die Franzosen kappen die Trossen'],['Leissègues has landed troops and stores at Santo Domingo. When British sails appear at dawn, he slips his cables and runs west along the coast with five ships of the line. Duckworth comes on in two lines to cut him off. Four months after Trafalgar, this is the last battle of the war between fleets at sea.','Leissègues hat in Santo Domingo Truppen und Vorräte gelandet. Als im Morgengrauen britische Segel auftauchen, lässt er die Anker zurück und läuft mit fünf Linienschiffen nach Westen die Küste entlang. Duckworth will ihm in zwei Linien den Weg abschneiden. Vier Monate nach Trafalgar ist es die letzte Schlacht des Krieges zwischen Flotten auf See.']],
    ['09:45',['Three ships gain on them','Drei Schiffe holen auf'],['Superb, Northumberland and Spencer sail best and draw ahead of the others. Agamemnon falls far behind. The wind goes round to the north-east, the French hoist their colours.','Superb, Northumberland und Spencer segeln am besten und ziehen den anderen davon. Die Agamemnon fällt weit zurück. Der Wind dreht auf Nordost, die Franzosen hissen ihre Flaggen.']],
    ['10:10',['Broadsides at eight knots','Breitseiten bei acht Knoten'],['Superb opens fire on Alexandre, three minutes later Northumberland on the huge flagship Impérial, then Spencer on Diomède. All of them run on nearly before the wind.','Die Superb eröffnet das Feuer auf die Alexandre, drei Minuten später die Northumberland auf das riesige Flaggschiff Impérial, dann die Spencer auf die Diomède. Alle laufen fast vor dem Wind weiter.']],
    ['10:35',['Alexandre turns across the line','Die Alexandre dreht durch die Linie'],['After three broadsides Alexandre hauls out to port, passes behind Northumberland and tries to cross the bows of Spencer. Spencer is quicker and rakes her. In the smoke Superb and Northumberland fire into Spencer by mistake.','Nach drei Breitseiten dreht die Alexandre nach Backbord heraus, läuft hinter der Northumberland durch und will vor den Bug der Spencer. Diese ist schneller und beschießt sie der Länge nach. Im Rauch feuern Superb und Northumberland versehentlich auf die Spencer.']],
    ['11:00',['Between the flagships','Zwischen den Flaggschiffen'],['Northumberland pushes in between Superb and Impérial and takes the fire of the three-decker alone. The second British line has passed Alexandre and dismasted her. She burns and strikes her flag. Donegal turns on Brave, the last ship of the French line.','Die Northumberland schiebt sich zwischen Superb und Impérial und nimmt das Feuer des Dreideckers allein auf sich. Die zweite britische Linie hat im Vorbeilaufen die Alexandre entmastet. Sie brennt und streicht die Flagge. Die Donegal wendet sich gegen die Brave, das letzte Schiff der französischen Linie.']],
    ['11:15',['Donegal takes two ships','Die Donegal nimmt zwei Schiffe'],['Brave surrenders. Donegal goes on to Jupiter and lets her run aboard, ties her bowsprit fast and takes her as well. Atlas fires on Impérial until her tiller jams; she runs into Canopus and loses her bowsprit.','Die Brave ergibt sich. Die Donegal läuft weiter zur Jupiter, lässt sie auflaufen, macht deren Bugspriet fest und erobert auch sie. Die Atlas beschießt die Impérial, bis ihre Ruderpinne klemmt; sie stößt mit der Canopus zusammen und verliert den Bugspriet.']],
    ['11:40',['The flagship runs ashore','Das Flaggschiff läuft auf Grund'],['Beaten and with only the foremast standing, Impérial steers straight for the land and strikes the ground, and the last mast falls. Superb turns away in 17 fathoms of water. Diomède follows the admiral.','Geschlagen und nur noch mit dem Fockmast steuert die Impérial geradewegs aufs Land zu und läuft auf, der letzte Mast fällt. Die Superb dreht bei 31 Metern Wassertiefe ab. Die Diomède folgt dem Admiral.']],
    ['12:30',['Five out of five','Fünf von fünf'],['Diomède loses all her masts as she strikes the shore. All five French ships of the line are lost; two frigates and a corvette get away to the south-west. On 8 February British frigates return and burn the two wrecks. The mast of Northumberland falls after the battle.','Die Diomède verliert beim Auflaufen alle Masten. Alle fünf französischen Linienschiffe sind verloren; zwei Fregatten und eine Korvette entkommen nach Südwesten. Am 8. Februar kehren britische Fregatten zurück und verbrennen die beiden Wracks. Der Großmast der Northumberland fällt nach der Schlacht.']]
  ],
  ships,fates,
  // Jupiter hangs with her bowsprit over the port quarter of Donegal.
  grapples:[[4.95,7,'JUP','DON',-26,-62,14]],
  guns:`1.95 2.35 SUP ALX;1.98 2.35 ALX SUP;2 3.6 NOR IMP;2.05 5.6 IMP NOR;2.05 2.45 SPE DIO;2.1 2.5 DIO SPE;2.5 5.9 SUP IMP;2.6 3.6 IMP SUP;2.6 4.05 SPE ALX;2.75 4.5 ALX SPE;2.78 2.95 SUP SPE;2.8 3 NOR SPE;3.6 5.7 NOR IMP
3.1 3.75 CAN ALX;3.2 3.8 DON ALX;3.4 3.95 ATL ALX;3.3 4.3 AGA ALX;3.95 4.7 DON BRA;4 4.65 BRA DON;4.3 4.75 ATL JUP;4.35 4.8 JUP ATL;4.75 5.05 DON JUP;4.7 5 JUP DON;4.9 5.2 ATL IMP;5 5.3 DIO ATL
4.6 6.3 CAN IMP;5 5.9 IMP CAN;5.4 6.7 ATL DIO;5.4 6.6 DIO ATL;5.5 6.7 SPE DIO;6.3 6.7 CAN DIO`,
  fire:{ALX:[3.9,4.8]},
  fights:[[1.95,2.5,810,418,['The first broadsides','Die ersten Breitseiten'],'SUP NOR SPE ALX IMP DIO'],[2.6,4.5,768,480,['Alexandre between two lines','Die Alexandre zwischen zwei Linien'],'SPE CAN DON ATL AGA ALX'],[3,5.6,612,408,['Around Impérial','Um die Impérial'],'SUP NOR IMP'],[4,5.1,700,414,['Donegal against Brave and Jupiter','Die Donegal gegen Brave und Jupiter'],'DON ATL BRA JUP'],[5.5,6.7,505,310,['Driven ashore','An Land getrieben'],'CAN ATL SPE IMP DIO']],
  sea:{
    printed:0,keep:[[0,0,1200,720]],
    metres:12.5,wind:56,swell:70,ensigns:['white','french'],nations:[0,1],approach:[-1,1.8],flight:[1,7.5],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,16,109,.3,.9,.3],[1,38,122,.28,.9,.25],[2,43,127,.28,1,.25],[3,47,132,.28,1,.3],[4,51,139,.3,1,.35],[5,53,146,.3,1,.35],[6,56,157,.3,1,.3],[7,57,182,.28,.9,.25]],
    shots:[[0,[1030,430],2300,320,11],[1,'SUP',420,300,8],[2,'SUP',360,330,8],[3,'SPE',330,60,9],[4,'NOR',330,330,8],[5,'DON',300,330,9],[6,'IMP',300,345,9],[7,'DIO',400,325,10]],
    views:[[['Whole battle','Ganze Schlacht'],[700,420],5200,350,24],['SUP'],['NOR'],['SPE'],['DON'],['IMP'],['ALX'],['JUP']]
  },
  totals:[[['British','Briten'],['7 ships of the line of 64 to 80 guns, 2 frigates and 2 smaller ships','7 Linienschiffe mit 64 bis 80 Geschützen, 2 Fregatten und 2 kleinere Schiffe'],['74 killed and 264 wounded, no ship lost','74 Tote und 264 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['5 ships of the line, 2 frigates and a corvette','5 Linienschiffe, 2 Fregatten und eine Korvette'],['All 5 ships of the line lost: 3 taken, 2 burnt. About 1,500 killed and wounded','Alle 5 Linienschiffe verloren: 3 erobert, 2 verbrannt. Rund 1.500 Tote und Verwundete']]],
  notes:[
    ['The order of the ships, the times and who fought whom follow Clowes. All courses are reconstructed. The accounts give only two fixed points: the French formed their line near Punta Palenque, and the two wrecks lay nearly midway between Punta Nizao and Punta Catalina.','Reihenfolge der Schiffe, Zeiten und wer gegen wen kämpfte folgen Clowes. Alle Kurse sind rekonstruiert. Die Berichte nennen nur zwei feste Punkte: Die Franzosen bildeten ihre Linie bei Punta Palenque, und die beiden Wracks lagen fast in der Mitte zwischen Punta Nizao und Punta Catalina.'],
    ['Distances sailed are shortened. At eight knots the ships covered more sea in the two hours than the chart shows. The wind blew lightly from the north-north-west at dawn; the chart shows the wind of the battle.','Die gesegelten Strecken sind verkürzt. Bei acht Knoten legten die Schiffe in den zwei Stunden mehr zurück, als die Karte zeigt. Im Morgengrauen wehte es leicht aus Nordnordwest; die Karte zeigt den Wind der Schlacht.'],
    ['French losses are rough figures from Clowes, killed and wounded together. Impérial is given with 118 to 130 guns. When the masts of Brave and Diomède fell is assumed.','Die französischen Verluste sind grobe Angaben bei Clowes, Tote und Verwundete zusammen. Für die Impérial werden 118 bis 130 Geschütze genannt. Wann die Masten der Brave und der Diomède fielen, ist angenommen.'],
    ['3D ships are typical of their rate. The colours of the ships’ sides are assumed.','Die 3D-Schiffe sind typisch für ihre Größe. Die Farben der Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft']]
})
