import {seaBattle} from './build.js'
import ground from './vsevolod-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
IMP|0|74|HMS Implacable|Capt Martin|74|6|26||||yellow2|afloat
0 250 330 45; .5 330 250 45; 1 400 180 51; 1.3 440 160 0; 1.7 446 200 180; 2 442 236 193; 2.4 420 312 200; 2.9 400 352 236; 3.3 330 372 270; 3.8 290 330 330; 4.2 330 300 60; 5 420 400 140; 6 490 490 142; 6.5 546 560 141; 6.88 582 604 150; 7 582 604 150; 7.5 582 604 150; 7.85 556 560 330; 8 550 548 335
CEN|0|74|HMS Centaur|Rear-Admiral Hood · Capt Webley|74|3|27||||yellow1|afloat
0 120 440 51; 1 220 360 55; 2 280 330 101; 3 270 370 236; 3.4 250 350 330; 4 320 360 124; 5 460 490 133; 5.5 540 566 135; 5.9 600 628 136; 6 606 635 235; 7 606 648 250; 7.45 606 648 250; 7.6 602 646 270; 7.85 576 612 325; 8 566 594 332
VSE|1|74|Vsevolod~Wsewolod|Capt Rudnev|74|||308|mt2.5 zt2.6 z6.4|6.97|yellow1|burnt
0 520 340 333; .5 484 270 329; 1 440 206 318; 1.35 400 176 330; 1.6 398 190 200; 2 426 246 169; 2.5 420 306 172; 3 446 396 155; 3.5 510 500 146; 4 578 594 141; 4.4 600 613 170; 5 602 616 175; 5.6 606 624 170; 6 607 634 170; 7 609 646 170; 8 609 646 170
TOW|1|frigate|Frigate with the tow~Fregatte mit der Schleppleine||44||||||black|port
0 560 280 315; 1 530 250 280; 2 504 270 207; 2.5 490 330 198; 2.8 468 384 199; 3 460 416 158; 3.5 520 514 146; 3.9 574 588 145; 4.3 616 650 156; 4.7 630 716 171; 5.1 632 752 180; 8 632 752 180
BLA|1|130|Blagodat|Admiral Khanykov|130||||||yellow2|port
0 1010 70 222; 1 942 146 224; 2 818 270 231; 3 655 380 218; 4 596 559 188; 5 599 767 179; 5.6 600 876 180; 8 600 876 180
GAV|1|100|Gavriil||100||||||yellow1|port
0 900 60 220; 1 836 136 222; 2 720 260 225; 3 606 370 199; 4 620 552 175; 5 638 765 175; 5.6 646 876 180; 8 646 876 180
SEV|1|74|Severnaya Zvezda~Sewernaja Swesda||74||||||yellow2|port
0 960 130 224; 1 892 201 225; 2 768 320 229; 3 628 430 215; 4 584 580 188; 5 585 754 180; 5.6 586 846 180; 8 586 846 180
BOR|1|74|Borei||74||||||yellow1|port
0 840 120 221; 1 778 191 222; 2 666 310 221; 3 578 420 189; 4 626 573 171; 5 630 752 179; 5.6 632 846 180; 8 632 846 180
ORL|1|74|Orel||74||||||yellow2|port
0 1090 120 226; 1 1017 191 227; 2 885 310 235; 3 688 420 229; 4 590 563 196; 5 597 729 178; 5.6 600 816 180; 8 600 816 180
ANN|1|74|Zachatie Svyatoy Anny~Satschatije Swjatoi Anny||74||||||yellow1|port
0 790 60 217; 1 733 136 219; 2 629 260 216; 3 562 370 183; 4 614 531 168; 5 636 718 174; 5.6 646 816 180; 8 646 816 180
MIK|1|72|Arkhistratig Mikhail~Archistratig Michail||72||||||yellow2|port
0 910 190 224; 1 846 257 225; 2 730 370 227; 3 611 480 211; 4 596 590 181; 5 607 719 175; 5.6 612 786 180; 8 612 786 180
EMG|1|66|Emgeiten||66||||||yellow1|port
0 1050 190 228; 1 975 257 230; 2 839 370 235; 3 660 480 225; 4 620 590 183; 5 647 719 169; 5.6 658 786 180; 8 658 786 180
GER|1|frigate|Geroi||48||||||yellow1|port
0 730 110 216; 1 679 181 217; 2 587 300 210; 3 545 410 181; 4 584 535 166; 5 613 680 169; 5.6 626 756 180; 8 626 756 180
ARG|1|frigate|Argus||44||||||yellow2|port
0 1130 60 224; 1 1057 136 226; 2 925 260 236; 3 710 370 230; 4 626 509 190; 5 658 671 169; 5.6 672 756 180; 8 672 756 180`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  burnt:['Surrenders twice, is burnt by the British the next morning','Ergibt sich zweimal, am nächsten Morgen von den Briten verbrannt'],
  port:['Safe in Baltic Port, blockaded until October','Sicher in Baltischport, bis Oktober blockiert']
}

export default seaBattle({
  id:'vsevolod',title:['The loss of the Vsevolod','Der Verlust der Wsewolod'],colours:['#a81f2d','#2c6e49'],
  commands:['Hood','Khanykov'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['British','Briten'],['Russians','Russen']],
  phases:[
    ['04:30',['Far ahead of the Swedes','Den Schweden weit voraus'],['Russia, now allied with Napoleon, has invaded Finland, and Britain helps Sweden. A Swedish fleet is chasing the Russians across the Gulf of Finland, but it sails badly and many men have scurvy. Only the two British ships of the line keep up. One Russian, Vsevolod, has fallen behind.','Russland ist jetzt mit Napoleon verbündet und in Finnland eingefallen, Großbritannien hilft Schweden. Eine schwedische Flotte jagt die Russen über den Finnischen Meerbusen, doch sie segelt schlecht, und viele Männer haben Skorbut. Nur die beiden britischen Linienschiffe halten mit. Eine Russin, die Wsewolod, ist zurückgeblieben.']],
    ['05:30',['Passing twice','Zweimal vorbei'],['Implacable and Vsevolod cross each other’s bows, tack, meet again and fire as they pass. Martin turns each time and gets closer.','Implacable und Wsewolod kreuzen einander, wenden, begegnen sich wieder und feuern im Vorbeifahren. Martin dreht jedes Mal nach und kommt näher.']],
    ['07:20',['Half an hour','Eine halbe Stunde'],['Implacable lies alongside at pistol shot. Within half an hour Captain Rudnev’s ship is a wreck, with 48 dead and 80 wounded. She stops firing and strikes.','Die Implacable liegt auf Pistolenschussweite längsseits. In einer halben Stunde ist Kapitän Rudnews Schiff ein Wrack mit 48 Toten und 80 Verwundeten. Sie stellt das Feuer ein und ergibt sich.']],
    ['07:55',['The Russians turn back','Die Russen kehren um'],['Before Martin can take the prize, the whole Russian fleet bears down on him. Hood calls him back. A Russian frigate takes Vsevolod in tow.','Bevor Martin die Beute in Besitz nehmen kann, hält die ganze russische Flotte auf ihn zu. Hood ruft ihn zurück. Eine russische Fregatte nimmt die Wsewolod in Schlepp.']],
    ['12:00',['Outside the harbour','Vor dem Hafen'],['The British attack again, and the frigate lets go the tow. Khanykov takes nine ships of the line into Baltic Port, away from two. Vsevolod runs onto a shoal outside, comes off and anchors.','Die Briten greifen wieder an, die Fregatte wirft die Schleppleine los. Khanykow bringt neun Linienschiffe vor zweien in Baltischport in Sicherheit. Die Wsewolod läuft draußen auf eine Untiefe, kommt frei und ankert.']],
    ['17:00',['Boats from the harbour','Boote aus dem Hafen'],['The Russians send boats with a hundred fresh men to tow the crippled ship in. Hood sees it and sails straight for her.','Die Russen schicken Boote mit hundert frischen Männern, um das beschädigte Schiff hereinzuschleppen. Hood sieht es und segelt geradewegs darauf zu.']],
    ['20:00',['Lashed together','Aneinandergebunden'],['In the dusk Centaur scrapes past the bow of Vsevolod, every gun firing. Under musket fire Captain Webley and his men tie the Russian bowsprit to their own mizen rigging. Both sides try to board, in vain.','In der Dämmerung schrammt die Centaur am Bug der Wsewolod vorbei, jedes Geschütz feuert. Unter Musketenfeuer binden Kapitän Webley und seine Männer den russischen Bugspriet an ihre Besantakelage. Beide Seiten wollen entern, vergeblich.']],
    ['20:40',['The second surrender','Die zweite Übergabe'],['Implacable anchors and fires as well. Ten minutes later Vsevolod gives up for the second time. Centaur is aground herself, and Implacable has to pull her off. The Russian fleet does not dare to come out.','Die Implacable ankert und feuert ebenfalls. Zehn Minuten später gibt die Wsewolod zum zweiten Mal auf. Die Centaur sitzt selbst auf Grund, die Implacable muss sie freiziehen. Die russische Flotte wagt sich nicht heraus.']],
    [['27 Aug. 09:00','27. Aug. 09:00'],['Fire','Feuer'],['At six the British have set the prize on fire, and now she blows up. The Swedish fleet arrives during the day and closes the harbour until October.','Um sechs haben die Briten die Beute angezündet, nun explodiert sie. Im Lauf des Tages kommt die schwedische Flotte an und sperrt den Hafen bis Oktober.']]
  ],
  ships,fates,grapples:[[6.02,7.45,'CEN','VSE',-6,44,80]],fire:{VSE:[7.4,7.8]},blast:{VSE:7.87},
  guns:`.75 1.1 VSE IMP;.8 1.15 IMP VSE;1.5 1.75 IMP VSE;1.9 2.9 IMP VSE;1.9 2.75 VSE IMP;5.75 6.95 CEN VSE;5.85 6.9 VSE CEN;6.7 6.95 IMP VSE`,
  fights:[[.7,2.9,420,270,['Implacable against Vsevolod','Implacable gegen Wsewolod'],'IMP VSE'],[5.7,7,602,636,['Centaur lashes Vsevolod fast','Die Centaur hält die Wsewolod fest'],'CEN VSE IMP']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:14,wind:68,swell:70,moon:false,ensigns:['white','russian'],nations:[0,1],flags:{CEN:'blue'},ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-2,65,.5,1,.7],[1,5,78,.5,1,.6],[2,19,103,.45,1,.5],[3,24,111,.45,1,.45],[4,41,179,.4,.9,.4],[5,17,262,.4,.8,.45],[6,-9,301,.45,.7,.6],[7,-9,310,.45,.7,.6],[7.4,-9,20,.45,.7,.6],[7.7,8,84,.45,.7,.6],[8,30,126,.4,.7,.5]],
    shots:[[0,'VSE',760,220,12],[1,'IMP',460,220,9],[2,'VSE',420,230,9],[3,'VSE',420,210,11],[4,'VSE',420,330,11],[5,'VSE',360,340,10],[6,'VSE',330,100,10],[7,'VSE',360,60,9],[8,'VSE',620,330,9]],
    views:[[['Whole battle','Ganze Schlacht'],[580,420],7200,200,30],['VSE'],['IMP'],['CEN'],['BLA'],[['Entrance of the bay','Einfahrt der Bucht'],[600,640],1700,330,16]]
  },
  totals:[[['British','Briten'],['2 ships of the line','2 Linienschiffe'],['9 killed and 53 wounded, no ship lost','9 Tote und 53 Verwundete, kein Schiff verloren']],
    [['Russians','Russen'],['9 ships of the line, 5 large frigates and smaller ships','9 Linienschiffe, 5 große Fregatten und kleinere Schiffe'],['Vsevolod burnt, about 300 killed, wounded and missing in her','Wsewolod verbrannt, auf ihr rund 300 Tote, Verwundete und Vermisste']]],
  notes:[
    ['Times and the course of both fights follow Clowes and Anderson. The first fight was miles further out in the gulf and is moved towards the harbour here. All courses are reconstructed, the places of the other Russian ships are assumed.','Zeiten und Ablauf beider Gefechte folgen Clowes und Anderson. Das erste Gefecht lag viele Meilen weiter draußen im Meerbusen und ist hier an den Hafen herangerückt. Alle Kurse sind rekonstruiert, die Plätze der übrigen russischen Schiffe angenommen.'],
    ['The Swedish fleet, eleven ships of the line, was hours behind and is left out, as are most of the Russian frigates. The name of the frigate with the tow is not given. Russian losses in the second fight differ: 124 or 180.','Die schwedische Flotte mit elf Linienschiffen lag Stunden zurück und fehlt, ebenso die meisten russischen Fregatten. Der Name der schleppenden Fregatte wird nicht genannt. Die russischen Verluste im zweiten Gefecht weichen ab: 124 oder 180.'],
    ['Baltic Port is today’s Paldiski. The coast is that of today. 3D ships are typical of their rate, the colours of their sides are assumed.','Baltischport ist das heutige Paldiski. Die Küste ist die von heute. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft']]
})
