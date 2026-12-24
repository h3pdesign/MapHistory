import {seaBattle} from './build.js'
import ground,{shoals} from './grandport-ground.js'

// The format of a ship is described in trafalgar.js. Ships that arrive later wait at the edge of the chart.
const ships=`
NER|0|frigate|HMS Nereide|Capt Willoughby|36|92|137||m8.6 z8.72|8.2|yellow1|wreck
0 984 380 120; 2.4 984 380 120; 3 934 420 120; 3.8 926 420 120; 4 918 418 290; 4.5 720 368 283; 5 560 344 275; 5.25 482 344 290; 5.45 454 346 350; 6.5 454 346 350; 6.8 450 348 95; 8 444 350 90; 11 442 350 90
SIR|0|frigate|HMS Sirius|Capt Pym|36|0|0||||yellow1|burnt
0 1172 600 300; 2 1172 600 300; 2.45 1086 500 300; 3 905 464 285; 3.35 905 464 285; 3.7 950 432 290; 4 940 436 290; 4.5 790 402 282; 5 644 391 282; 11 644 391 282
MAG|0|frigate|HMS Magicienne|Capt Curtis|36|8|20||||yellow1|burnt
0 1186 655 300; 2.6 1186 655 300; 3.15 1098 510 298; 3.65 982 450 292; 4 976 447 290; 4.6 790 372 285; 5 640 330 290; 5.35 520 282 285; 5.5 484 268 280; 11 484 268 280
IPH|0|frigate|HMS Iphigenia|Capt Lambert|36|5|13||||yellow1|surrender
0 1178 710 300; 2.7 1178 710 300; 3.35 1102 516 298; 3.8 1024 474 292; 4 1014 470 290; 4.6 850 392 288; 5 706 320 288; 5.4 540 236 285; 5.65 460 214 250; 5.85 440 240 350; 8 440 240 350; 8.4 520 226 80; 9 590 340 130; 10 690 420 110; 10.6 880 425 95; 11 966 424 95
PAS|0|fort|Fort on Île de la Passe~Fort auf der Île de la Passe||12||||||black|passe
0 1047 429 60
BEL|1|frigate|Bellone|Commodore Duperré|40|13|35||||yellow2|refloated
0 1160 590 315; .6 1080 498 300; 1 990 430 292; 1.5 810 386 285; 2 620 346 285; 2.4 478 330 290; 2.7 430 338 350; 6.55 425 338 350; 6.85 396 344 320; 7 390 346 345; 11 390 346 345
MIN|1|frigate|Minerve|Commander Bouvet|40|15|42||||yellow1|refloated
0 1108 520 300; .5 1000 432 292; 1 800 384 285; 1.5 610 340 285; 2 470 262 300; 2.3 428 246 350; 6.4 425 246 350; 6.7 400 280 215; 7 376 322 200; 11 376 322 200
VIC|1|brig|Victor|Commander Morice|16|4|1||||black|refloated
0 1040 462 292; .4 950 416 290; .7 900 402 285; 1.2 690 366 283; 1.7 490 372 285; 2 452 386 350; 6.8 447 385 350; 7.2 408 380 300; 7.4 396 378 330; 11 396 378 330
CEY|1|frigate|Ceylon|Lieut Moulac|26|4|19||||yellow1|refloated
0 1136 552 305; .55 1034 462 296; 1 894 402 287; 1.5 710 358 285; 2 530 318 285; 2.4 432 284 320; 2.6 418 292 350; 6.15 417 292 350; 6.5 384 286 260; 7 366 290 250; 11 366 290 250
VEN|1|frigate|Vénus|Commodore Hamelin|40||||||yellow1|late
0 1190 752 315; 10.2 1190 752 315; 11 1146 540 310
AST|1|frigate|Astrée|Capt Le Marant|40||||||yellow2|late
0 1160 778 315; 10.2 1160 778 315; 11 1180 610 310
MAN|1|frigate|Manche|Capt Dornal de Guy|40||||||yellow1|late
0 1128 750 315; 10.2 1128 750 315; 11 1158 690 310
ENT|1|brig|Entreprenant||14||||||black|late
0 1096 782 315; 10 1096 782 315; 11 1104 562 305`

