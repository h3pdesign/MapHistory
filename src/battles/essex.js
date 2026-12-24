import {seaBattle} from './build.js'
import ground from './essex-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
PHO|0|frigate|HMS Phoebe|Capt Hillyar|36|4|7||||yellow2|afloat
0 330 410 80; .5 352 404 90; 1 380 380 70; 1.5 522 384 95; 2 712 412 98; 2.6 960 440 95; 2.95 1036 478 90; 3.4 1044 476 92; 3.8 1020 440 340; 4 990 415 290; 4.3 985 400 60; 4.6 1060 420 110; 4.8 1092 462 180; 5.25 1096 452 180; 5.5 1110 420 20; 5.8 1104 392 330; 6 1080 392 270; 6.4 1066 396 240; 7 1056 388 240
CHB|0|corvette|HMS Cherub|Capt Tucker|28|1|3||||yellow1|afloat
0 280 390 85; .5 300 382 90; 1 330 362 80; 1.5 484 364 95; 2 676 392 98; 2.6 900 470 105; 2.95 996 520 120; 3.15 1006 526 130; 3.4 1000 490 20; 3.6 1012 462 60; 3.8 985 420 330; 4 950 395 290; 4.3 962 378 70; 4.62 1066 384 110; 4.88 1136 432 170; 5.2 1136 434 190; 5.45 1126 392 0; 5.8 1090 350 300; 6.2 1040 350 250; 7 1010 360 240
ESS|1|frigate|USS Essex|Capt Porter|46|58|66||mt.97|6.95|yellow1|prize
0 610 690 340; .4 546 570 335; .9 420 425 300; 1.05 396 412 330; 1.2 410 396 60; 1.6 560 420 95; 2 740 455 98; 2.5 960 515 105; 2.75 1035 532 160; 2.9 1050 532 180; 4.95 1050 530 180; 5.2 1058 505 40; 5.45 1078 470 30; 5.6 1096 468 70; 5.85 1122 486 120; 6 1128 488 60; 6.15 1126 478 0; 6.35 1118 466 200; 6.6 1112 458 220; 7 1096 440 240`

const fates={
  afloat:['Damaged, soon repaired','Beschädigt, bald ausgebessert'],
  prize:['Taken, brought to England. 31 more men drowned','Erobert, nach England gebracht. Weitere 31 Mann ertranken']
}

export default seaBattle({
  id:'essex',title:['Battle of Valparaíso','Gefecht von Valparaíso'],colours:['#a81f2d','#2459a8'],
  commands:['Hillyar','Porter'],
  plan:{height:800,drawn:true,coast:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    [['About 15:00','Gegen 15:00'],['The cable breaks','Das Ankertau reißt'],['Porter has caught half the British whaling fleet in the Pacific. For six weeks Hillyar has shut him up in the neutral port of Valparaíso. Now a southerly gale breaks a cable of Essex, and Porter tries to run past the British into the open sea.','Porter hat im Pazifik die halbe britische Walfangflotte erbeutet. Seit sechs Wochen hält Hillyar ihn im neutralen Hafen Valparaíso fest. Nun zerreißt ein Südsturm ein Ankertau der Essex, und Porter will an den Briten vorbei auf See.']],
    [['About 15:20','Gegen 15:20'],['The squall at the point','Die Bö an der Landspitze'],['He has almost rounded the last point when a squall takes the main topmast over the side with the men on it. Essex has to turn back.','Er hat die letzte Landspitze fast umrundet, da reißt eine Bö die Großmarsstenge samt den Männern darauf über Bord. Die Essex muss umkehren.']],
    [['About 15:45','Gegen 15:45'],['No way back to the harbour','Kein Weg zurück in den Hafen'],['Crippled, she cannot work back against the wind. Porter crosses the bay and anchors close to the shore, in Chilean waters. He hopes that Hillyar will respect them. Phoebe and Cherub follow, covered with flags.','Beschädigt kommt sie gegen den Wind nicht mehr an. Porter quert die Bucht und ankert dicht am Ufer, in chilenischen Gewässern. Er hofft, dass Hillyar sie achtet. Phoebe und Cherub folgen, über und über beflaggt.']],
    ['16:00',['Under her stern','Hinter ihrem Heck'],['Phoebe lies behind the stern of Essex, Cherub off her bow. Porter carries almost only short carronades. He drags three long 12-pounders to the stern windows and hits so well that both British ships draw off after half an hour.','Die Phoebe liegt hinter dem Heck der Essex, die Cherub vor ihrem Bug. Porter hat fast nur kurze Karronaden. Er schleppt drei lange 12-Pfünder an die Heckfenster und trifft so gut, dass beide Briten nach einer halben Stunde abdrehen.']],
    ['16:30',['A short break','Eine kurze Pause'],['The British mend their rigging out of range. Then they come back and choose a place where none of the American guns can reach them.','Die Briten flicken außer Reichweite ihre Takelage. Dann kommen sie zurück und wählen einen Platz, den keine amerikanische Kanone erreicht.']],
    ['17:20',['Porter attacks','Porter greift an'],['Porter cuts his cable and drives down on his enemies with one jib and torn sails. For a few minutes his carronades can hit. Cherub leaves the fight in haste, Phoebe keeps her distance and goes on firing her long guns.','Porter kappt das Tau und treibt mit einem Klüver und zerfetzten Segeln auf die Gegner zu. Einige Minuten lang treffen seine Karronaden. Die Cherub zieht sich hastig zurück, die Phoebe hält Abstand und feuert mit ihren langen Kanonen weiter.']],
    ['17:50',['The wind turns','Der Wind dreht'],['He wants to run ashore and burn his ship, but close to the rocks the wind shifts and pushes her off again. The last anchor holds for a while, then its hawser parts. Fire breaks out below.','Er will das Schiff auf Land setzen und verbrennen, doch dicht vor den Felsen dreht der Wind und drückt es wieder hinaus. Der letzte Anker hält eine Weile, dann reißt die Trosse. Unter Deck bricht Feuer aus.']],
    ['18:20',['76 unhurt men','76 unverletzte Männer'],['Porter strikes. Of 255 men 155 are dead, drowned or wounded. Among the survivors is a midshipman of twelve, David Farragut. Fifty years later he will be the first admiral of the United States.','Porter gibt auf. Von 255 Männern sind 155 tot, ertrunken oder verwundet. Unter den Überlebenden ist ein zwölfjähriger Seekadett, David Farragut. Fünfzig Jahre später wird er der erste Admiral der Vereinigten Staaten.']]
  ],
  ships,fates,grapples:[],fire:{ESS:[6.3,7]},
  guns:`2.98 3.75 PHO ESS;2.98 3.4 CHB ESS;3.1 3.8 ESS PHO;4.8 5.4 PHO ESS;4.85 5.4 CHB ESS;5.25 5.6 ESS PHO;5.3 5.5 ESS CHB;5.6 6.9 PHO ESS;5.8 6.9 CHB ESS;6.35 6.5 ESS PHO`,
  fights:[[2.95,3.9,1040,505,['First attack','Erster Angriff'],'PHO CHB ESS'],[4.8,6.95,1100,450,['Out of her reach','Außer Reichweite'],'PHO CHB ESS']],
  places:[[640,730,['Neutral port','Neutraler Hafen']]],
  sea:{
    printed:0,keep:[[0,0,1200,800]],
    metres:8,wind:180,swell:190,anchored:true,ensigns:['white','usa'],nations:[0,1],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,35,302,.45,1,.3],[.9,32,299,.85,1.2,.7],[1.2,30,297,.8,1.1,.6],[2,26,293,.5,.8,.4],[3,24,291,.4,.6,.35],[4,19,287,.4,.5,.4],[5,11,281,.4,.4,.45],[6,4,276,.4,.35,.5],[7,1,273,.4,.35,.5]],
    shots:[[0,'ESS',700,200,11],[1,'ESS',380,20,9],[2,'ESS',520,330,10],[3,'ESS',420,310,10],[4,'ESS',360,330,9],[5,'ESS',360,250,9],[6,'ESS',360,300,9],[7,'ESS',300,320,9]],
    views:[[['Bay of Valparaíso','Bucht von Valparaíso'],[720,520],6400,0,30],['PHO'],['CHB'],['ESS'],[['The anchorage','Der Ankerplatz'],[1060,490],1500,310,16]]
  },
  totals:[
    [['British','Briten'],['1 frigate and a sloop','1 Fregatte und eine Korvette'],['5 killed and 10 wounded','5 Tote und 10 Verwundete']],
    [['Americans','Amerikaner'],['1 frigate with 255 men','1 Fregatte mit 255 Mann'],['58 killed, 31 drowned and 66 wounded, the ship taken','58 Tote, 31 Ertrunkene und 66 Verwundete, das Schiff erobert']]
  ],
  notes:[
    ['The fight from 16:00 on follows Roosevelt. The times before that are estimated, the courses are reconstructed. Roosevelt places the anchorage three miles from the town and half a mile from a battery of one gun; the exact cove is assumed.','Das Gefecht ab 16:00 folgt Roosevelt. Die Zeiten davor sind geschätzt, die Kurse rekonstruiert. Roosevelt legt den Ankerplatz drei Meilen von der Stadt und eine halbe Meile von einer Batterie mit einer Kanone entfernt; die genaue Bucht ist angenommen.'],
    ['The tender Essex Junior stayed in the port and is not shown. The coast is that of today, without the modern harbour.','Das Begleitschiff Essex Junior blieb im Hafen und ist nicht gezeigt. Die Küste ist die heutige, ohne den modernen Hafen.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 2','https://archive.org/details/navalwarof1812or02roosrich'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
