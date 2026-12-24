import {seaBattle} from './build.js'
import ground from './audierne-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
IND|0|frigate|HMS Indefatigable|Capt Pellew|44|0|19||||yellow1|escapes
0 230 610 300; .5 170 585 305; .85 118 556 330; 1.1 110 530 40; 1.4 140 518 85; 2 236 520 95; 2.5 322 520 97; 3 418 516 96; 3.35 462 500 70; 3.65 500 486 105; 4 512 502 130; 4.5 560 514 100; 5 638 516 100; 5.3 676 536 150; 5.7 678 584 195; 6 660 620 200; 7 590 690 215; 8 520 726 230; 9 500 740 230
AMA|0|frigate|HMS Amazon|Capt Reynolds|36|3|15||||yellow1|wrecked
0 36 740 60; 1 78 640 40; 1.5 128 584 48; 2 206 538 62; 2.4 290 500 75; 3 420 462 92; 3.35 466 470 125; 3.7 500 476 90; 4 506 458 80; 4.5 566 462 96; 5 634 458 98; 5.3 660 430 20; 5.6 640 366 340; 6 600 288 330; 6.3 588 262 330; 9 588 262 330
DRO|1|74|Droits de l’Homme|Commodore Lacrosse|74|103|150||ft.04 mt.05 z4.02 f5.5 b5.52 m7.15||yellow2|wrecked2
0 80 530 100; 1 146 522 97; 2 252 506 98; 3 368 494 98; 4 480 486 98; 5 604 488 98; 5.4 656 494 110; 5.7 696 488 95; 6 734 472 75; 6.5 778 450 60; 7 814 430 50; 7.2 818 428 40; 9 818 428 40
ARR|1|brig|Arrogante||14||||||black|rescue
0 724 700 20; 8 724 700 20; 8.45 752 570 12; 8.88 784 424 15; 9 784 422 15
AIG|1|schooner|Aiguille||10||||||black|rescue
0 690 676 25; 8.03 690 676 25; 8.45 724 566 20; 8.88 752 452 18; 9 752 450 18`

const fates={
  escapes:['Works out of the bay with four feet of water in her hold','Kreuzt mit mehr als einem Meter Wasser im Rumpf aus der Bucht'],
  wrecked:['Runs aground. All but six men reach the shore as prisoners','Läuft auf Grund. Bis auf sechs Mann erreichen alle als Gefangene das Ufer'],
  wrecked2:['Breaks up on a sandbank','Zerbricht auf einer Sandbank'],
  rescue:['Takes off the last survivors on 17 and 18 January','Birgt am 17. und 18. Januar die letzten Überlebenden']
}

export default seaBattle({
  id:'audierne',title:['The wreck of the Droits de l’Homme','Der Untergang der Droits de l’Homme'],colours:['#a81f2d','#2459a8'],
  commands:['Pellew','Lacrosse'],
  plan:{height:760,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['16:15',['The topmasts go','Die Stengen brechen'],['The French landing in Ireland has failed in the winter storms. Droits de l’Homme is on her way home with more than 1,300 men, over half of them soldiers. Two British frigates block her way. In a squall she loses her fore and main topmasts.','Die französische Landung in Irland ist in den Winterstürmen gescheitert. Die Droits de l’Homme ist mit über 1.300 Menschen auf dem Heimweg, mehr als die Hälfte Soldaten. Zwei britische Fregatten versperren ihr den Weg. In einer Bö verliert sie Vor- und Großmarsstenge.']],
    ['17:30',['A frigate attacks a ship of the line','Eine Fregatte greift ein Linienschiff an'],['Pellew brings Indefatigable up under the enemy’s stern. In this sea Lacrosse cannot open his lower gun ports, or the ship would fill. So he fights with half his guns, and his ship rolls heavily without her topmasts.','Pellew führt die Indefatigable unter das Heck des Gegners. Bei diesem Seegang kann Lacrosse die unteren Stückpforten nicht öffnen, sonst liefe das Schiff voll. Er kämpft also mit der Hälfte der Geschütze, und ohne Stengen rollt das Schiff schwer.']],
    ['18:45',['Amazon joins in','Die Amazon greift ein'],['Reynolds arrives under full sail and fires a broadside into the quarter of the French ship. Lacrosse turns so that he has both opponents on the same side.','Reynolds kommt unter vollen Segeln heran und feuert eine Breitseite schräg von hinten in das französische Schiff. Lacrosse dreht so, dass er beide Gegner auf derselben Seite hat.']],
    ['20:30',['Under her bows','Vor dem Bug'],['After an hour of repairs the frigates return. One on each bow, they weave to and fro and fire along the whole length of the ship. She tries to ram them, in vain.','Nach einer Stunde Reparatur kehren die Fregatten zurück. An jeder Seite des Bugs eine, schwenken sie hin und her und feuern der Länge nach durch das Schiff. Es versucht sie zu rammen, vergeblich.']],
    ['22:30',['The mizzen mast falls','Der Besanmast fällt'],['The French cut the mizzen mast away. The frigates now lie on both quarters. When the cannonballs run out, Lacrosse fires the shells meant for the army in Ireland.','Die Franzosen kappen den Besanmast. Die Fregatten liegen nun schräg hinter ihnen. Als die Kugeln ausgehen, verschießt Lacrosse die Granaten, die für das Heer in Irland bestimmt waren.']],
    ['04:20',['Land ahead','Land voraus'],['After eleven hours a lieutenant in Indefatigable sees the coast two miles away in the moonlight. Pellew turns south at once, Amazon north. The French ship tries to turn as well and loses her foremast and bowsprit.','Nach elf Stunden sieht ein Leutnant auf der Indefatigable im Mondlicht zwei Meilen entfernt die Küste. Pellew dreht sofort nach Süden, die Amazon nach Norden. Auch das französische Schiff will drehen und verliert Fockmast und Bugspriet.']],
    ['05:00',['Amazon runs aground','Die Amazon läuft auf Grund'],['Amazon is too damaged to beat out of the bay. She stays upright on a sandbank, and her captain brings the crew ashore on rafts in good order. Only six men who stole a boat drown.','Die Amazon ist zu beschädigt, um aus der Bucht zu kreuzen. Sie bleibt aufrecht auf einer Sandbank stehen, und der Kapitän bringt die Besatzung geordnet auf Flößen an Land. Nur sechs Mann, die ein Boot gestohlen haben, ertrinken.']],
    ['07:00',['The ship of the line strikes','Das Linienschiff strandet'],['The last anchor does not hold. Droits de l’Homme strikes a bank off Plozévet, her mainmast goes over the side, and she heels over in the surf.','Der letzte Anker hält nicht. Die Droits de l’Homme schlägt vor Plozévet auf eine Bank, der Großmast geht über Bord, und sie legt sich in der Brandung auf die Seite.']],
    ['11:00',['Pellew escapes','Pellew entkommt'],['Indefatigable clears the rocks of Penmarc’h with four feet of water in her hold. On the beach people gather and cannot help. Boats and rafts from the wreck are smashed by the waves.','Die Indefatigable kommt mit mehr als einem Meter Wasser im Rumpf an den Felsen von Penmarc’h vorbei. Am Strand sammeln sich Menschen und können nicht helfen. Boote und Flöße des Wracks zerschlagen in den Wellen.']],
    ['17 January~17. Januar'.split('~'),['Rescue after three days','Rettung nach drei Tagen'],['Only now does the sea go down. The brig Arrogante and the cutter Aiguille take off the last survivors, among them Lacrosse and General Humbert. Between 400 and 900 people have died in the wreck. A stone at Plozévet remembers them.','Erst jetzt lässt die See nach. Die Brigg Arrogante und der Kutter Aiguille bergen die letzten Überlebenden, darunter Lacrosse und General Humbert. Zwischen 400 und 900 Menschen sind im Wrack gestorben. In Plozévet erinnert ein Stein an sie.']]
  ],
  ships,fates,grapples:[],sinking:{DRO:[7.05,7.9]},
  guns:`1.05 2.4 IND DRO;1.15 2.4 DRO IND;2.02 2.4 AMA DRO;2.1 2.35 DRO AMA;3 5.1 IND DRO;3 5.1 AMA DRO;3.1 5 DRO IND;3.2 4.9 DRO AMA`,
  fights:[[1,2.4,190,520,['The first round','Der erste Gang'],'IND AMA DRO'],[3,5.1,500,488,['Through the night','Durch die Nacht'],'IND AMA DRO'],[6.9,9,818,428,['The wreck off Plozévet','Das Wrack vor Plozévet'],'DRO ARR AIG']],
  sea:{
    printed:0,keep:[[0,0,1200,760]],
    metres:10,wind:250,swell:250,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],approach:[-1,0],ground,
    // An almost full moon behind breaking clouds.
    moon:[[1,3,60],[2,14,73],[3,31,91],[4,49,117],[5,45,249],[6,39,257],[7,19,279]],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,3,235,.8,2.2,1.6],[1,-8,248,.72,2.3,1],[2,-14,262,.62,2.3,.8],[4,-14,314,.6,2.4,.8],[5,-14,85,.6,2.4,.9],[6,-13,92,.65,2.4,1],[7,-5,113,.75,2.4,1.2],[8,19,163,.8,2.2,1.1],[9,21,192,.45,1,.6]],
    shots:[[0,'DRO',330,60,9],[1,'DRO',330,300,9],[2,'DRO',360,75,9],[3,'DRO',360,330,9],[4,'DRO',340,60,9],[5,'DRO',520,60,8],[6,'AMA',420,40,9],[7,'DRO',300,50,9],[8,'DRO',420,20,9],[9,'DRO',900,15,9]],
    views:[[['Whole battle','Ganze Schlacht'],[520,460],4600,40,26],['IND'],['AMA'],['DRO'],[['Beach of Plozévet','Strand von Plozévet'],[830,420],900,220,14]]
  },
  totals:[[['British','Briten'],['2 frigates','2 Fregatten'],['3 killed and 34 wounded, Amazon wrecked, 6 drowned','3 Tote und 34 Verwundete, Amazon gestrandet, 6 Ertrunkene']],
    [['French','Franzosen'],['1 ship of the line','1 Linienschiff'],['103 killed and about 150 wounded in the fight, 400 to 900 dead in the wreck','103 Tote und etwa 150 Verwundete im Kampf, 400 bis 900 Tote im Wrack']]],
  notes:[
    ['Times and the course of the fight follow Clowes. The three ships ran many miles to the east-south-east during the night; on this map their way is shortened to the last seven.','Zeiten und Ablauf folgen Clowes. Die drei Schiffe liefen in der Nacht viele Meilen nach Ostsüdost; auf dieser Karte ist ihr Weg auf die letzten sieben verkürzt.'],
    ['The place of the French wreck is that of the memorial at Plozévet, Amazon lies two miles further north. The exact courses are reconstructed. How many died in the wreck is disputed.','Der Ort des französischen Wracks richtet sich nach dem Gedenkstein in Plozévet, die Amazon liegt zwei Meilen weiter nördlich. Die genauen Kurse sind rekonstruiert. Wie viele im Wrack starben, ist umstritten.'],
    ['Moon and coast are calculated and measured, the clouds are assumed. The night is shown lighter than it was. 3D ships are typical of their rate; Indefatigable, once a ship of the line cut down by one deck, is shown as an ordinary frigate.','Mondstand und Küste sind berechnet und vermessen, die Wolken angenommen. Die Nacht ist heller gezeigt, als sie war. Die 3D-Schiffe sind typisch für ihre Größe; die Indefatigable, ein um ein Deck gekürztes Linienschiff, ist als gewöhnliche Fregatte gezeigt.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Action of 13 January 1797','https://en.wikipedia.org/wiki/Action_of_13_January_1797']]
})
