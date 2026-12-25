import {civilWar,U,C,brigade,division,corps,guns,cavalry,infantry,horse,artillery,leaders,parks} from './civilWar.js'
export default civilWar({
  id:'fredericksburg',title:['Battle of Fredericksburg','Schlacht von Fredericksburg'],commands:['Burnside','Lee'],
  map:1883,plan:{height:1013},grid:{nx:390,ny:329,width:10922,depth:9224,gain:4},
  phases:[
    ['04:30',['Bridges under fire, 11 December','Brücken unter Feuer, 11. Dezember'],['Burnside has waited more than two weeks for his pontoons. Engineers push the bridges out through the fog. Barksdale’s Mississippians shoot them down from the cellars of the town.','Burnside hat mehr als zwei Wochen auf seine Pontons gewartet. Pioniere schieben die Brücken durch den Nebel vor. Barksdales Männer aus Mississippi schießen sie aus den Kellern der Stadt nieder.']],
    ['14:30',['Across in boats','In Booten hinüber'],['Some 150 guns on Stafford Heights batter the town and do not drive the riflemen out. Volunteers row over in the pontoons and take the streets house by house until dark.','Rund 150 Geschütze auf den Stafford Heights beschießen die Stadt und vertreiben die Schützen doch nicht. Freiwillige rudern in den Pontons hinüber und nehmen die Straßen bis zum Abend Haus um Haus.']],
    ['12:00',['The army crosses, 12 December','Die Armee geht über, 12. Dezember'],['Sumner’s men fill the town and plunder it, Franklin’s form on the plain below. Lee uses the day to call Jackson’s divisions in from down the river.','Sumners Männer füllen die Stadt und plündern sie, Franklins Truppen stellen sich unterhalb in der Ebene auf. Lee nutzt den Tag und ruft Jacksons Divisionen von flussabwärts heran.']],
    ['08:30',['Fog, 13 December','Nebel, 13. Dezember'],['Franklin has nearly 60,000 men within reach. Burnside’s unclear order makes him send only Meade’s division, with Gibbon and Doubleday beside it.','Franklin hat fast 60.000 Mann zur Hand. Wegen Burnsides unklarem Befehl schickt er nur Meades Division vor, neben ihr Gibbon und Doubleday.']],
    ['10:00',['Pelham’s two guns','Pelhams zwei Geschütze'],['The fog lifts. Major Pelham fires into Meade’s flank from a crossroads and holds up the attack for about an hour. Then the Union guns pound the wooded ridge.','Der Nebel hebt sich. Major Pelham schießt von einer Wegkreuzung in Meades Flanke und hält den Angriff etwa eine Stunde auf. Danach beschießen die Geschütze der Union den bewaldeten Höhenzug.']],
    ['12:00',['French goes first','French macht den Anfang'],['Below Marye’s Heights a sunken road runs behind a stone wall. French’s brigades leave the town one behind the other and cross an open field under guns and rifles. None reaches the wall.','Unter Marye’s Heights läuft ein Hohlweg hinter einer Steinmauer. Frenchs Brigaden verlassen die Stadt eine hinter der anderen und gehen unter Geschütz- und Gewehrfeuer über freies Feld. Keine erreicht die Mauer.']],
    ['13:00',['Meade breaks through','Meade bricht durch'],['Meade’s Pennsylvanians find a swampy wood that A. P. Hill has left empty. They reach the crest and surprise Gregg’s brigade. Gregg is mortally wounded. Gibbon gets as far as the railway.','Meades Männer aus Pennsylvania treffen auf ein sumpfiges Waldstück, das A. P. Hill unbesetzt gelassen hat. Sie erreichen die Höhe und überraschen die Brigade Gregg. Gregg wird tödlich verwundet. Gibbon kommt bis an die Bahn.']],
    ['13:30',['Hancock and the Irish Brigade','Hancock und die irische Brigade'],['Hancock’s division attacks over French’s dead and loses two men in five. Behind the wall Cobb’s and Kershaw’s men stand several ranks deep. Cobb is killed.','Hancocks Division greift über Frenchs Tote hinweg an und verliert zwei von fünf Mann. Hinter der Mauer stehen Cobbs und Kershaws Leute mehrere Glieder tief. Cobb fällt.']],
    ['14:15',['Early closes the gap','Early schließt die Lücke'],['No one follows Meade up. Early’s and Taliaferro’s men throw him back over the railway. Birney’s division and massed guns stop the pursuit in the plain.','Niemand folgt Meade. Earlys und Taliaferros Männer werfen ihn über die Bahn zurück. Birneys Division und viele Geschütze halten die Verfolger in der Ebene auf.']],
    ['15:30',['More brigades, the same field','Neue Brigaden, dasselbe Feld'],['Howard, Sturgis and Griffin attack in turn over the same ground. Hooker rides over to Burnside and asks him to stop. Burnside will not.','Howard, Sturgis und Griffin greifen nacheinander über denselben Boden an. Hooker reitet zu Burnside und bittet ihn aufzuhören. Burnside will nicht.']],
    ['17:00',['Humphreys with the bayonet','Humphreys mit dem Bajonett'],['Humphreys leads two brigades in with unloaded rifles. They get within about 50 metres of the wall. Getty tries once more by the unfinished railway in the dark.','Humphreys führt zwei Brigaden mit ungeladenen Gewehren vor. Sie kommen bis auf etwa 50 Meter an die Mauer. Getty versucht es in der Dunkelheit noch einmal an der unfertigen Bahn.']],
    ['20:00',['Back over the river, 15 December','Zurück über den Fluss, 15. Dezember'],['For two nights the wounded lie in the cold in front of the wall. On the night of the 15th, in rain and storm, the army slips back and takes up its bridges. Some 7,000 to 8,000 men fell before Marye’s Heights.','Zwei Nächte liegen die Verwundeten in der Kälte vor der Mauer. In der Nacht zum 16. geht die Armee bei Regen und Sturm unbemerkt zurück und baut ihre Brücken ab. Vor Marye’s Heights fielen etwa 7.000 bis 8.000 Mann.']]
  ],
  units:[
    infantry(U,[
      ['HOW',division('Howard'),'Gen Sumner · Gen Howard','0 560 240, 1 530 240, 1.7 490 260, 5 476 296, 8.4 440 330, 8.9 416 366, 9.4 426 362, 10.5 440 340, 11 560 250',{loss:914}],
      ['FRE',division('French'),'Gen Sumner · Gen French','0 640 230, 1.4 600 280, 2 510 330, 4.6 480 350, 5.3 424 390, 6 432 390, 7 450 380, 10.4 470 350, 11 610 290',{loss:1160}],
      ['HAN',division('Hancock'),'Gen Sumner · Gen Hancock','0 680 240, 1.4 620 290, 2 510 350, 6 480 372, 6.8 430 398, 7.2 418 402, 8 426 400, 10.4 470 366, 11 630 300',{loss:2032}],
      ['STU',division('Sturgis'),'Gen Sumner · Gen Sturgis','0 720 330, 1.6 640 340, 2.2 520 396, 6.4 490 410, 7.4 436 420, 9.4 430 420, 10.5 480 400, 11 640 340',{loss:1007}],
      ['GET',division('Getty'),'Gen Sumner · Gen Getty','0 760 330, 2.4 540 420, 9.4 530 430, 10.3 430 452, 10.7 500 430, 11 650 350',{loss:296}],
      ['GRI',division('Griffin'),'Gen Hooker · Gen Griffin','0 740 200, 4 640 280, 6.8 500 360, 8.4 480 390, 9.2 424 410, 10.4 430 404, 11 620 310',{loss:926}],
      ['HUM',division('Humphreys'),'Gen Hooker · Gen Humphreys','0 780 210, 6 640 270, 8.4 500 340, 9.6 450 370, 10.2 412 384, 10.5 440 370, 11 600 290',{loss:1019}],
      ['SYK',division('Sykes'),'Gen Hooker · Gen Sykes','0 790 230, 6 650 260, 8.6 500 350, 10.4 450 376, 11 420 380',{loss:228}],
      ['SMI',corps('VI','W. F. Smith'),'Gen Franklin · Gen Smith','0 800 560, 1.6 680 540, 2 620 610, 3.4 600 650, 10.6 610 650, 11 760 560',{loss:446}],
      ['MEA',division('Meade'),'Gen Franklin · Gen Reynolds · Gen Meade','0 860 600, 1.8 720 580, 2.4 700 660, 3.6 760 800, 4.4 740 850, 5.4 720 880, 6 660 890, 6.4 610 910, 7 612 900, 7.6 680 860, 8.4 760 760, 11 830 640',{loss:1853}],
      ['GIB',division('Gibbon'),'Gen Franklin · Gen Reynolds · Gen Gibbon','0 880 580, 1.8 730 560, 2.4 680 640, 3.6 700 760, 5.4 670 800, 6.3 590 838, 7.2 600 832, 8 690 770, 11 830 610',{loss:1267}],
      ['DOU',division('Doubleday'),'Gen Franklin · Gen Reynolds · Gen Doubleday','0 900 560, 2 740 570, 3 760 700, 4 800 850, 5 820 880, 10.6 820 870, 11 860 620',{loss:214}],
      ['BIR',division('Birney'),'Gen Hooker · Gen Birney','0 900 480, 5 740 560, 6.4 720 680, 7.4 690 810, 10.6 700 810, 11 840 580',{loss:950}]
    ]),
    artillery(U,[
      ['STA',['Guns on Stafford Heights','Geschütze auf den Stafford Heights'],'Gen Hunt','0 556 266, 11 556 266'],
      ['FRG',['Franklin’s field guns','Franklins Feldgeschütze'],'Col Wainwright','2.6 700 700, 4 740 830, 10.6 730 820, 11 820 600']
    ]),
    infantry(C,[
      ['BAR',brigade('Barksdale'),'Gen McLaws · Gen Barksdale','0 492 320, 1.4 480 320, 2 420 380, 3 350 500, 11 350 510',{loss:242}],
      ['COB',brigade('Cobb'),'Gen McLaws · Gen Cobb','0 390 420, 11 396 418',{loss:235}],
      ['KER',brigade('Kershaw'),'Gen McLaws · Gen Kershaw','0 320 540, 6 330 510, 6.7 384 400, 11 390 402',{loss:379}],
      ['RAN',division('Ransom'),'Gen Ransom','0 340 370, 5 350 370, 6 384 384, 11 384 384',{loss:534}],
      ['AND',division('R. H. Anderson'),'Gen Anderson','0 280 230, 11 300 260',{loss:159}],
      ['PIC',division('Pickett'),'Gen Pickett','0 330 700, 11 350 690',{loss:54}],
      ['HOO',division('Hood'),'Gen Hood','0 400 720, 7 420 740, 8.4 500 760, 9 440 740, 11 430 740',{loss:343}],
      ['APH',division('A. P. Hill'),'Gen Jackson · Gen A. P. Hill','2 500 900, 3 600 900, 6 590 904, 6.6 560 900, 7.6 600 896, 11 604 898',{loss:2122}],
      ['GRE',brigade('Gregg'),'Gen Jackson · Gen Gregg','2.4 560 940, 6.2 580 920, 7 570 930, 11 580 930',{scope:['Part of A. P. Hill’s division','Teil der Division A. P. Hill']}],
      ['TAL',division('Taliaferro'),'Gen Jackson · Gen Taliaferro','2.4 440 900, 5 530 920, 6.8 540 910, 7.5 600 880, 8.2 590 880, 11 580 890',{loss:190}],
      ['EAR',division('Early'),'Gen Jackson · Gen Early','2.8 760 1006, 4 600 980, 6.6 590 950, 7.3 640 890, 7.8 690 850, 8.4 630 900, 11 630 910',{loss:1036}],
      ['DHH',division('D. H. Hill'),'Gen Jackson · Gen D. H. Hill','3.4 780 1006, 5 620 1000, 11 620 990',{loss:173}]
    ]),
    artillery(C,[
      ['WAS',['Washington Artillery on Marye’s Heights','Washington Artillery auf Marye’s Heights'],'Col Walton','0 376 392, 9.6 376 392, 9.9 330 380, 11 330 380'],
      ['LEE',['Guns on Lee’s Hill','Geschütze auf Lee’s Hill'],'Col Alexander','0 344 556, 11 344 556'],
      ['WLK',['Guns on Prospect Hill','Geschütze auf Prospect Hill'],'Col Walker','2.6 690 950, 11 690 950'],
      ['PEL',guns('Pelham'),'Major Pelham','3 830 990, 3.8 796 906, 5 800 910, 5.6 820 980, 11 800 990']
    ]),
    horse(C,[['JEB',cavalry('Stuart'),'Gen Stuart','2 860 1000, 11 830 1000']])
  ],
  places:[[480,300,'Fredericksburg'],[398,420,['Stone wall','Steinmauer']],[372,384,'Marye’s Heights'],[330,570,'Lee’s Hill'],[612,930,['Meade’s breakthrough','Meades Durchbruch']],[690,960,'Prospect Hill'],[716,990,'Hamilton’s Crossing'],[390,30,'Falmouth'],[448,200,['Upper bridges','Obere Brücken']],[536,372,['Middle bridge','Mittlere Brücke']],[652,550,['Franklin’s bridges','Franklins Brücken']],[620,320,'Stafford Heights'],[516,216,['Lacy House (Chatham)','Haus Lacy (Chatham)']],[690,166,['Burnside’s headquarters','Hauptquartier Burnsides']],[692,680,['Bernard House','Haus Bernard']],[560,650,'Deep Run'],[420,456,'Hazel Run']],
  fights:[[0,1.9,484,280,['Bridges and streets','Brücken und Straßen'],'HOW BAR STA'],[3.7,5.1,800,890,['Pelham’s crossroads','Pelhams Kreuzung'],'MEA DOU PEL'],[5,10.6,406,406,['The stone wall','Die Steinmauer'],'FRE HAN HOW STU GRI HUM SYK COB KER RAN WAS'],[5.9,8.2,612,890,['Prospect Hill','Prospect Hill'],'MEA GIB APH GRE EAR TAL WLK'],[7.4,8.8,680,830,['The plain by the railway','Ebene an der Bahn'],'BIR GIB FRG EAR'],[10,10.7,420,452,['Unfinished railway','Unfertige Bahn'],'GET KER']],
  barrages:[[.6,1.6,'STA',[490,310]],[3.8,5,'PEL',[750,850]],[4.6,6,'FRG',[640,910]],[4.6,9,'WLK',[740,860]],[5,9.6,'WAS',[430,390]],[5,10.4,'LEE',[440,440]],[7.4,9,'FRG',[640,880]]],
  totals:[[['Union','Union'],['about 114,000','rund 114.000'],['12,653 (1,284 killed, 9,600 wounded, 1,769 missing)','12.653 (1.284 Tote, 9.600 Verwundete, 1.769 Vermisste)']],[['Confederate','Konföderierte'],['about 73,000','rund 73.000'],['5,377 (608 killed, 4,116 wounded, 653 missing)','5.377 (608 Tote, 4.116 Verwundete, 653 Vermisste)']]],
  notes:[['The survey was made in 1867. Its red lines are Confederate earthworks, most of them dug after the battle, and the National Cemetery did not yet exist.','Die Karte wurde 1867 aufgenommen. Ihre roten Linien sind konföderierte Schanzen, die meisten erst nach der Schlacht gebaut, und den Nationalfriedhof gab es noch nicht.'],['The action moves from 11 December (first two steps) to 12, 13 and 15 December.','Der Ablauf beginnt am 11. Dezember (erste zwei Schritte) und geht über den 12. und 13. bis zum 15. Dezember.']],
  links:[leaders(3),parks('va028')]
})
