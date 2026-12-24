import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
CAE|0|80|HMS Caesar|Capt Strachan|80|4|25||||yellow2|afloat
0 120 700 56; 1 380 566 56; 2 636 374 56; 3 722 312 62; 3.3 762 318 100; 3.7 806 334 110; 4 812 366 180; 4.5 772 398 228; 5 712 446 230; 6 585 506 236; 6.4 545 540 250; 7 376 592 262; 8 330 600 270
HER|0|74|HMS Hero|Capt Gardner|74|10|51||||chequer|afloat
0 94 718 56; 1 350 586 56; 2 607 394 56; 3 692 334 62; 3.4 742 346 95; 3.7 768 362 130; 4 750 382 210; 4.5 684 402 226; 5 606 480 226; 5.6 554 524 228; 6 512 550 235; 6.5 456 546 262; 7 408 560 262; 8 380 580 265
COU|0|74|HMS Courageux|Capt Lee|74|1|13||||yellow2|afloat
0 68 736 56; 1 320 606 56; 2 578 414 56; 3 662 354 62; 3.4 708 370 95; 3.7 738 394 130; 4 744 416 205; 4.5 706 420 250; 5 652 420 245; 5.6 622 410 240; 6.4 606 406 240; 8 590 420 250
NAM|0|74|HMS Namur|Capt Halsted|74|4|8||||yellow2|afloat
0 30 750 70; 1 110 740 70; 2 210 700 60; 3 320 640 55; 4 430 584 60; 4.7 520 556 70; 5.3 580 548 30; 5.7 582 530 260; 6 560 532 240; 6.6 552 528 235; 8 545 530 240
SMA|0|frigate|HMS Santa Margarita|Capt Rathborne|36|1|1||||yellow1|afloat
0 175 560 58; 1 398 446 58; 2 524 354 56; 3 624 292 56; 3.6 700 240 80; 4.2 730 262 190; 5 680 330 225; 6 632 340 235; 8 620 350 240
AEO|0|frigate|HMS Aeolus|Capt Lord William Fitzroy|32|0|3||||yellow1|afloat
0 130 580 58; 1 360 462 58; 2 490 372 56; 3 594 308 56; 3.7 672 252 80; 4.4 690 290 200; 5 640 312 230; 6 560 330 235; 8 550 340 240
PHO|0|frigate|HMS Phoenix|Capt Baker|36|2|4||||yellow1|afloat
0 150 540 58; 1 372 432 58; 2 498 340 56; 3 594 274 56; 3.6 654 230 80; 4.2 670 262 200; 5 616 344 230; 6 582 338 235; 8 570 370 240
REV|0|frigate|HMS Révolutionnaire|Capt Hotham|38|2|6||||yellow1|afloat
0 30 640 70; 1 90 610 68; 2 220 540 62; 3 400 420 58; 4 560 310 60; 4.7 630 316 120; 5.2 640 350 220; 6 610 356 235; 8 600 360 240
DUG|1|74|Duguay-Trouin|Capt Touffet|74||||m7.5 z7.4|6.95|yellow2|implacable
0 340 520 58; 1 530 392 56; 2 660 306 56; 2.8 748 254 70; 3.1 772 262 140; 3.4 752 292 215; 4 660 362 224; 4.5 591 432 224; 5 535 490 224; 5.6 492 526 232; 6 462 538 245; 6.5 412 552 252; 7 364 560 256; 8 352 562 256
FOR|1|80|Formidable|Capt Letellier · Rear-Admiral Dumanoir Le Pelley|80||||mt6.2|6.4|yellow2|brave
0 311 540 58; 1 501 412 56; 2 631 326 56; 2.8 724 268 66; 3.25 772 262 140; 3.55 750 292 215; 4 686 340 224; 4.5 615 410 224; 5 559 468 224; 5.6 532 494 226; 6 520 504 228; 6.5 512 510 228; 8 505 520 228
MBL|1|74|Mont Blanc|Capt La Villegris|74||||m7.6|6.97|yellow1|prize
0 282 560 58; 1 472 432 56; 2 602 346 56; 3 712 276 62; 3.45 772 262 140; 3.75 750 292 215; 4 710 318 224; 4.5 639 386 224; 5 583 444 224; 5.6 540 466 240; 6 498 482 248; 6.5 448 506 246; 7 404 522 250; 8 394 526 250
SCI|1|74|Scipion|Capt Bellanger|74||||mt5.08 m7.3|6.45|yellow2|prize
0 253 580 58; 1 443 452 56; 2 573 366 56; 3 684 294 60; 3.65 772 262 140; 3.95 746 290 215; 4.5 668 360 224; 5 628 386 232; 5.6 604 378 240; 6.4 594 376 240; 8 586 384 240`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  implacable:['Taken. Sails as HMS Implacable and is sunk only in 1949','Erobert. Fährt als HMS Implacable und wird erst 1949 versenkt'],
  brave:['Taken and renamed Brave','Erobert und in Brave umbenannt'],
  prize:['Taken and brought to Plymouth','Erobert und nach Plymouth gebracht']
}

export default seaBattle({
  id:'ortegal',title:['Battle of Cape Ortegal','Seeschlacht am Kap Ortegal'],colours:['#a81f2d','#2459a8'],
  commands:['Strachan','Dumanoir Le Pelley'],
  plan:{height:780,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['09:00',['The last four from Trafalgar','Die letzten vier von Trafalgar'],['Four French ships of the line got away from Trafalgar without much of a fight. Two weeks later Strachan has chased them through a stormy night and a day off north-western Spain. The British frigates hang on to the last ship and fire at her again and again.','Vier französische Linienschiffe waren fast ohne Kampf von Trafalgar entkommen. Zwei Wochen später jagt Strachan sie seit einer stürmischen Nacht und einem Tag vor Nordwestspanien. Die britischen Fregatten hängen sich an das letzte Schiff und beschießen es immer wieder.']],
    ['11:45',['Dumanoir turns to fight','Dumanoir stellt sich'],['The wind goes round and helps the pursuers. Dumanoir sees that he cannot escape, shortens sail and forms a line to the north-east. Strachan has three ships of the line at hand, a fourth is still miles behind.','Der Wind dreht und hilft den Verfolgern. Dumanoir sieht, dass er nicht entkommt, nimmt Segel weg und bildet eine Linie nach Nordosten. Strachan hat drei Linienschiffe zur Stelle, ein viertes ist noch meilenweit zurück.']],
    ['12:15',['Three against three','Drei gegen drei'],['Caesar, Hero and Courageux come up on the windward side and open fire on the last three ships of the line.','Caesar, Hero und Courageux kommen auf der Windseite heran und eröffnen das Feuer auf die drei hinteren Schiffe der Linie.']],
    ['12:55',['Duguay-Trouin turns across','Die Duguay-Trouin schwenkt ein'],['The leading French ship turns to cross the bows of Caesar and rake her. Caesar turns with her, and Duguay-Trouin takes heavy fire at close range. The other three follow her round.','Das vorderste französische Schiff dreht, um vor den Bug der Caesar zu kommen und sie der Länge nach zu beschießen. Die Caesar dreht mit, und die Duguay-Trouin gerät aus nächster Nähe unter schweres Feuer. Die anderen drei folgen ihr in der Wende.']],
    ['13:20',['Back the way they came','Den Weg zurück'],['Both sides now sail south-west. There Namur, the fourth British ship, comes towards the French. Strachan is so impatient that he has two loaded guns fired towards her.','Beide Seiten segeln nun nach Südwesten. Dort kommt den Franzosen die Namur entgegen, das vierte britische Schiff. Strachan ist so ungeduldig, dass er zwei scharf geladene Kanonen in ihre Richtung abfeuern lässt.']],
    ['14:00',['Scipion drops out','Die Scipion fällt zurück'],['Hero brings down the main topmast of Scipion. Courageux attacks her from one side, Phoenix and Révolutionnaire from the other. Hero moves up to the flagship.','Die Hero schießt der Scipion die Großstenge ab. Die Courageux greift sie von der einen Seite an, Phoenix und Révolutionnaire von der anderen. Die Hero rückt zum Flaggschiff auf.']],
    ['14:45',['Formidable surrenders','Die Formidable ergibt sich'],['Namur has arrived and fires into Formidable as well. Dumanoir is wounded and strikes at five past three, Scipion five minutes later.','Die Namur ist da und feuert ebenfalls in die Formidable. Dumanoir ist verwundet und streicht um fünf nach drei die Flagge, die Scipion fünf Minuten später.']],
    ['15:35',['All four','Alle vier'],['Duguay-Trouin and Mont Blanc try to get away. Hero and Caesar catch them, and after twenty minutes both strike.','Duguay-Trouin und Mont Blanc versuchen zu entkommen. Hero und Caesar holen sie ein, und nach zwanzig Minuten streichen beide die Flagge.']],
    ['16:30',['The end of the Trafalgar fleet','Das Ende der Flotte von Trafalgar'],['The four prizes go to Plymouth. Of the 33 ships of the line that left Cadiz in October, only a handful remain, and they lie in Cadiz harbour.','Die vier Prisen gehen nach Plymouth. Von den 33 Linienschiffen, die im Oktober aus Cádiz ausliefen, ist nur eine Handvoll übrig, und die liegt im Hafen von Cádiz.']]
  ],
  ships,fates,grapples:[],
  guns:`0 1 SMA SCI;.2 1.2 SCI SMA;.5 1.8 PHO SCI;1.95 3 CAE FOR;2 3 FOR CAE;2.03 3.1 HER MBL;2.05 3.1 MBL HER;2.05 3.2 COU SCI;2.08 3.2 SCI COU;2.9 3.5 CAE DUG;3 3.4 DUG CAE;3.2 3.7 HER DUG;3.3 3.7 DUG HER;3.4 3.8 HER FOR
