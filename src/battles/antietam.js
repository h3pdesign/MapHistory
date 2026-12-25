import {civilWar,U,C,brigade,division,corps,guns,cavalry,infantry,horse,artillery,leaders,parks} from './civilWar.js'
const campaign=['Loss of the whole Maryland campaign','Verlust des ganzen Feldzugs in Maryland']
export default civilWar({
  id:'antietam',title:['Battle of Antietam (Sharpsburg)','Schlacht am Antietam (Sharpsburg)'],commands:['McClellan','Lee'],
  map:1883,plan:{height:978,troops:true},grid:{nx:310,ny:253,width:8594,depth:7001,gain:4},
  phases:[
    ['05:30',['Hooker comes down the pike','Hooker kommt die Straße herab'],['Lee has turned to fight with the Potomac at his back. At first light Hooker’s corps attacks southward along the Hagerstown pike towards a small white church of the Dunkers.','Lee stellt sich zur Schlacht, den Potomac im Rücken. Im ersten Licht greift Hookers Korps entlang der Straße von Hagerstown nach Süden an, auf eine kleine weiße Kirche der Tunker zu.']],
    ['06:45',['The Cornfield','Das Maisfeld'],['Lawton’s and J. R. Jones’s men are shot to pieces in Miller’s corn. Hood’s two brigades leave their breakfast, throw Hooker back through the field and lose more than a third of their men.','Lawtons und J. R. Jones’ Männer werden in Millers Mais zusammengeschossen. Hoods zwei Brigaden lassen ihr Frühstück stehen, werfen Hooker durch das Feld zurück und verlieren mehr als ein Drittel ihrer Leute.']],
    ['07:30',['Mansfield’s corps','Mansfields Korps'],['The Twelfth Corps comes in through the East Woods. Mansfield is mortally wounded at once. The corn changes hands again and again.','Das XII. Korps greift durch die East Woods ein. Mansfield wird gleich zu Beginn tödlich verwundet. Das Maisfeld wechselt immer wieder den Besitzer.']],
    ['09:00',['Greene at the Dunker Church','Greene an der Dunker Church'],['Greene’s small division reaches the ground by the church. Hooker is wounded and carried off. Sumner arrives and leads Sedgwick’s division straight on into the West Woods.','Greenes kleine Division erreicht das Gelände an der Kirche. Hooker wird verwundet weggebracht. Sumner trifft ein und führt Sedgwicks Division geradewegs in die West Woods.']],
    ['09:20',['Disaster in the West Woods','Unglück in den West Woods'],['McLaws, Walker and Early strike Sedgwick’s three close lines from the front, the flank and the rear. About 2,200 men fall in less than half an hour.','McLaws, Walker und Early treffen Sedgwicks drei dicht gestaffelte Linien von vorn, in der Flanke und im Rücken. In weniger als einer halben Stunde fallen rund 2.200 Mann.']],
    ['10:00',['French finds the sunken road','French stößt auf den Hohlweg'],['French loses touch with Sedgwick and turns south. In a farm lane worn down by wagons wait D. H. Hill’s men. Their first volley knocks over a whole front rank.','French verliert die Verbindung zu Sedgwick und biegt nach Süden ab. In einem von Wagen ausgefahrenen Feldweg warten D. H. Hills Männer. Ihre erste Salve reißt ein ganzes vorderes Glied nieder.']],
    ['11:30',['Richardson joins','Richardson kommt hinzu'],['The Irish Brigade attacks and is bled white. R. H. Anderson’s division comes up behind the lane and crowds into it. Greene is driven from the church.','Die irische Brigade greift an und verblutet. R. H. Andersons Division rückt hinter den Weg und drängt sich in ihn hinein. Greene wird von der Kirche vertrieben.']],
    ['12:30',['Bloody Lane falls','Bloody Lane fällt'],['Union regiments gain a knoll that looks down the lane and fire along it. The dead lie in rows. Lee’s centre is open but McClellan sends no one through. Richardson is mortally wounded.','Regimenter der Union gewinnen eine Kuppe, von der man in den Weg hineinsieht, und schießen ihn der Länge nach aus. Die Toten liegen in Reihen. Lees Mitte ist offen, doch McClellan schickt niemanden hindurch. Richardson wird tödlich verwundet.']],
    ['13:00',['Burnside’s Bridge','Burnside Bridge'],['A few hundred Georgians under Toombs have held a stone bridge for three hours. Two regiments of Ferrero’s brigade rush it. Rodman crosses at Snavely’s Ford below.','Wenige Hundert Mann aus Georgia unter Toombs haben eine Steinbrücke drei Stunden lang gehalten. Zwei Regimenter der Brigade Ferrero stürmen sie. Rodman geht weiter unten bei Snavely’s Ford über.']],
    ['15:00',['Towards Sharpsburg','Auf Sharpsburg zu'],['After two hours spent on ammunition and order Burnside’s corps climbs towards the town. D. R. Jones has too few men to stop it. The first houses are reached.','Nach zwei Stunden für Munition und Ordnung steigt Burnsides Korps zur Stadt hinauf. D. R. Jones hat zu wenige Männer, um es aufzuhalten. Die ersten Häuser sind erreicht.']],
    ['16:00',['A. P. Hill arrives','A. P. Hill trifft ein'],['Hill has marched 17 miles from Harpers Ferry in about eight hours. He hits Rodman’s open flank in the corn. Rodman falls and Burnside goes back to the bridge.','Hill ist in rund acht Stunden 17 Meilen von Harpers Ferry heranmarschiert. Er trifft Rodmans offene Flanke im Mais. Rodman fällt, Burnside geht zur Brücke zurück.']],
    ['18:00',['The bloodiest day','Der blutigste Tag'],['Almost 23,000 men are dead, wounded or missing, more than on any other day in American history. Lee stands for one more day and crosses the Potomac in the night. Lincoln now announces the freeing of the slaves.','Fast 23.000 Mann sind tot, verwundet oder vermisst, mehr als an jedem anderen Tag der amerikanischen Geschichte. Lee bleibt noch einen Tag stehen und geht in der Nacht über den Potomac. Lincoln kündigt nun die Befreiung der Sklaven an.']]
  ],
  units:[
    infantry(U,[
      ['DOU',division('Doubleday'),'Gen Hooker · Gen Doubleday','0 552 130, .7 556 210, 1.2 566 270, 1.8 550 236, 3 540 160, 11 540 150',{loss:812}],
      ['RIC',division('Ricketts'),'Gen Hooker · Gen Ricketts','0 640 140, .6 632 220, 1.2 612 262, 1.8 634 210, 3 610 140, 11 600 140',{loss:1204}],
      ['MEA',division('Meade'),'Gen Hooker · Gen Meade','0 596 160, .8 596 210, 1.7 594 238, 2.3 590 190, 3 580 130, 11 580 124',{loss:573}],
      ['WIL',division('A. S. Williams'),'Gen Mansfield · Gen Williams','0 800 90, 1 720 120, 2 610 220, 2.8 594 270, 3.6 610 250, 5 650 210, 11 660 200',{loss:1076}],
      ['GRE',division('Greene'),'Gen Mansfield · Gen Greene','0 820 110, 1.2 730 150, 2 650 240, 2.8 610 340, 3.6 588 372, 6 572 380, 6.5 612 330, 7.4 670 280, 11 680 260',{loss:651}],
      ['SED',division('Sedgwick'),'Gen Sumner · Gen Sedgwick','0 960 400, 2 880 330, 3 660 250, 3.6 560 290, 4 520 300, 4.6 500 220, 5.2 560 150, 11 570 160',{loss:2210}],
      ['FRE',division('French'),'Gen Sumner · Gen French','0 970 420, 2.4 900 340, 3.4 760 320, 4.4 690 360, 5 656 400, 6.8 656 410, 7.6 650 420, 11 660 390',{loss:1750}],
      ['RCH',division('Richardson'),'Gen Sumner · Gen Richardson · Gen Hancock','0 980 440, 4 960 380, 5 800 380, 5.8 720 420, 6.6 706 440, 7.4 690 476, 11 690 460',{loss:1165}],
      ['FRA',corps('VI','Franklin'),'Gen Franklin','3 1190 520, 5 960 340, 6 720 270, 6.6 640 320, 11 630 320',{loss:439}],
      ['POR',corps('V','Porter'),'Gen Porter','0 930 510, 11 920 510',{loss:109}],
      ['STU',division('Sturgis'),'Gen Burnside · Gen Sturgis','0 900 780, 5 850 760, 7.6 800 760, 8.2 740 762, 9 710 750, 11 716 764',{loss:679}],
      ['WLX',division('Willcox'),'Gen Burnside · Gen Willcox','0 930 740, 8 830 750, 8.7 730 740, 9.4 650 690, 10 640 690, 10.6 720 740, 11 730 744',{loss:337}],
      ['ROD',division('Rodman'),'Gen Burnside · Gen Rodman','0 890 820, 5 850 850, 7 840 910, 8 800 924, 8.7 720 850, 9.5 620 780, 10 610 790, 10.6 710 820, 11 726 810',{loss:1077}],
      ['KAN',['Kanawha Division (Cox)','Kanawha-Division (Cox)'],'Gen Burnside · Gen Cox','0 920 800, 4 860 770, 7.8 830 780, 8.5 736 780, 9.6 680 750, 11 726 780',{loss:255}]
    ]),
    artillery(U,[
      ['HAG',['Guns on Poffenberger’s ridge','Geschütze auf der Poffenberger-Höhe'],'Gen Hooker','0 566 160, 11 566 160'],
      ['HEA',['Heavy guns east of the creek','Schwere Geschütze östlich des Bachs'],'Gen Hunt','0 880 430, 11 880 430']
    ]),
    horse(U,[['PLE',cavalry('Pleasonton'),'Gen Pleasonton','0 960 480, 5 940 490, 6 800 530, 11 790 536',{loss:39}]]),
    infantry(C,[
      ['LAW',division('Ewell'),'Gen Jackson · Gen Lawton · Gen Early','0 616 300, 1 606 286, 1.6 560 350, 3 530 330, 4.2 536 300, 5 530 340, 11 524 340',{loss:1334}],
      ['JRJ',division('J. R. Jones'),'Gen Jackson · Gen J. R. Jones · Gen Starke','0 530 270, 1 540 268, 1.6 510 330, 4 500 330, 11 490 330'],
      ['HOO',division('Hood'),'Gen Hood','0 544 392, 1 570 370, 1.4 592 280, 1.9 590 300, 2.4 556 370, 3 500 440, 8 480 480, 11 520 420',{loss:1039,scope:campaign}],
      ['DHH',division('D. H. Hill'),'Gen D. H. Hill','0 650 430, 1.6 630 400, 2.2 616 300, 2.8 630 350, 3.4 650 446, 7 650 448, 7.6 630 520, 11 636 530'],
      ['MCL',division('McLaws'),'Gen McLaws','1 330 660, 2.6 440 520, 3.4 480 400, 4 500 330, 4.8 530 290, 6 536 330, 11 536 330'],
      ['WAL',division('Walker'),'Gen Walker','0 660 860, 2.6 650 840, 3.4 540 560, 4 540 400, 5.6 560 390, 6.4 574 390, 7 546 400, 11 546 400',{loss:1103,scope:campaign}],
      ['RHA',division('R. H. Anderson'),'Gen R. H. Anderson','2 300 690, 4 460 600, 5.6 630 500, 6.2 664 466, 7 660 470, 7.6 610 530, 11 606 530'],
      ['LON',['Guns and remnants at Piper’s farm','Geschütze und Reste auf Pipers Hof'],'Gen Longstreet','6.6 610 500, 7.4 620 510, 11 620 510'],
      ['DRJ',division('D. R. Jones'),'Gen D. R. Jones','0 640 720, 8.8 640 720, 9.6 570 700, 10.2 590 740, 11 610 760'],
      ['TOO',brigade('Toombs'),'Gen Toombs','0 728 764, 7.7 728 766, 8.3 640 780, 9.6 560 780, 10.2 610 780, 11 640 780',{loss:160,scope:campaign}],
      ['APH',division('A. P. Hill'),'Gen A. P. Hill','8.6 180 960, 9.4 330 880, 9.9 520 840, 10.3 600 820, 10.8 650 820, 11 650 820']
    ]),
    artillery(C,[
      ['NIC',['Horse artillery on Nicodemus Heights','Reitende Artillerie auf Nicodemus Heights'],'Gen Stuart · Capt Pelham','0 440 220, 2 440 220, 3 460 330, 11 460 330'],
      ['SDL',guns('S. D. Lee'),'Col S. D. Lee','0 600 392, 2.6 600 396, 3.4 540 500, 9 600 680, 11 590 690',{loss:86,scope:campaign}],
      ['CEM',['Washington Artillery at the cemetery','Washington Artillery am Friedhof'],'Col Walton','0 650 630, 11 640 640',{loss:34,scope:campaign}]
    ]),
    horse(C,[['JEB',cavalry('Stuart'),'Gen Stuart','0 420 250, 4 430 300, 11 420 300']])
  ],
  places:[[572,388,['Dunker Church','Dunker Church']],[600,262,['Cornfield','Maisfeld']],[650,244,'East Woods'],[528,340,'West Woods'],[566,238,['Miller’s farm','Hof Miller']],[540,152,['Poffenberger’s farm','Hof Poffenberger']],[436,206,'Nicodemus Heights'],[640,350,['Mumma’s farm','Hof Mumma']],[688,374,['Roulette’s farm','Hof Roulette']],[684,476,['Bloody Lane','Bloody Lane']],[634,524,['Piper’s farm','Hof Piper']],[546,650,'Sharpsburg'],[756,772,'Burnside Bridge'],[836,524,['Middle Bridge','Mittlere Brücke']],[972,222,['Upper Bridge','Obere Brücke']],[800,926,'Snavely’s Ford'],[960,350,['McClellan’s headquarters','Hauptquartier McClellans']],[400,656,['Lee’s headquarters','Hauptquartier Lees']],[150,440,'Potomac'],[1170,170,'Keedysville'],[830,430,'Antietam Creek']],
  fights:[[.3,2.9,596,270,['The Cornfield','Das Maisfeld'],'DOU RIC MEA WIL LAW JRJ HOO DHH'],[1.8,3,640,290,['East Woods','East Woods'],'GRE DHH'],[3.8,4.8,526,310,['West Woods','West Woods'],'SED LAW MCL WAL'],[3.2,6.4,580,384,['Dunker Church','Dunker Church'],'GRE WAL SDL'],[4.9,7.5,670,450,['Bloody Lane','Bloody Lane'],'FRE RCH DHH RHA LON'],[4.6,8.3,752,768,['Burnside Bridge','Burnside Bridge'],'KAN STU TOO'],[8.8,10.7,616,756,['South of Sharpsburg','Südlich von Sharpsburg'],'WLX ROD KAN STU DRJ TOO APH']],
  barrages:[[0,2.4,'HAG',[590,310]],[0,1.9,'NIC',[560,190]],[0,2.6,'SDL',[590,230]],[0,10,'HEA',[640,500]],[5,11,'CEM',[800,520]],[6.8,10,'LON',[680,460]]],
  totals:[[['Union','Union'],['about 87,000 at hand, some 57,000 in action','rund 87.000 verfügbar, etwa 57.000 im Kampf'],['12,410 (2,108 killed, 9,549 wounded, 753 missing)','12.410 (2.108 Tote, 9.549 Verwundete, 753 Vermisste)']],[['Confederate','Konföderierte'],['about 38,000','rund 38.000'],['about 10,300 (1,550 killed, 7,750 wounded, 1,020 missing)','rund 10.300 (1.550 Tote, 7.750 Verwundete, 1.020 Vermisste)']]],
  notes:[['The red lines are printed on the survey of 1867: the main Confederate line in the morning and in the evening of 17 September.','Die roten Linien sind auf der Karte von 1867 gedruckt: die konföderierte Hauptlinie am Morgen und am Abend des 17. September.'],['Many Confederate returns cover the whole campaign, with South Mountain and Harpers Ferry. The total for the day is an estimate.','Viele konföderierte Meldungen umfassen den ganzen Feldzug mit South Mountain und Harpers Ferry. Die Gesamtzahl für den Tag ist geschätzt.'],['The National Cemetery on the map was laid out after the battle.','Den Nationalfriedhof auf der Karte gab es während der Schlacht noch nicht.']],
  links:[leaders(2),parks('md003')]
})
