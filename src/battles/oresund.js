import {seaBattle} from './build.js'
import {duels,squadrons} from './squadrons.js'
import ground from './oresund-ground.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below, by squadron.
const ships=`
BRE|0|60|Brederode|Vice-Admiral Witte de With|59||||ft2.6 mt3.8 z4.2|4.9|oakGreen|brederode
LAN|0|50|Landman||40||||||oakGreen|landman
CMB|0|frigate|Castel van Medenblick||28||||||oakGreen|delmenhorst
GRO|0|50|Groeningen||36||||||oakGreen|through
WME|0|50|Wapen van Medenblick||36||||||oakGreen|through
PLO|0|frigate|Princesse Louyse||31||||||oakGreen|through
ZEE|0|frigate|Zeeridder||22||||||oakGreen|through
EEN|0|72|Eendracht|Lieutenant-Admiral van Wassenaer|72||||zt4.4||oakGreen|eendracht
ROT|0|50|Rotterdam||52||||||oakGreen|through
WRO|0|50|Wapen van Rotterdam|Capt van Nes|40||||||oakGreen|rescue
DOR|0|50|Dordrecht|Capt de Liefde|40||||||oakGreen|rescue
HMA|0|50|Halve Maen|Capt van Campen|40||||||oakGreen|rescue
SON|0|50|Son||40||||||oakGreen|through
DUI|0|50|Duyvenvoorde||40||||||oakGreen|through
STV|0|50|Staveren||40||||||oakGreen|through
JOS|0|50|Josua|Vice-Admiral Floriszoon|50||||mt2.8||oakGreen|josua
BDA|0|frigate|Breda||28||||m3.4||oakGreen|breda
HLA|0|50|Hollandia||38||||||oakGreen|delmenhorst
JUP|0|frigate|Jupiter||32||||||oakGreen|through
CAL|0|50|Caleb||40||||||oakGreen|through
ALC|0|50|Alckmaar||36||||||oakGreen|through
WFR|0|frigate|Westfriesland||28||||||oakGreen|through
CES|1|54|Cesar|Vice-Admiral Sjöhjelm|54||||||oakBlue|cesar
APO|1|50|Apollo||46||||||oakBlue|afloat
AMA|1|50|Amarant||46||||||oakBlue|afloat
WIS|1|50|Wismar||44||||||oakBlue|wismar
VIC|1|74|Victoria|Admiral Carl Gustaf Wrangel|74||||mt2.7 ft3.3||oakBlue|victoria
MOR|1|50|Morgonstjerna||48||||mt4.4 z4.6|5|oakBlue|sunk
PEL|1|50|Pelikan||40||||m4.7|4.9|oakBlue|pelikan
KRO|1|74|Krona||74||||||oakBlue|afloat
MER|1|50|Merkurius||46||||||oakBlue|afloat
MAR|1|50|Mars||44||||||oakBlue|afloat
DRA|1|66|Drake|Admiral Bjelkenstjerna|66||||mt3.5||oakBlue|drake
LEO|1|50|Leopard||36||||mt2 f2.2||oakBlue|leopard
RAF|1|50|Rafael||40||||||oakBlue|afloat
DEL|1|50|Delmenhorst||36||||mt3.8|4.2|oakBlue|taken
CAR|1|54|Carolus||54||||||oakBlue|afloat
JOH|1|50|Johannes||36||||||oakBlue|afloat
HER|1|56|Herkules||58||||||oakBlue|afloat
ROS|1|50|Rose||40||||ft3.4|3.8|oakBlue|rose
SMA|1|50|Småland||46||||||oakBlue|afloat
SVA|1|50|Svärd||44||||||oakBlue|afloat
MAN|1|50|Måne||46||||||oakBlue|afloat
VAS|1|50|Västervik||44||||||oakBlue|afloat
TRE|2|66|Trefoldighed|Admiral Bjelke|66||||||oak|danes
TLO|2|60|Tre Løver||60||||||oak|danes
NOR|2|50|Norske Løve||48||||||oak|danes
HAN|2|50|Hannibal||44||||||oak|danes
GRU|2|50|Graa Ulv||36||||||oak|danes
KRB|1|fort|Kronborg||||||||black|fort
HEB|1|fort|Helsingborg||||||||black|fort`