4.7 5.1 HER SCI;4.8 5.1 SCI HER;5 6.4 COU SCI;5.1 6.3 SCI COU;5.05 6.4 PHO SCI;5.2 6.4 REV SCI;5.15 6.2 HER FOR;5.2 6.2 FOR HER;5.8 6.38 NAM FOR;5.9 6.35 FOR NAM;6.45 6.95 HER MBL;6.5 6.95 MBL HER;6.55 6.93 CAE DUG;6.55 6.93 DUG CAE;6.5 6.9 HER DUG`,
  fights:[[2,3.1,628,360,['The first line','Die erste Linie'],'CAE HER COU FOR MBL SCI'],[2.95,3.7,760,300,['Duguay-Trouin against Caesar','Duguay-Trouin gegen Caesar'],'DUG CAE HER'],[4.75,6.4,620,386,['Scipion surrounded','Die Scipion umstellt'],'SCI COU PHO REV HER'],[5.2,6.4,530,516,['Around Formidable','Um die Formidable'],'FOR HER NAM'],[6.5,6.96,390,556,['The last two','Die letzten beiden'],'DUG MBL HER CAE']],
  sea:{
    printed:0,keep:[[0,0,1200,780]],
    metres:8,wind:157,swell:250,ensigns:['white','french'],nations:[0,1],approach:[-1,1],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,14,133,.62,2.2,.4],[1,30,176,.55,2.1,.35],[2,30,184,.55,2.1,.35],[3,29,195,.52,2,.35],[4,28,201,.5,2,.3],[5,25,211,.5,2,.3],[6,19,222,.5,1.9,.3],[7,12,232,.48,1.9,.3],[8,4,242,.45,1.9,.35]],
    shots:[[0,'SCI',620,60,9],[1,'FOR',620,20,10],[2,'HER',380,350,9],[3,'DUG',300,250,9],[4,'FOR',480,130,10],[5,'SCI',300,150,9],[6,'FOR',300,320,9],[7,'DUG',300,250,8],[8,'FOR',420,248,7]],
    views:[[['Whole battle','Ganze Schlacht'],[580,430],4600,330,26],['CAE'],['HER'],['NAM'],['DUG'],['FOR'],['SCI'],['MBL']]
  },
  totals:[[['British','Briten'],['4 ships of the line and 4 frigates','4 Linienschiffe und 4 Fregatten'],['24 killed and 111 wounded, no ship lost','24 Tote und 111 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['4 ships of the line of 74 and 80 guns','4 Linienschiffe mit 74 und 80 Geschützen'],['All 4 taken, 750 killed and wounded','Alle 4 erobert, 750 Tote und Verwundete']]],
  notes:[
    ['Order, times and who fought whom follow Clowes, who gives two sketches of the action. All courses are reconstructed. The chase of two days before it is only hinted at. The British are placed to windward, as the account of the manoeuvres requires.','Reihenfolge, Zeiten und wer gegen wen kämpfte folgen Clowes, der zwei Skizzen des Gefechts gibt. Alle Kurse sind rekonstruiert. Die zweitägige Verfolgung davor ist nur angedeutet. Die Briten stehen auf der Windseite, wie es der Bericht über die Manöver verlangt.'],
    ['French losses are known only for the whole squadron. Formidable had three guns knocked out at Trafalgar and threw twelve overboard in the chase. When the French masts fell is mostly assumed.','Die französischen Verluste sind nur für das ganze Geschwader bekannt. Der Formidable fehlten drei Geschütze seit Trafalgar, zwölf warf sie auf der Flucht über Bord. Wann die französischen Masten fielen, ist meist angenommen.'],
    ['3D ships are typical of their rate. The colours of the ships’ sides are assumed.','Die 3D-Schiffe sind typisch für ihre Größe. Die Farben der Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft']]
})
