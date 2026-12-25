import {seaBattle} from './build.js'
import {duels,squadrons} from './squadrons.js'
import ground from './oland-ground.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below, by squadron.
const ships=`
CHU|0|74|Churprinds|Admiral Niels Juel|76||||||oak|juel
CIV|0|56|Christianus IV||56||||||oak|afloat
GYL|0|56|Gyldenløve||56||||||oak|afloat
ASO|0|56|Anna Sophia||56||||||oak|anna
DEL|0|50|Delmenhorst||46||||||oak|afloat
NEL|0|54|Nelleblad||54||||||oak|afloat
KOB|0|50|København||50||||||oak|afloat
LIN|0|50|Lindorm||50||||||oak|afloat
CHV|0|84|Christianus V|Admiral Cornelis Tromp|86||||mt4.1||oak|tromp
TLO|0|60|Tre Løver|Admiral Jens Rodsteen|60||||||oak|rodsteen
OST|2|60|Ostergo||60||||||oakGreen|afloat
CHA|0|54|Charlotte Amalia||54||||||oak|afloat
ENI|0|62|Enighed||62||||||oak|afloat
FRI|0|60|Fredericus III||60||||||oak|afloat
SFA|0|50|Svenske Falk||40||||||oak|afloat
CHR|0|54|Christiania||54||||||oak|afloat
DLF|2|62|Delft|Admiral Philips van Almonde|62||||||oakGreen|afloat
WAE|2|68|Waesdorp||68||||||oakGreen|afloat
DOR|2|50|Dordrecht||46||||||oakGreen|dordrecht
ACK|2|60|Ackerboom||60||||||oakGreen|afloat
GID|2|60|Gideon||60||||||oakGreen|gideon
JUS|2|64|Justina||64||||||oakGreen|afloat
NHO|2|50|Noordholland||44||||||oakGreen|afloat
UTR|2|50|Utrecht||38||||||oakGreen|afloat
HOE|2|brig|’t Hoen|Capt Willem Willemsz|||||||oakGreen|hoen
SVD|1|90|Svärd|Admiral Claes Uggla|94|||about 620 of 670 men~etwa 620 von 670 Mann|m2.35 ft3.6 zt4|4.75|oakBlue|sword
SOL|1|74|Sol|Admiral Hans Clerck|74||||mt3.3||oakBlue|clerck
SAT|1|64|Saturnus||64||||||oakBlue|leaves
HIE|1|64|Hieronymus||64||||mt4.5|5.2|oakBlue|hieronymus
NEP|1|50|Neptunus||44||||m4.6 ft4.4|5|oakBlue|neptunus
JAR|1|frigate|Järnvåg||24||||m4.4|4.9|oakBlue|jarnvag
VEN|1|66|Venus||66||||mt3.6||oakBlue|venus
HER|1|56|Herkules||56||||||oakBlue|fled
KRO|1|130|Krona|Admiral Lorentz Creutz|126|||801 of 842 men~801 von 842 Mann|||oakBlue|crown
MAR|1|72|Mars||72||||||oakBlue|leaves
MER|1|64|Merkurius||64||||||oakBlue|merkurius
JUP|1|70|Jupiter||70||||||oakBlue|away
WRA|1|60|Wrangel||60||||||oakBlue|away
CES|1|60|Cesar||60||||||oakBlue|away
DRK|1|66|Drake||66||||mt4.2||oakBlue|beached
EKO|1|brig|Ekorre||8|||||5.3|oakBlue|taken
APP|1|84|Äpple||86||||||oakBlue|apple
NYC|1|84|Nyckel|Admiral Bär|84||||||oakBlue|away
VIK|1|80|Viktoria||80||||||oakBlue|away
WIS|1|54|Wismar||54||||||oakBlue|fled
CAR|1|60|Carolus||60||||||oakBlue|away
ENH|1|brig|Enhörn||16|||||6.4|oakBlue|unicorn
FEN|1|frigate|Fenix||36||||||oakBlue|fled`