const fates={
  through:['Breaks through to Copenhagen','Bricht nach Kopenhagen durch'],
  brederode:['Runs aground on the Danish side and is raked for two hours. De With is killed, the ship is boarded, slips off into deep water and sinks','Läuft auf der dänischen Seite auf Grund und wird zwei Stunden lang der Länge nach beschossen. De With fällt, das Schiff wird geentert, rutscht ins tiefe Wasser und sinkt'],
  eendracht:['Drives the Victoria off, is surrounded by several ships and freed by her own captains','Vertreibt die Victoria, wird von mehreren Schiffen umringt und von den eigenen Kapitänen befreit'],
  landman:['Takes the Rose','Erobert die Rose'],
  delmenhorst:['Helps to take the Delmenhorst','Hilft bei der Eroberung der Delmenhorst'],
  rescue:['Comes to the rescue of Wassenaer','Kommt Wassenaer zu Hilfe'],
  josua:['Vice-Admiral Pieter Floriszoon is killed in the fight with the Cesar','Vizeadmiral Pieter Floriszoon fällt im Kampf mit der Cesar'],
  breda:['Taken by the Swedes, left when fire breaks out, and recovered','Von den Schweden erobert, bei Ausbruch eines Feuers verlassen und zurückgewonnen'],
  afloat:['Stays afloat','Bleibt flott'],
  cesar:['Beats off the Josua, then attacks the Eendracht. Sjöhjelm is wounded and leaves the fight','Schlägt die Josua ab und greift dann die Eendracht an. Sjöhjelm wird verwundet und verlässt das Gefecht'],
  wismar:['Rakes the stranded Brederode and boards her','Beschießt die gestrandete Brederode und entert sie'],
  victoria:['Shot up by several Dutch ships and anchors off Helsingør for repairs','Von mehreren Niederländern zerschossen, ankert zur Reparatur vor Helsingør'],
  drake:['Runs aground beside the Brederode, gets off and follows the Victoria out of the fight','Läuft neben der Brederode auf Grund, kommt frei und folgt der Victoria aus dem Gefecht'],
  leopard:['So badly damaged that she is run ashore on Hven and burnt','So schwer beschädigt, dass sie auf Hven auf den Strand gesetzt und verbrannt wird'],
  sunk:['Taken by the Eendracht just before she sinks','Von der Eendracht erobert, kurz bevor sie sinkt'],
  pelikan:['Taken by the Wapen van Rotterdam','Von der Wapen van Rotterdam erobert'],
  taken:['Danish prize of the Swedes. Taken by the Hollandia and the Castel van Medenblick','Dänische Prise der Schweden. Von der Hollandia und der Castel van Medenblick erobert'],
  rose:['Taken by the Landman','Von der Landman erobert'],
  danes:['Kept in harbour by the wind that brings the Dutch. Meets them off Hven in the evening','Vom selben Wind im Hafen gehalten, der die Niederländer bringt. Trifft sie am Abend vor Hven'],
  fort:['Swedish since September. Fires on the passing fleet with little effect','Seit September schwedisch. Beschießt die vorbeilaufende Flotte mit wenig Wirkung']
}

