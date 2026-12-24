import {seaBattle} from './build.js'
import ground from './pirano-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
VIC|0|74|HMS Victorious|Capt Talbot|74|27|99||||yellow2|damaged
0 40 452 80; 1 206 424 82; 1.6 316 414 84; 2 366 408 97; 3 484 434 105; 4 596 470 108; 5 646 488 112; 5.88 664 497 117; 6 664 497 117
WEA|0|brig|HMS Weazel|Commander Andrew|18|0|0||||black|afloat
0 30 420 85; .5 130 412 83; 1 262 390 80; 1.6 336 374 78; 2 372 366 69; 2.5 450 330 69; 3 540 300 86; 3.4 610 320 150; 3.8 660 380 146; 4 684 430 200; 4.4 670 470 240; 4.7 660 512 120; 5 690 508 30; 5.4 696 470 340; 5.88 694 460 350; 6 694 460 350
RIV|1|74|Rivoli|Commodore Barré|74|||400|z4.95|5.95|yellow2|prize
0 160 410 83; 1 334 390 86; 2 384 394 100; 3 498 418 104; 4 612 452 108; 5 660 470 112; 5.88 676 478 117; 6 676 478 117
MER|2|brig|Mercure||18|||80|||black|blown
0 110 416 85; 1 272 402 83; 1.7 340 387 78; 2 362 383 80
IEN|2|brig|Iéna||18||||||black|escaped
0 200 388 79; 1 340 360 77; 1.6 390 344 66; 2 430 320 64; 3 620 230 67; 4 830 150 70; 5 1010 90 73; 5.88 1110 62 74; 6 1110 62 74
MAM|1|brig|Mamelouck||10||||||black|escaped
0 230 366 78; 1 370 336 72; 2 470 290 66; 3 670 200 68; 4 890 120 70; 5 1060 60 72; 5.88 1150 34 74; 6 1150 34 74
GBA|1|schooner|Gunboat A~Kanonenboot A||2||||||black|escaped
0 250 398 82; 1 402 376 78; 2 520 340 74; 3 740 280 74; 4 950 220 74; 5 1100 180 76; 5.88 1170 164 77; 6 1170 164 77
GBB|1|schooner|Gunboat B~Kanonenboot B||2||||||black|escaped
0 276 380 80; 1 430 352 76; 2 556 312 73; 3 780 246 73; 4 1000 180 73; 5 1130 140 72; 5.88 1180 122 70; 6 1180 122 70`

const fates={
  damaged:['Hull and rigging badly hit','An Rumpf und Takelage schwer getroffen'],
  afloat:['Not one man hurt','Kein einziger Mann verletzt'],
  prize:['Taken, loses her other masts the next days, becomes the British Rivoli','Erobert, verliert in den nächsten Tagen die übrigen Masten, wird zur britischen Rivoli'],
  blown:['Blows up. Three men are saved','Explodiert. Drei Mann werden gerettet'],
  escaped:['Escapes','Entkommt']
}

export default seaBattle({
  id:'pirano',title:['Battle of Pirano','Gefecht von Pirano'],colours:['#a81f2d','#2459a8','#3b7a57'],
  commands:['Talbot','Barré'],
  plan:{height:840,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen'],['Italians','Italiener']],
  phases:[
    ['02:30',['Out of the fog','Aus dem Nebel'],['Rivoli, just built in Venice, is to give Napoleon command of the Adriatic again. Barré has slipped out in thick fog for Pola, with a crew that met a few days ago. But the fog lifts, and Victorious has been following all evening.','Die Rivoli, gerade in Venedig gebaut, soll Napoleon die Herrschaft über die Adria zurückgeben. Barré ist bei dichtem Nebel Richtung Pola ausgelaufen, mit einer Besatzung, die sich seit wenigen Tagen kennt. Doch der Nebel hebt sich, und die Victorious folgt ihm seit dem Abend.']],
    ['04:15',['The brigs begin','Die Briggs beginnen'],['Talbot sends the little Weazel ahead to deal with the last ship. She attacks the brig Mercure from close by, while Iéna fires at her from further off.','Talbot schickt die kleine Weazel voraus, sie soll das letzte Schiff übernehmen. Sie greift die Brigg Mercure aus nächster Nähe an, während die Iéna aus größerer Entfernung auf sie feuert.']],
    ['04:35',['Mercure blows up','Die Mercure explodiert'],['A flash lights up the sea, and Mercure is gone. Weazel lowers her boats and finds three men alive. The other small ships scatter. Victorious closes with Rivoli.','Ein Blitz erhellt das Meer, und die Mercure ist verschwunden. Die Weazel setzt Boote aus und findet drei Überlebende. Die übrigen kleinen Schiffe laufen auseinander. Die Victorious erreicht die Rivoli.']],
    ['06:00',['A duel in the mist','Ein Duell im Dunst'],['For three hours the two ships fight side by side, now and then hidden from each other by smoke and fog. A splinter blinds Talbot, and Lieutenant Peake takes over.','Drei Stunden kämpfen die beiden Schiffe Seite an Seite, zeitweise durch Rauch und Nebel voreinander verborgen. Ein Splitter blendet Talbot, Leutnant Peake übernimmt.']],
    ['08:00',['Weazel comes back','Die Weazel kehrt zurück'],['Rivoli can no longer steer and wants to reach Trieste. The coast of Istria is close. Peake calls Weazel back, and she sails across the bows of the big ship and fires along her decks.','Die Rivoli lässt sich nicht mehr steuern und will nach Triest. Die Küste Istriens ist nah. Peake ruft die Weazel zurück, und sie segelt vor dem Bug des großen Schiffs vorbei und feuert durch seine Decks.']],
    ['08:45',['Two guns burst','Zwei Kanonen platzen'],['The mizen mast falls. Almost at the same moment two heavy guns burst on Rivoli’s lower deck and kill or wound sixty men.','Der Besanmast fällt. Fast im selben Augenblick platzen im Unterdeck der Rivoli zwei schwere Geschütze und töten oder verwunden sechzig Mann.']],
    ['09:00',['Every second man','Jeder zweite Mann'],['Barré surrenders. About 400 of his 810 men are dead or wounded. It is the last big ship duel of the Adriatic war, and France sends no more ships of the line out from Venice.','Barré ergibt sich. Etwa 400 seiner 810 Männer sind tot oder verwundet. Es ist das letzte große Schiffsduell des Kriegs in der Adria, danach schickt Frankreich kein Linienschiff mehr aus Venedig hinaus.']]
  ],
  ships,fates,grapples:[],fire:{MER:[1.85,1.95]},blast:{MER:1.97},
  guns:`.95 1.95 WEA MER;1 1.95 MER WEA;1.1 1.8 IEN WEA;1.9 5.85 VIC RIV;1.9 5.8 RIV VIC;3.95 5.2 WEA RIV`,
  fights:[[.9,1.97,310,390,['Weazel against Mercure','Weazel gegen Mercure'],'WEA MER IEN'],[1.9,5.95,560,448,['Victorious against Rivoli','Victorious gegen Rivoli'],'VIC RIV WEA']],
  sea:{
    printed:0,keep:[[0,0,1200,840]],
    metres:12,wind:225,swell:220,ensigns:['white','french','italy'],nations:[0,1,1],approach:[-1,0],flight:[1.9,9],ground,lanterns:true,
    // The moon sets shortly before the fight.
    moon:[[0,10,286],[1,-6,305],[2,-9,309],[6,-26,9]],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-14,51,.5,.6,1.1],[1,-14,76,.55,.6,1.2],[2,-14,80,.55,.6,1.3],[3,-9,95,.55,.6,1.5],[3.6,0,106,.55,.6,1.3],[4,10,117,.5,.6,1],[5,17,126,.45,.6,.8],[6,19,129,.45,.6,.7]],
    shots:[[0,'RIV',620,230,10],[1,'WEA',360,200,9],[2,'RIV',420,220,9],[3,'RIV',400,180,9],[4,'RIV',420,330,9],[5,'RIV',400,30,9],[6,'RIV',460,340,9]],
    views:[[['Whole battle','Ganze Schlacht'],[560,400],6200,330,28],['VIC'],['WEA'],['RIV'],['IEN'],[['Off Salvore','Vor Salvore'],[690,520],1600,340,16]]
  },
  totals:[[['British','Briten'],['1 ship of the line and a brig','1 Linienschiff und eine Brigg'],['27 killed and 99 wounded, no ship lost','27 Tote und 99 Verwundete, kein Schiff verloren']],
    [['French and Italians','Franzosen und Italiener'],['1 ship of the line, 3 brigs and 2 gunboats','1 Linienschiff, 3 Briggs und 2 Kanonenboote'],['Rivoli taken with about 400 killed and wounded, Mercure blown up with almost all her men','Rivoli mit etwa 400 Toten und Verwundeten erobert, Mercure mit fast allen Männern explodiert']]],
  notes:[
    ['Times follow Clowes and the account in Wikipedia; for the explosion they differ by twenty minutes. The ships ran towards the Istrian coast; the exact courses, the end off Salvore and the wind are reconstructed.','Die Zeiten folgen Clowes und der Darstellung in Wikipedia; bei der Explosion weichen sie um zwanzig Minuten ab. Die Schiffe liefen auf die Küste Istriens zu; die genauen Kurse, das Ende vor Salvore und der Wind sind rekonstruiert.'],
    ['How many men died in Mercure is not known, 80 is an estimate. Mercure and Iéna belonged to the navy of Napoleon’s Kingdom of Italy.','Wie viele Männer auf der Mercure starben, ist nicht bekannt, 80 ist eine Schätzung. Mercure und Iéna gehörten zur Marine von Napoleons Königreich Italien.'],
    ['Fog and night are shown thinner and lighter than they were. The coast is that of today. 3D ships are typical of their rate, the colours of their sides are assumed.','Nebel und Nacht sind dünner und heller gezeigt, als sie waren. Die Küste ist die von heute. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Battle of Pirano','https://en.wikipedia.org/wiki/Battle_of_Pirano']]
})