const fates={
  afloat:['Stays afloat. The allies lose no ship','Bleibt flott. Die Verbündeten verlieren kein Schiff'],
  juel:['Fights the Neptunus until she strikes, but is too damaged to take possession of her','Kämpft gegen die Neptunus, bis sie die Flagge streicht, ist aber zu beschädigt, um sie zu besetzen'],
  anna:['Takes the Järnvåg','Erobert die Järnvåg'],
  tromp:['Danish flagship of the Dutchman Tromp. Fights the Svärd at close range and is set on fire twice','Dänisches Flaggschiff des Niederländers Tromp. Kämpft aus nächster Nähe gegen die Svärd und gerät zweimal in Brand'],
  rodsteen:['Attacks the Svärd beside Tromp','Greift neben Tromp die Svärd an'],
  dordrecht:['Takes the Enhörn in the pursuit','Erobert bei der Verfolgung die Enhörn'],
  gideon:['Takes possession of the Neptunus','Nimmt die Neptunus in Besitz'],
  hoen:['Dutch fireship. Runs alongside the Svärd although she has already surrendered','Niederländischer Brander. Läuft die Svärd an, obwohl sie sich schon ergeben hat'],
  sword:['Dismasted, holds out for up to two hours and strikes. A fireship then burns her, and she blows up. Uggla drowns','Verliert den Großmast, hält bis zu zwei Stunden aus und streicht die Flagge. Dann steckt ein Brander sie an, und sie fliegt in die Luft. Uggla ertrinkt'],
  clerck:['Stands by the Svärd. Admiral Clerck is wounded, and she leaves the line without her main topmast','Steht der Svärd bei. Admiral Clerck wird verwundet, und sie verlässt die Linie ohne Großmarsstenge'],
  leaves:['Leaves the fight damaged and gets away','Verlässt beschädigt das Gefecht und entkommt'],
  hieronymus:['Strikes, but escapes in the dark before she is taken over','Streicht die Flagge, entkommt aber im Dunkeln, bevor sie besetzt wird'],
  neptunus:['Comes to help the Svärd and is taken','Kommt der Svärd zu Hilfe und wird erobert'],
  jarnvag:['Comes to help the Svärd and is taken by the Anna Sophia','Kommt der Svärd zu Hilfe und wird von der Anna Sophia erobert'],
  venus:['Loses her main topmast and gets away','Verliert die Großmarsstenge und entkommt'],
  fled:['Flees after the loss of the Krona','Flieht nach dem Untergang der Krona'],
  crown:['One of the largest ships of her time. Capsizes in a turn under too much sail, explodes and sinks within minutes. Her wreck was found in 1980','Eines der größten Schiffe ihrer Zeit. Kentert bei einer Wende unter zu vielen Segeln, explodiert und sinkt in wenigen Minuten. Ihr Wrack wurde 1980 gefunden'],
  merkurius:['Badly hit at the waterline, gets away','An der Wasserlinie schwer getroffen, entkommt'],
  away:['Gets away to the skerries of Stockholm','Entkommt in die Schären vor Stockholm'],
  beached:['Has to be run ashore on Öland to keep her from sinking, is repaired and reaches Kalmar','Muss auf Öland auf den Strand gesetzt werden, um nicht zu sinken, wird repariert und erreicht Kalmar'],
  taken:['Taken by the allies','Von den Verbündeten erobert'],
  apple:['Gets away, but sinks at her anchorage near Dalarö on 5 June, old style','Entkommt, sinkt aber am 5. Juni alten Stils an ihrem Ankerplatz bei Dalarö'],
  unicorn:['Taken by the Dordrecht in the pursuit','Bei der Verfolgung von der Dordrecht erobert']
}