const fates={
  wreck:['Shot to pieces with 229 men killed or wounded and taken','Zerschossen, 229 Mann tot oder verwundet, erobert'],
  burnt:['Stuck on a reef, burnt by her own crew','Sitzt auf einem Riff fest, von der eigenen Besatzung verbrannt'],
  surrender:['Surrenders to Hamelin on 28 August','Ergibt sich am 28. August Hamelin'],
  passe:['Held by the British since 13 August, given up on 28 August','Seit 13. August in britischer Hand, am 28. August übergeben'],
  refloated:['Runs ashore and is refloated','Läuft auf Grund und kommt wieder frei'],
  late:['Arrives when the battle is over','Trifft ein, als die Schlacht vorbei ist']
}

export default seaBattle({
  id:'grandport',title:['Battle of Grand Port','Seeschlacht von Grand Port'],colours:['#a81f2d','#2459a8'],
  commands:['Pym','Duperré'],
  plan:{height:800,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    [['20 Aug. 13:40','20. Aug. 13:40'],['The trap','Die Falle'],['Mauritius is the last French base in the Indian Ocean. The British have secretly taken the little fort on Île de la Passe, which guards the only channel through the reef. Willoughby waits there with Nereide under a French flag. Duperré comes home from a cruise and sails in.','Mauritius ist der letzte französische Stützpunkt im Indischen Ozean. Die Briten haben heimlich das kleine Fort auf der Île de la Passe erobert, das die einzige Durchfahrt im Riff bewacht. Willoughby wartet dort mit der Nereide unter französischer Flagge. Duperré kommt von einer Kreuzfahrt zurück und läuft ein.']],
    ['14:45',['Bellone forces her way in','Die Bellone bricht durch'],['Willoughby shows his real flag and fires. But an explosion in the fort puts guns and men out of action, and the French get past. Bellone is the last to run through the channel, exchanging broadsides with Nereide.','Willoughby zeigt seine wahre Flagge und feuert. Doch eine Explosion im Fort setzt Geschütze und Männer außer Gefecht, und die Franzosen kommen vorbei. Als letzte läuft die Bellone durch die Enge und wechselt Breitseiten mit der Nereide.']],
    ['16:00',['Safe behind the reefs','Sicher hinter den Riffen'],['Duperré anchors off Grand Port and forms his ships into a crescent whose ends are covered by reefs. Willoughby calls for help. He could leave, but stays.','Duperré ankert vor Grand Port und legt seine Schiffe in einen Halbkreis, dessen Enden Riffe decken. Willoughby ruft Hilfe. Er könnte fort, doch er bleibt.']],
    [['22 Aug. 14:40','22. Aug. 14:40'],['Sirius on the shoal','Die Sirius auf der Untiefe'],['Pym arrives with Sirius and goes in at once, without a pilot. Within minutes he is aground. It takes until the next morning to get her off.','Pym kommt mit der Sirius an und läuft sofort ein, ohne Lotsen. Nach wenigen Minuten sitzt er fest. Erst am nächsten Morgen kommt das Schiff wieder frei.']],
    [['23 Aug. 16:40','23. Aug. 16:40'],['Four frigates go in','Vier Fregatten laufen ein'],['Magicienne and Iphigenia have joined. All four sail for the French line one behind the other, Nereide in front, because only she has a pilot who knows the reefs.','Magicienne und Iphigenia sind dazugekommen. Zu viert segeln sie hintereinander auf die französische Linie zu, die Nereide voran, denn nur sie hat einen Lotsen, der die Riffe kennt.']],
    ['17:15',['Stuck again','Wieder fest'],['Sirius runs on a coral rock, out of range. Soon Magicienne is stuck too, and only three of her guns can reach the enemy.','Die Sirius läuft auf einen Korallenfelsen, außer Schussweite. Bald sitzt auch die Magicienne fest, nur drei ihrer Kanonen erreichen den Gegner.']],
    ['18:15',['Nereide against Bellone','Nereide gegen Bellone'],['Iphigenia lies at pistol shot from Minerve. Willoughby takes the place meant for Sirius and fights the much stronger Bellone. The prize Ceylon hauls down her flag, but then sets sail and runs ashore.','Die Iphigenia liegt auf Pistolenschussweite vor der Minerve. Willoughby nimmt den Platz ein, der für die Sirius gedacht war, und kämpft gegen die viel stärkere Bellone. Die Prise Ceylon streicht die Flagge, setzt dann aber Segel und läuft auf den Strand.']],
    ['19:00',['The French ashore','Die Franzosen auf dem Strand'],['Minerve has lost her cable, drifts into Bellone, and all the French ships end up on the shallows. Bellone still lies with her broadside to the enemy. A shot cuts Nereide’s mooring, she swings round, and the French guns rake her from the stern.','Der Minerve ist das Ankertau zerschossen, sie treibt gegen die Bellone, und alle französischen Schiffe landen auf dem Flach. Die Bellone zeigt dem Gegner noch immer die Breitseite. Ein Schuss kappt die Vertäuung der Nereide, sie schwingt herum, und die Franzosen beschießen sie vom Heck her.']],
    ['22:00',['Nereide falls silent','Die Nereide verstummt'],['Of 281 people on board 229 are dead or wounded. Willoughby has lost an eye. He sends word that he has surrendered, but the French go on firing in the dark until the mizen mast with the last flag is cut away.','Von 281 Menschen an Bord sind 229 tot oder verwundet. Willoughby hat ein Auge verloren. Er lässt melden, dass er sich ergeben hat, doch die Franzosen feuern im Dunkeln weiter, bis der Besanmast mit der letzten Flagge gekappt ist.']],
    [['24 Aug. 23:30','24. Aug. 23:30'],['Magicienne blows up','Die Magicienne explodiert'],['Magicienne cannot be saved. Her crew sets her on fire and leaves her. Iphigenia drags herself towards the open sea by her anchors, against the wind.','Die Magicienne ist nicht zu retten. Ihre Besatzung steckt sie in Brand und verlässt sie. Die Iphigenia zieht sich an ihren Ankern gegen den Wind Richtung offenes Meer.']],
    [['25 Aug. 11:00','25. Aug. 11:00'],['Sirius blows up','Die Sirius explodiert'],['Sirius does not come off the rock and is burnt as well. Both crews are crowded into Iphigenia and the little fort.','Die Sirius kommt nicht vom Felsen frei und wird ebenfalls verbrannt. Beide Besatzungen drängen sich auf der Iphigenia und im kleinen Fort.']],
    [['28 Aug.','28. Aug.'],['The last frigate','Die letzte Fregatte'],['Three fresh frigates under Hamelin close the channel from outside. Lambert, almost out of ammunition, gives up Iphigenia and the island. It is the greatest French success at sea in the Napoleonic Wars, but in December Britain takes Mauritius.','Drei frische Fregatten unter Hamelin versperren die Durchfahrt von außen. Lambert, fast ohne Munition, übergibt die Iphigenia und die Insel. Es ist der größte französische Erfolg zur See in den Napoleonischen Kriegen, doch im Dezember erobert Großbritannien Mauritius.']]
  ],
  ships,fates,grapples:[],
  guns:`.15 .6 NER VIC;.3 .7 NER MIN;.35 .75 MIN PAS;.3 1.2 PAS CEY;.8 1.3 NER BEL;.85 1.3 BEL NER;.7 1.2 PAS BEL
5.45 8.1 NER BEL;5.4 8.7 BEL NER;5.55 6.9 VIC NER;5.6 6.2 MAG CEY;5.8 6.5 IPH MIN;5.75 6.4 MIN IPH;5.8 6.2 CEY MAG;5.9 6.2 IPH CEY`,
  fire:{MAG:[8.6,9],SIR:[9.6,10]},blast:{MAG:9.03,SIR:10.03},
  fights:[[.2,1.3,985,410,['Past Île de la Passe','Vorbei an der Île de la Passe'],'NER PAS BEL MIN'],[5.45,8.7,438,342,['Nereide and Bellone','Nereide und Bellone'],'NER BEL VIC'],[5.7,6.6,434,242,['Iphigenia and Minerve','Iphigenia und Minerve'],'IPH MIN']],
  sea:{
    printed:0,keep:[[0,0,1200,800]],
    metres:7,wind:135,swell:130,anchored:true,moon:false,ensigns:['white','french'],nations:[0,1],ground,shoals,
    towns:[{at:[[222,84],[250,86],[262,106],[240,112],[220,104]],step:32},{at:[[92,476],[118,470],[128,500],[100,512],[84,498]],step:32}],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,50,325,.35,.5,.35],[1,38,305,.35,.5,.35],[2,23,293,.35,.45,.35],[3,39,306,.38,.45,.35],[4,14,288,.4,.4,.35],[5,6,284,.4,.4,.35],[6,-7,280,.42,.4,.35],[7,-13,276,.42,.4,.35],[8,-14,262,.5,.4,.35],[9,-14,200,.4,.45,.35],[9.6,-10,80,.4,.45,.35],[10,55,26,.35,.5,.35],[11,45,46,.35,.5,.35]],
    shots:[[0,'VIC',420,320,10],[1,'BEL',420,330,10],[2,'BEL',420,290,10],[3,'SIR',420,290,10],[4,'NER',480,290,11],[5,'SIR',420,300,10],[6,'NER',360,300,10],[7,'NER',380,290,10],[8,'NER',360,310,9],[9,'MAG',560,290,9],[10,'SIR',560,300,10],[11,'IPH',420,100,10]],
    views:[[['Whole battle','Ganze Schlacht'],[620,390],3600,300,28],['NER'],['SIR'],['MAG'],['IPH'],['BEL'],['MIN']]
  },
  totals:[[['British','Briten'],['4 frigates and the fort on Île de la Passe','4 Fregatten und das Fort auf der Île de la Passe'],['105 killed and 170 wounded, all 4 frigates lost','105 Tote und 170 Verwundete, alle 4 Fregatten verloren']],
    [['French','Franzosen'],['2 frigates, a corvette and a captured East Indiaman, later 3 more frigates and a brig','2 Fregatten, eine Korvette und ein erbeuteter Ostindienfahrer, später 3 weitere Fregatten und eine Brigg'],['About 37 killed and 112 wounded, no ship lost','Etwa 37 Tote und 112 Verwundete, kein Schiff verloren']]],
  notes:[
    ['Times, the order of the ships and who fought whom follow Clowes. The coast is that of today. No chart of the time was found, so the reefs, the channel and the places where ships lay or ran aground are drawn from the written account and only roughly right.','Zeiten, Reihenfolge der Schiffe und wer gegen wen kämpfte folgen Clowes. Die Küste ist die von heute. Eine Karte der Zeit wurde nicht gefunden, darum sind Riffe, Fahrwasser und die Stellen, an denen Schiffe lagen oder festsaßen, nach dem Bericht gezeichnet und nur ungefähr richtig.'],
    ['Ships that joined later wait at the lower right edge of the chart until their time comes. The prize Windham, which escaped to the west, and the small British brig Staunch are left out. Ceylon, an armed merchant ship, is drawn as a frigate.','Schiffe, die erst später dazukamen, warten am rechten unteren Rand der Karte auf ihren Einsatz. Die Prise Windham, die nach Westen entkam, und die kleine britische Brigg Staunch fehlen. Die Ceylon, ein bewaffnetes Handelsschiff, ist als Fregatte gezeichnet.'],
    ['The nights had no moon until after midnight and are shown lighter than they were. Losses of the French ships are from the list in Wikipedia after James and Macmillan. Houses are invented, the British ensign and the colours of the ships’ sides are assumed.','In den Nächten schien bis nach Mitternacht kein Mond, sie sind heller gezeigt, als sie waren. Die Verluste der französischen Schiffe stammen aus der Liste bei Wikipedia nach James und Macmillan. Die Häuser sind erfunden, die britische Flagge am Heck und die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Wikipedia: Battle of Grand Port','https://en.wikipedia.org/wiki/Battle_of_Grand_Port']]
})