const paths=squadrons([
  ['BRE LAN CMB GRO WME PLO ZEE','0 520 190 178; .7 508 270 180',12],
  ['EEN ROT WRO DOR HMA SON DUI STV','0 560 120 178; .8 548 268 180',12],
  ['JOS BDA HLA JUP CAL ALC WFR','0 598 92 175; .9 600 262 175',12],
  ['CES APO AMA WIS VIC MOR PEL KRO MER MAR DRA LEO RAF DEL CAR JOH HER ROS SMA SVA MAN VAS','0 428 337 97 -11; .35 436 339 97 -11; .75 432 340 278 11; 1 422 342 278 11'],
  ['GRO WME PLO ZEE','1.3 478 330 188 14; 2 466 420 190 14; 3 452 540 186 14; 4 440 655 188 14; 5 420 780 190 14; 6 380 895 195 14; 7 362 975 190 14'],
  ['SVA RAF AMA APO','1.95 454 388 200 14; 2.4 442 440 188 14; 3 424 548 186 14; 4 412 650 186 14; 5 402 720 190 14; 5.6 404 725 240 12; 6.2 400 690 340 -12; 7 420 590 10 -12'],
  ['ROT SON DUI STV','1.4 584 338 180 14; 2 592 430 180 14; 3 586 525 183 14; 4 580 625 184 14; 5 556 750 195 14; 6 482 880 205 14; 7 432 965 200 14'],
  ['KRO MER MAR CAR','1.75 614 384 190 14; 2.2 618 435 180 14; 3 612 530 183 14; 4 606 628 184 14; 5 598 690 190 14; 5.6 596 700 240 12; 6.2 580 680 320 -12; 7 540 600 330 -12'],
  ['JUP CAL ALC WFR','1.45 646 325 175 14; 2 654 420 178 14; 3 646 510 184 14; 4 638 615 184 14; 5 612 735 200 14; 6 528 855 208 14; 7 470 955 200 14'],
  ['HER SMA MAN VAS','1.5 672 385 190 14; 2 682 440 180 14; 3 676 522 184 14; 4 668 620 185 14; 5 660 670 190 14; 5.6 658 680 240 12; 6.2 645 655 325 -12; 7 610 570 330 -12'],
  ['TRE TLO NOR HAN GRU','0 310 960 10 14; 7 310 960 10 14']
],`
BRE .8 7 1.15 500 325 195; 1.7 478 385 215; 2.2 425 418 240; 2.8 325 420 270; 3 306 418 275; 4.95 304 417 278; 5.3 318 428 260; 5.6 326 434 240
VIC .9 7 1.2 480 356 270; 1.7 490 400 200; 2.3 500 440 190; 3 492 490 190; 3.6 470 500 260; 4.2 430 440 320; 4.8 410 355 350; 5.4 428 285 10; 7 428 284 5
EEN .9 7 1.3 545 330 190; 1.8 518 398 200; 2.4 514 445 190; 3 508 495 188; 3.6 506 540 180; 4.2 504 590 178; 5 500 640 178; 5.4 492 700 190; 6.3 440 850 205; 7 402 962 200
DRA .9 7 1.3 530 395 280; 1.8 465 425 270; 2.4 390 432 262; 3 322 448 275; 3.3 326 452 250; 3.7 390 485 90; 4 432 492 60; 4.6 406 425 330; 5.2 402 340 350; 5.7 416 306 10; 7 416 305 5
LEO .9 7 1.3 510 372 270; 1.8 455 402 255; 2.3 419 450 190; 3 441 578 160; 4 527 719 148; 5.05 634 890 142; 5.4 642 908 140; 7 643 909 140
WIS .9 7 1.4 420 370 200; 2.2 385 395 230; 2.9 338 398 260; 3.4 324 398 262; 4.4 322 400 264; 4.7 312 412 275; 5 311 412 275; 5.5 350 430 80; 6.2 410 400 30; 7 440 340 10
MOR .9 7 1.4 500 372 250; 2 470 460 190; 3 462 545 180; 3.8 470 585 165; 4.3 486 600 172; 5 482 645 175; 5.5 478 670 175
PEL .9 7 1.4 516 380 240; 2 482 470 190; 3 472 565 180; 3.8 478 610 170; 4.4 488 622 176; 4.9 484 660 176; 5.4 472 730 190; 6.3 414 862 205; 7 384 980 200
CES .9 7 1.45 436 385 160; 2.2 540 455 100; 2.6 566 490 180; 3.2 545 530 200; 3.8 512 560 190; 4.3 506 572 180; 4.7 520 590 120; 5.2 560 600 60; 6 560 510 350; 7 520 420 340
JOH .9 7 1.4 568 392 200; 2 540 460 190; 3 530 545 185; 3.8 522 580 185; 4.4 522 602 182; 5 540 640 150; 5.6 560 640 60; 6.2 565 590 350; 7 545 500 340
JOS .9 7 1.5 588 370 200; 2.1 552 432 190; 2.6 550 485 185; 3.2 556 570 180; 4 548 660 190; 5 520 780 200; 6 442 910 205; 7 398 1000 200
BDA .9 7 1.5 600 360 190; 2.2 562 410 190; 3 556 440 190; 3.6 548 460 185; 4.6 542 500 180; 5.2 530 595 185; 6 480 740 200; 7 452 868 200
HLA .9 7 1.5 618 340 185; 2.2 612 370 180; 3 620 470 180; 3.8 626 560 178; 4.4 625 598 180; 5 610 660 190; 6 540 790 208; 7 488 895 200
CMB .8 7 1.3 545 290 160; 2.2 632 380 160; 3 640 475 180; 3.8 646 562 180; 4.4 642 600 184; 5 630 665 195; 6 560 800 208; 7 505 905 200
DEL .9 7 1.4 560 360 190; 2.2 625 440 160; 3 632 530 178; 3.8 636 570 178; 4.4 634 602 180; 5 622 680 190; 6 552 812 208; 7 498 920 200
LAN .8 7 1.4 560 310 160; 2.2 640 360 150; 3 662 450 175; 3.8 664 530 182; 4.4 660 575 184; 5 646 640 195; 6 580 780 210; 7 520 880 200
ROS .9 7 1.4 640 380 200; 2.2 665 420 180; 3 660 480 182; 3.8 656 534 182; 4.4 652 578 184; 5 638 645 195; 6 572 785 210; 7 512 888 200
WRO .9 7 1.4 560 300 190; 2.2 540 400 190; 3 530 470 190; 3.8 500 560 200; 4.3 474 612 190; 4.9 475 656 178; 5.4 462 725 190; 6.3 405 855 205; 7 374 975 200
DOR .9 7 1.4 562 280 190; 2.2 536 380 190; 3 520 450 190; 3.8 490 530 200; 4.4 470 580 180; 5 468 630 178; 5.5 450 700 190; 6.3 412 830 205; 7 388 940 200
HMA .9 7 1.4 566 262 190; 2.2 546 360 185; 3 540 440 180; 3.8 536 540 180; 4.4 534 580 184; 5 520 620 190; 5.5 505 690 200; 6.3 456 820 205; 7 420 935 200
TRE 0 7 0 330 1040 350; 5.4 330 1040 350; 6.2 318 1000 350; 7 316 950 0
TLO 0 7 0 314 1040 350; 5.4 314 1040 350; 6.2 300 1006 350; 7 300 962 0
NOR 0 7 0 346 1041 350; 5.4 346 1041 350; 6.2 334 1014 350; 7 332 968 0
HAN 0 7 0 298 1041 350; 5.4 298 1041 350; 6.2 284 1012 350; 7 284 974 0
GRU 0 7 0 362 1042 350; 5.4 362 1042 350; 6.2 350 1024 350; 7 348 986 0
KRB 0 7 0 412 190 90
HEB 0 7 0 676 150 270`)