const paths=squadrons([
  ['CHU CIV GYL ASO DEL NEL KOB LIN CHV TLO OST CHA ENI FRI SFA CHR DLF WAE DOR ACK GID JUS NHO UTR','0 338 540 20; 1 408 350 18; 1.6 430 275 18',12.5],
  ['CHU CIV GYL ASO DEL NEL KOB LIN','2.2 462 215 45 12; 2.9 545 225 65 12; 3.6 600 245 80 12 100; 4.4 640 262 80 12 90; 5 700 230 60 12; 6 850 130 50 12; 7 960 60 60 12'],
  ['OST CHA ENI FRI SFA CHR','2.2 442 372 15 13 40; 2.8 478 415 15 13 90; 3.4 515 425 15 13 80; 4.2 560 415 15 13 40; 5 700 385 25 13; 6 850 260 30 13; 7 950 140 30 13'],
  ['DLF WAE DOR ACK GID JUS NHO UTR','2.2 408 490 15 13 40; 2.8 440 540 15 13 100; 3.4 480 545 15 13 90; 4.2 530 535 15 13 40; 5 650 500 25 13; 6 810 380 30 13; 7 925 250 30 13'],
  ['SVD SOL SAT HIE NEP JAR VEN HER KRO MAR MER JUP WRA CES DRK EKO APP NYC VIK WIS CAR ENH FEN','0 440 585 18; 1 502 372 18; 1.35 518 312 18',12.5],
  ['MAR MER JUP WRA CES DRK EKO','2.05 478 440 15 13 200; 2.6 500 470 15 13 170; 3.4 552 445 15 13 80; 4.2 600 430 15 13 35; 5 745 370 25 13; 6 925 230 30 13; 7 1035 80 30 13'],
  ['APP NYC VIK CAR','2.05 440 548 15 13 200; 2.6 470 570 15 13 160; 3.4 522 560 15 13 80; 4.2 575 545 15 13 35; 5 725 480 25 13; 6 920 345 30 13; 7 1055 190 30 13']
],`
CHU 2.8 7 2.8 535 262 90; 3.3 575 285 150; 3.9 588 305 170; 4.6 594 318 175; 5.2 600 328 170; 6 612 335 150; 7 620 340 150
CHV 1.7 7 2.1 478 335 60; 2.6 517 332 40; 3.2 532 336 15; 4 540 332 15; 4.7 545 330 15; 5.2 528 300 340; 6 535 290 30; 7 545 280 30
TLO 1.7 7 2.1 470 355 60; 2.6 512 352 50; 3.2 540 356 20; 4 548 352 20; 4.7 552 351 20; 5.3 548 385 170; 6 560 400 100; 7 570 400 90
ASO 3.6 7 3.7 586 262 130; 4.3 596 278 130; 4.8 600 284 130; 5.6 625 290 90; 6.2 690 290 70; 7 735 285 70
GID 3.5 7 4 540 480 50; 4.55 575 410 25; 5 604 358 15; 5.4 616 338 10; 6 624 330 10; 7 632 326 10
DOR 4.6 7 5 672 480 40; 5.6 770 410 50; 6.2 868 332 50; 6.6 888 318 50; 7 896 312 50
HOE 0 7 0 368 600 18; 1 430 415 18; 2 460 330 60; 3 500 300 80; 4 520 312 90; 4.7 540 320 110; 4.95 551 326 120; 5.4 551 326 120
SVD 1.5 7 1.7 528 288 350; 2 534 278 40; 2.4 548 296 110; 3 552 328 20; 4 562 325 15; 5.4 566 323 15
SOL 1.5 7 1.7 516 302 350; 2.1 526 296 40; 2.6 565 300 60; 3.2 575 305 40; 3.8 640 270 50; 4.6 760 210 55; 5.4 900 140 55; 6.2 1040 70 60; 7 1165 30 70
SAT 1.5 7 1.7 512 316 350; 2.1 522 312 50; 2.6 572 316 60; 3.3 580 322 40; 4 650 295 50; 4.8 780 235 55; 5.6 920 165 55; 6.4 1060 90 60; 7 1160 50 70
HIE 1.5 7 1.7 510 330 0; 2.2 540 372 100; 2.9 570 360 50; 3.6 576 342 20; 4.6 580 338 15; 5.2 590 345 40; 5.8 660 345 60; 6.4 760 300 55; 7 860 245 55
NEP 1.5 7 1.7 506 342 0; 2.2 552 385 100; 2.9 590 370 50; 3.6 598 344 10; 4.6 604 336 10; 6 612 326 10; 7 620 322 10
JAR 1.5 7 1.7 503 354 0; 2.2 560 400 100; 2.9 604 370 40; 3.6 606 312 10; 4.4 610 296 10; 4.9 612 290 10; 5.6 640 292 60; 6.2 706 296 70; 7 752 291 70
VEN 1.5 7 1.7 500 366 0; 2.2 548 412 110; 2.9 590 400 60; 3.6 625 385 45; 4.4 730 320 50; 5.2 860 240 55; 6 990 150 55; 6.6 1090 95 60; 7 1155 72 65
HER 1.4 7 1.8 520 400 70; 2.4 600 400 80; 3.2 730 350 65; 4 860 280 60; 5 1020 190 60; 6 1175 100 60
KRO 1.3 2.3 1.35 482 402 10; 1.7 481 397 320; 1.9 479 398 250; 2.1 476 399 212; 2.3 475 400 208
WIS 1.4 7 1.8 455 535 90; 2.4 530 560 80; 3.2 660 510 65; 4 800 420 60; 5 960 310 55; 6 1110 200 55; 6.6 1185 140 55
FEN 1.4 7 1.8 440 590 90; 2.4 520 600 85; 3.2 660 570 70; 4 800 490 65; 5 980 370 55; 6 1140 250 55; 6.4 1190 215 55
ENH 1.4 7 1.8 430 565 120; 2.4 490 600 100; 3.4 560 590 60; 4.2 620 550 50; 5 720 480 50; 5.8 820 390 50; 6.4 880 335 50; 7 902 320 50
DRK 4 7 4.3 590 520 40; 5 640 560 120; 6 660 590 90; 7 670 595 90
EKO 3.6 7 3.8 580 505 60; 4.6 630 470 50; 5.3 660 450 60; 7 690 440 60`)

export default seaBattle({
  old:true,paths,gone:{HER:5.95,WIS:6.55,FEN:6.35,HOE:5.4},
  id:'oland',title:['Battle of Öland','Seeschlacht vor Öland'],colours:['#a81f2d','#2459a8','#b86a08'],
  commands:['Tromp and Juel','Creutz','Almonde'],
  plan:{height:900,drawn:true},
  armies:[['Danes and Norwegians','Dänen und Norweger'],['Swedes','Schweden'],['Dutch','Niederländer']],
  phases:[
    ['11:00',['Side by side up the coast','Seite an Seite die Küste hinauf'],['It is 11 June 1676, 1 June by the old calendar. The Swedish fleet runs north along Öland towards home, in a strong wind that is backing to the west. Danes and Dutch under Cornelis Tromp have slipped in between it and the shore and now have the wind.','Es ist der 11. Juni 1676, nach altem Kalender der 1. Juni. Die schwedische Flotte läuft an Öland entlang nach Norden, heimwärts, bei starkem Wind, der auf West dreht. Dänen und Niederländer unter Cornelis Tromp haben sich zwischen sie und die Küste geschoben und stehen nun in Luv.']],
    ['12:00',['A signal misunderstood','Ein missverstandenes Signal'],['The two flagships are level. Uggla, who leads the van in the Svärd, fires a gun to call back ships that are too far ahead. Creutz takes it for the signal to go about. He is a councillor of the realm and no seaman. “Where the deuce is Uggla going?” he exclaims, and orders the fleet to turn.','Die beiden Flaggschiffe liegen auf gleicher Höhe. Uggla, der auf der Svärd die Vorhut führt, ruft mit einem Schuss vorausgeeilte Schiffe zurück. Creutz hält das für das Signal zur Wende. Er ist Reichsrat und kein Seemann. „Wo zum Teufel will Uggla hin?“, ruft er und lässt die Flotte wenden.']],
    ['12:15',['The end of the Krona','Das Ende der Krona'],['The Krona turns with every sail set and the lower gun ports open. The wind presses her over, water pours in, she falls on her side. Then fire reaches the powder. Within minutes the flagship is gone, and of 842 men 41 live.','Die Krona dreht mit allen Segeln und offenen unteren Stückpforten. Der Wind drückt sie über, Wasser strömt ein, sie legt sich auf die Seite. Dann erreicht Feuer das Pulver. In wenigen Minuten ist das Flaggschiff verschwunden, und von 842 Mann leben 41.']],
    ['12:45',['Tromp sees his chance','Tromp sieht seine Chance'],['Some Swedes have turned, others have not. The Svärd swings away from the wreckage and loses her mainmast. Tromp bears down on her, Rodsteen and Niels Juel behind him. The first Swedish ships run for it.','Ein Teil der Schweden hat gewendet, der andere nicht. Die Svärd weicht den Trümmern aus und verliert den Großmast. Tromp fällt über sie her, hinter ihm Rodsteen und Niels Juel. Die ersten schwedischen Schiffe suchen das Weite.']],
    ['13:30',['Uggla holds out','Uggla hält aus'],['Admiral Clerck’s Sol and the Saturnus have dropped out. Three others come to help Uggla: Hieronymus, Neptunus and the little Järnvåg. He sets Tromp’s ship on fire twice.','Admiral Clercks Sol und die Saturnus sind ausgefallen. Drei andere kommen Uggla zu Hilfe: Hieronymus, Neptunus und die kleine Järnvåg. Zweimal gerät Tromps Schiff durch ihn in Brand.']],
    ['14:15',['The fireship','Der Brander'],['Uggla strikes. Tromp is just sending a boat when a Dutch fireship pays no heed to shouts and signals and lays herself alongside. The Svärd burns and blows up. About 50 of 670 men are saved. Uggla drowns.','Uggla streicht die Flagge. Tromp schickt gerade ein Boot, da legt sich ein niederländischer Brander trotz Zurufen und Signalen längsseits. Die Svärd brennt und fliegt in die Luft. Etwa 50 von 670 Mann werden gerettet. Uggla ertrinkt.']],
    [['Afternoon','Nachmittag'],['Every ship for herself','Rette sich, wer kann'],['Panic takes hold of the Swedes. Uggla’s three helpers have to surrender; the Hieronymus gets away in the dark. The Drake is run onto the beach of Öland so that she will not sink.','Panik ergreift die Schweden. Ugglas drei Helfer müssen sich ergeben, die Hieronymus entkommt im Dunkeln. Die Drake wird auf den Strand von Öland gesetzt, damit sie nicht sinkt.']],
    [['Evening','Abend'],['The sea is Danish','Das Meer ist dänisch'],['The rest reach the skerries of Stockholm, where the great Äpple still sinks at her anchorage. At the end of June a Danish army lands in Scania. The wreck of the Krona is found in 1980, with gold, clothes and musical instruments, today in the museum of Kalmar.','Der Rest erreicht die Schären vor Stockholm, wo die große Äpple noch am Ankerplatz sinkt. Ende Juni landet ein dänisches Heer in Schonen. Das Wrack der Krona wird 1980 gefunden, mit Gold, Kleidern und Musikinstrumenten, heute im Museum von Kalmar.']]
  ],
  ships,fates,
  grapples:[[4.9,5.4,'HOE','SVD',-17,3,90],[6.4,7,'DOR','ENH',-22,0,0]],
  guns:duels([.9,1.3,'CHV-KRO TLO-MAR LIN-HER'],[2.4,4.7,'CHV-SVD'],[2.6,4.6,'TLO-SVD'],[2.5,3.4,'CIV-SOL GYL-SAT CHU-SOL'],[2.9,4.4,'OST-MAR CHA-MER ENI-JUP FRI-WRA SFA-CES CHR-DRK DLF-APP WAE-NYC ACK-VIK JUS-CAR'],[3.4,4.6,'CHU-NEP TLO-HIE CIV-JAR'],[4.1,4.8,'ASO-JAR'],[4.3,4.95,'GID-NEP GID-HIE'],[2.7,3.5,'TLO-VEN OST-VEN']),
  fire:{CHV:[3.5,3.9],SVD:[4.95,5.4],HOE:[4.9,5.4]},blast:{KRO:2.2,SVD:5.4},sinking:{KRO:[1.75,2.4,-88,0]},
  fights:[[1.3,2.4,482,400,['The Krona capsizes','Die Krona kentert'],'KRO'],[2.4,5.4,555,330,['Uggla in the Svärd','Uggla auf der Svärd'],'SVD CHV TLO CHU SOL SAT'],[3.4,5,604,325,['Three come to help','Drei kommen zu Hilfe'],'HIE NEP JAR ASO GID'],[2.9,4.4,540,480,['General action','Allgemeiner Kampf'],'OST CHA ENI MAR MER JUP'],[5.6,7,890,290,['Pursuit','Verfolgung'],'DOR ENH']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:14,wind:255,winds:[[0,255],[1,268]],swell:260,ensigns:['danish','sweden','dutch'],jack:'danish',nations:[0,0,0],flags:{CHU:'danish',CHV:'dutch',TLO:'danish'},approach:[-1,1.5],moon:false,ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,54,150,.45,1.7,.3],[1,57,175,.5,1.8,.3],[2,57,182,.55,1.8,.3],[3,56,198,.5,1.7,.35],[4,52,216,.45,1.6,.35],[5,47,230,.45,1.5,.35],[6,30,264,.4,1.3,.35],[7,2,312,.35,1,.4]],
    shots:[[0,[400,680],4200,160,17],[1,'KRO',460,250,10],[2,'KRO',330,200,10],[3,'SVD',400,250,10],[4,'SVD',360,30,10],[5,'SVD',360,160,10],[6,'NEP',500,200,10],[7,'CHV',620,250,10]],
    views:[[['Whole battle','Ganze Schlacht'],[560,420],7600,250,28],['KRO'],['SVD'],['CHV'],['CHU'],['NEP'],['DLF'],['APP']]
  },
  totals:[[['Danes and Norwegians','Dänen und Norweger'],['With the Dutch 25 ships of the line and 10 frigates, 1,727 guns; 25 ships shown','Mit den Niederländern 25 Linienschiffe und 10 Fregatten, 1.727 Geschütze; 25 Schiffe gezeigt'],['No ship lost. Losses of men not recorded in total','Kein Schiff verloren. Verluste an Menschen nicht insgesamt überliefert']],
    [['Swedes','Schweden'],['26 ships of the line and 12 frigates, 2,184 guns; 23 ships shown','26 Linienschiffe und 12 Fregatten, 2.184 Geschütze; 23 Schiffe gezeigt'],['2 flagships blown up, 4 ships taken, 1 sunk later. More than 1,400 men dead in the two flagships alone','2 Flaggschiffe explodiert, 4 Schiffe erobert, 1 später gesunken. Allein auf den beiden Flaggschiffen über 1.400 Tote']],
    [['Dutch','Niederländer'],['Included above','Oben enthalten'],['1 fireship used up','1 Brander verbraucht']]],
  strengthNote:['Guns after Anderson.','Geschütze nach Anderson.'],
  notes:[
    ['Course, lists and losses follow R. C. Anderson, Naval Wars in the Baltic, and H. G. Guntelberg’s life of Niels Juel (1897). The sources give no clock times except for noon; the others are estimates.','Verlauf, Listen und Verluste folgen R. C. Anderson, Naval Wars in the Baltic, und dem Leben Niels Juels von Guntelberg (1897). Eine Uhrzeit nennen die Quellen nur für den Mittag, die anderen sind geschätzt.'],
    ['The Krona sinks here at the place of her wreck, about six kilometres off Hulterstad. Courses, the order of the Swedish line and the duels of the other ships are reconstructed. The flight went on for more than 200 kilometres to the north. The Drake was beached further along the coast than this map can show.','Die Krona sinkt hier an der Stelle ihres Wracks, etwa sechs Kilometer vor Hulterstad. Kurse, Reihenfolge der schwedischen Linie und die Duelle der übrigen Schiffe sind rekonstruiert. Die Flucht ging noch über 200 Kilometer weiter nach Norden. Die Drake wurde weiter entfernt auf den Strand gesetzt, als diese Karte zeigen kann.'],
    ['The 3D ships are typical of the 17th century, not portraits.','Die 3D-Schiffe sind typisch für das 17. Jahrhundert, keine Porträts.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],['Guntelberg, Niels Juel (1897)','https://archive.org/details/guntelberg-niels-juel']]
})