export default seaBattle({
  old:true,paths,gone:{BRE:5.6,MOR:5.5},since:{TRE:5.5,TLO:5.5,NOR:5.5,HAN:5.5,GRU:5.5},
  id:'oresund',title:['Battle of the Sound','Schlacht im Öresund'],colours:['#b86a08','#2459a8','#a81f2d'],
  commands:['Wassenaer','Wrangel','Bjelke'],
  plan:{height:1050,drawn:true},
  armies:[['Dutch','Niederländer'],['Swedes','Schweden'],['Danes','Dänen']],
  phases:[
    ['08:30',['Through the gate','Durch das Tor'],['It is 8 November 1658, 29 October by the old calendar. Charles X Gustav of Sweden besieges Copenhagen and wants to end the kingdom of Denmark. The Dutch live from the trade with the Baltic and will not have both shores of the Sound in one hand. Their fleet runs in before a strong north wind, past the guns of Kronborg and Helsingborg.','Es ist der 8. November 1658, nach altem Kalender der 29. Oktober. Karl X. Gustav von Schweden belagert Kopenhagen und will das Königreich Dänemark auslöschen. Die Niederländer leben vom Ostseehandel und wollen nicht beide Ufer des Sundes in einer Hand sehen. Ihre Flotte läuft vor starkem Nordwind ein, vorbei an den Geschützen von Kronborg und Helsingborg.']],
    ['09:00',['Into the Swedish line','In die schwedische Linie'],['Wrangel has left the roads of Helsingør, stood over towards Helsingborg and just gone about. The Dutch come down on him without much order. In wind and current everything turns into a melee at once.','Wrangel ist von der Reede von Helsingør ausgelaufen, auf Helsingborg zugehalten und hat gerade gewendet. Die Niederländer kommen ohne viel Ordnung auf ihn herab. In Wind und Strom wird daraus sofort ein Handgemenge.']],
    ['10:00',['De With and the Drake','De With und die Drake'],['Witte de With goes for Wrangel’s Victoria, leaves her to his chief Wassenaer and takes on the Drake and the Leopard instead. The Leopard is so battered that she is put ashore on the island of Hven and burnt.','Witte de With stürzt sich auf Wrangels Victoria, überlässt sie seinem Vorgesetzten Wassenaer und nimmt es dafür mit der Drake und der Leopard auf. Die Leopard ist so zerschossen, dass sie auf der Insel Hven auf den Strand gesetzt und verbrannt wird.']],
    ['11:00',['Aground together','Gemeinsam auf Grund'],['The Brederode and the Drake run aground side by side below the Danish shore. The Drake gets off again, the Brederode does not. The Wismar lies across her end and fires along her decks.','Die Brederode und die Drake laufen Seite an Seite unter dem dänischen Ufer auf Grund. Die Drake kommt wieder frei, die Brederode nicht. Die Wismar legt sich quer vor sie und feuert der Länge nach über ihre Decks.']],
    ['12:00',['Wassenaer surrounded','Wassenaer umringt'],['The Victoria is shot to pieces and anchors off Helsingør. Wassenaer, so crippled with gout that he commands from a chair, is now surrounded himself. The Cesar has already beaten off the Josua, where Vice-Admiral Floriszoon is dead. Three Dutch captains break in to help him.','Die Victoria ist zerschossen und ankert vor Helsingør. Wassenaer, den die Gicht so plagt, dass er von einem Stuhl aus befiehlt, ist nun selbst umringt. Die Cesar hat zuvor die Josua abgeschlagen, auf der Vizeadmiral Floriszoon tot ist. Drei niederländische Kapitäne schlagen sich zu ihm durch.']],
    ['13:00',['The death of Witte de With','Der Tod von Witte de With'],['After two hours the Swedes board the Brederode. De With is killed. Hardly have they taken her when she slides into deep water and sinks. Beside the Eendracht the Morgonstjerna goes down, and the Pelikan is taken.','Nach zwei Stunden entern die Schweden die Brederode. De With fällt. Kaum ist sie erobert, rutscht sie ins tiefe Wasser und sinkt. Neben der Eendracht geht die Morgonstjerna unter, und die Pelikan wird erobert.']],
    ['14:00',['The way is open','Der Weg ist frei'],['The wind freshens and carries the Dutch out of the fight to the south. Hardly a Swedish ship is fit to follow.','Der Wind frischt auf und trägt die Niederländer nach Süden aus dem Kampf. Kaum ein schwedisches Schiff kann noch folgen.']],
    [['Evening','Abend'],['Copenhagen can hold out','Kopenhagen kann durchhalten'],['Off Hven the ships of Admiral Bjelke meet their rescuers; all day the north wind had kept them in harbour. Food and soldiers reach the city. In February 1659 it throws back the Swedish assault, and Denmark survives.','Vor Hven treffen die Schiffe von Admiral Bjelke auf ihre Retter, den ganzen Tag hatte der Nordwind sie im Hafen gehalten. Lebensmittel und Soldaten erreichen die Stadt. Im Februar 1659 wehrt sie den schwedischen Sturm ab, und Dänemark überlebt.']]
  ],
  ships,fates,
  grapples:[[4.7,5,'WIS','BRE',19,2,0],[3.8,7,'LAN','ROS',-22,0,0],[4.2,7,'HLA','DEL',22,0,0]],
  guns:duels([1,1.6,'BRE-VIC LAN-MOR GRO-APO WME-AMA PLO-RAF'],[1.4,3.5,'EEN-VIC'],[1.7,2.4,'BRE-DRA BRE-LEO'],[1.6,4.4,'GRO-APO WME-AMA PLO-RAF ZEE-SVA ROT-KRO SON-MER DUI-MAR STV-CAR JUP-HER CAL-SMA ALC-MAN WFR-VAS'],[2,3.2,'JOS-CES'],[2.4,2.9,'BRE-DRA'],[2.6,3.6,'LAN-ROS HMA-VIC'],[2.8,4,'HLA-DEL CMB-DEL BDA-JOH'],[3.8,4.7,'EEN-MOR EEN-CES EEN-JOH EEN-PEL WRO-PEL DOR-MOR HMA-JOH'])+';3 4.7 WIS BRE;0 .9 KRB GRO;.1 .8 KRB ROT;0 .9 HEB JUP;.1 .9 HEB HLA',
  fire:{LEO:[5.4,7],BDA:[3.6,4.4]},sinking:{BRE:[5.1,5.6],MOR:[4.9,5.5]},
  fights:[[0,.9,540,170,['The guns of the castles','Die Geschütze der Festungen'],'KRB HEB BRE EEN'],[1.05,2.3,495,390,['Around the Victoria','Um die Victoria'],'VIC BRE EEN DRA'],[2.7,5,310,418,['The Brederode aground','Die Brederode auf Grund'],'BRE WIS DRA'],[2,3.2,556,470,['Cesar against Josua','Cesar gegen Josua'],'CES JOS'],[3.8,5,498,610,['The ring around Wassenaer','Der Ring um Wassenaer'],'EEN MOR PEL CES JOH WRO DOR HMA'],[3.6,4.6,644,560,['Two prizes','Zwei Prisen'],'ROS LAN DEL HLA CMB']],
  sea:{
    printed:0,keep:[[0,0,1200,1050]],
    metres:18,wind:345,swell:350,ensigns:['dutch','sweden','danish'],jack:'dutch',nations:[0,0,0],flags:{EEN:'dutch',BRE:'dutch',JOS:'dutch'},approach:[-1,1.2],moon:false,ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,7,130,.55,1.2,.4],[1,10,136,.55,1.2,.4],[2,14,150,.5,1.2,.35],[3,17,164,.5,1.2,.35],[4,17,180,.55,1.2,.35],[5,15,194,.6,1.3,.35],[6,11,208,.6,1.4,.4],[6.6,4,224,.55,1.3,.45],[7,-3,238,.5,1.2,.5]],
    shots:[[0,[530,200],4200,190,17],[1,'VIC',520,30,10],[2,'BRE',420,200,9],[3,'BRE',400,60,10],[4,'EEN',420,140,10],[5,'BRE',380,50,11],[6,'LEO',520,330,10],[7,'EEN',620,30,10]],
    views:[[['Whole battle','Ganze Schlacht'],[540,470],9000,190,28],['EEN'],['BRE'],['VIC'],['DRA'],['JOS'],['MOR'],['LEO'],['TRE']]
  },
  totals:[[['Dutch','Niederländer'],['41 ships with 1,413 guns; 22 shown','41 Schiffe mit 1.413 Geschützen; 22 gezeigt'],['1 ship. 2 vice-admirals and about 450 men killed','1 Schiff. 2 Vizeadmirale und etwa 450 Mann gefallen']],
    [['Swedes','Schweden'],['45 ships with 1,838 guns; 22 shown','45 Schiffe mit 1.838 Geschützen; 22 gezeigt'],['5 ships. About 500 killed and wounded, without the ships lost','5 Schiffe. Etwa 500 Tote und Verwundete, ohne die verlorenen Schiffe']],
    [['Danes','Dänen'],['7 ships with about 280 guns; 5 shown','7 Schiffe mit etwa 280 Geschützen; 5 gezeigt'],['Not in action','Nicht im Gefecht']]],
  strengthNote:['Guns after the lists in Anderson.','Geschütze nach den Listen bei Anderson.'],
  notes:[
    ['Course, lists and losses follow R. C. Anderson, Naval Wars in the Baltic, who compares the journals of the Eendracht and the Victoria. The Dutch say that the Pelikan sank, others that she was towed to Copenhagen as a wreck. Hours between 9 and 14 are estimates.','Verlauf, Listen und Verluste folgen R. C. Anderson, Naval Wars in the Baltic, der die Tagebücher der Eendracht und der Victoria vergleicht. Nach niederländischen Angaben sank die Pelikan, nach anderen wurde sie als Wrack nach Kopenhagen geschleppt. Die Uhrzeiten zwischen 9 und 14 Uhr sind geschätzt.'],
    ['About half of the ships are shown: the flagships, all ships lost and the largest of the others. Their courses in the melee are reconstructed, and which of the other ships fought each other is assumed. The place where the Brederode ran aground and the masts lost are assumed too.','Gezeigt ist etwa die Hälfte der Schiffe: die Flaggschiffe, alle verlorenen und die größten der übrigen. Ihre Kurse im Handgemenge sind rekonstruiert, und welche der übrigen Schiffe gegeneinander kämpften, ist angenommen. Angenommen sind auch die Strandungsstelle der Brederode und die verlorenen Masten.'],
    ['Coast, harbours and hills are those of today. The 3D ships are typical of the 17th century, not portraits.','Küste, Häfen und Hügel sind die heutigen. Die 3D-Schiffe sind typisch für das 17. Jahrhundert, keine Porträts.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft']]
})
