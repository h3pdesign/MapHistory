import {seaBattle} from './build.js'
import {duels,squadrons} from './squadrons.js'
import ground,{shoals} from './kogebay-ground.js'

// The format of a ship is described in trafalgar.js. The Danes stand in the order of their line. The ways of the ships follow below.
const ships=`
LIN|0|50|Lindorm|Capt de Witt|50|9|2||||oak|afloat
NOR|0|84|Norske Løve|Vice-Admiral Henrik Span|86||||mt5.2||oak|span
FRE|0|54|Fredericus III|Capt Iver Hoppe|52|3|13||f5.7||oak|second
ANN|0|56|Anna Sophia|Admiral Markvor Rodsteen|58|6|17||||oak|markvor
CIV|0|54|Christianus IV|Capt Boomfeldt|54|7|10||||oak|afloat
HUM|0|50|Hummer|Capt Lund|37|2|8||||oak|afloat
DEL|0|50|Delmenhorst|Rear-Admiral Elers|50|3|12||||oak|afloat
HAV|0|frigate|Havmand|Capt Bang|30|0|0||||oak|afloat
CSA|0|50|Christiansand|Capt Falck|40|0|3||||oak|afloat
CHU|0|74|Churprinds|Vice-Admiral Christian Bjelke|74||||||oak|bjelke
ENI|0|62|Enighed|Capt Andreas Dreyer|62|4|32||||oak|dreyer
CHV|0|84|Christianus V|Admiral Niels Juel|84|8|36||mt4.7 zt4.9||oak|juel
NEP|0|50|Neptunus|Capt Gedde|42|0|0||||oak|helper
MAA|0|frigate|Maria|Capt Lazarusen|30|2|1||||oak|afloat
TLO|0|56|Tre Løver|Rear-Admiral Floris Carstensen|58|3|5||||oak|floris
POS|0|brig|Postillion|Capt van Flieringen|18||||||oak|afloat
SVN|0|56|Svan|Capt van Anten|58|9|13||||oak|afloat
GYL|0|56|Gyldenløve|Vice-Admiral Morsing|56|3|16||||oak|afloat
LOS|0|frigate|Loss|Capt Linneberg|30|1|1||||oak|afloat
CHR|0|54|Christiania|Capt Hoeck|54|5|7||||oak|afloat
TKR|0|68|Tre Kroner|Admiral Jens Rodsteen|68||||||oak|afloat
NEL|0|54|Nelleblad|Capt Jansen|52|5|10||||oak|afloat
CHA|0|54|Charlotte Amalie|Rear-Admiral Pibl|54|4|13||||oak|third
HFA|0|frigate|Hvide Falk|Capt Behn|26|1|0||||oak|afloat
SFA|0|50|Svenske Falk|Capt Schinckel|40|2|8||||oak|afloat
CTS|0|frigate|Charitas||32||||||oak|charitas
DRK|1|64|Drake|Capt Taube|64||||m2.5|2.75|oakBlue|drake
CES|1|60|Cesar|Capt Pettersen|60|||110 killed and wounded~110 Tote und Verwundete|mt2.8|3.3|oakBlue|cesar
MAR|1|72|Mars|Capt Dunkark|72|||214 killed and wounded~214 Tote und Verwundete|m3 ft2.8|3.45|oakBlue|mars
MER|1|66|Merkurius|Capt Ankarhjelm|66||||||oakBlue|malmo
KAL|1|62|Kalmar|Capt Bogmann|62||||||oakBlue|burnt
HIE|1|72|Hieronymus|Capt Taube|72||||||oakBlue|malmo
FLV|1|56|Flygande Varg|Capt Wils|56|||||7.7|oakBlue|wolf
SOL|1|72|Sol|Admiral Hans Clerck|72||||||oakBlue|away
VEN|1|64|Venus|Vice-Admiral Sparre|64||||mt5||oakBlue|sparre
HER|1|54|Herkules||54||||||oakBlue|cut
SLE|1|54|Svenska Lejon|Capt Coyet|52||||mt5.4|6.6|oakBlue|lion
SPE|1|50|Spes||46||||||oakBlue|cut
FEN|1|frigate|Fenix|Capt Ekeberg|34||||||oakBlue|away
KDA|1|frigate|Konung David|Capt Printz|32||||||oakBlue|away
VIC|1|84|Victoria|Admiral Evert Horn|84||||||oakBlue|horn
WRA|1|60|Wrangel|Vice-Admiral Gustaf Horn|60||||||oakBlue|away
SAT|1|64|Saturnus|Rear-Admiral Clerck|64||||||oakBlue|away
WIS|1|56|Wismar|Capt Appelbom|58||||||oakBlue|away
RIG|1|50|Riga|Capt Grönwald|45||||||oakBlue|away
HJO|1|frigate|Hjort|Capt Skotte|34||||||oakBlue|away
FRA|1|frigate|Fredrika Amalia|Capt Wering|34||||||oakBlue|away
NYC|1|84|Nyckel|Admiral Hans Wachtmeister|84||||||oakBlue|away
JUP|1|68|Jupiter|Vice-Admiral von Rosenfeldt|68||||||oakBlue|away
AND|1|54|Andromeda||52||||||oakBlue|away
GUS|1|50|Gustavus||48||||||oakBlue|away
SOM|1|frigate|Sol (merchantman)~Sol (Handelsschiff)|Capt Hysing|32||||||oakBlue|away
SAL|1|frigate|Salvator|Capt Olsen|32||||||oakBlue|away`

const fates={
  afloat:['Stays afloat. The Danes lose no ship','Bleibt flott. Die Dänen verlieren kein Schiff'],
  span:['Helps to take the Drake, later loses her main topmast in the pursuit','Hilft bei der Eroberung der Drake, verliert später bei der Verfolgung die Großmarsstenge'],
  second:['Juel’s second flagship. Soon as badly shot up as the first','Juels zweites Flaggschiff. Bald ebenso zerschossen wie das erste'],
  third:['Juel’s third flagship, from which he leads the pursuit','Juels drittes Flaggschiff, von dem aus er die Verfolgung leitet'],
  markvor:['Takes the Drake with the Norske Løve and with help from guns on the shore','Erobert mit der Norske Løve und mit Hilfe von Geschützen am Ufer die Drake'],
  bjelke:['Takes the Cesar','Erobert die Cesar'],
  dreyer:['Supports Juel’s flagship and takes the Svenska Lejon in the pursuit','Steht Juels Flaggschiff bei und erobert bei der Verfolgung die Svenska Lejon'],
  juel:['Breaks through the Swedish line. With five feet of water in the hold she has to leave the fight, and Juel moves to the Fredericus III','Durchbricht die schwedische Linie. Mit fünf Fuß Wasser im Raum muss sie den Kampf verlassen, und Juel wechselt auf die Fredericus III'],
  helper:['Supports Juel’s flagship','Steht Juels Flaggschiff bei'],
  floris:['Takes the Mars','Erobert die Mars'],
  charitas:['Sent out from Copenhagen. Takes the Flygande Varg on the Falsterbo Reef','Aus Kopenhagen nachgeschickt. Erobert die Flygande Varg auf dem Falsterbo-Riff'],
  drake:['Runs hard aground off Stevns and has to surrender','Läuft vor Stevns fest auf Grund und muss sich ergeben'],
  cesar:['Left behind to help the Drake, taken by the Churprinds','Zur Hilfe für die Drake zurückgelassen, von der Churprinds erobert'],
  mars:['Left behind to help the Drake, taken by the Tre Løver','Zur Hilfe für die Drake zurückgelassen, von der Tre Løver erobert'],
  malmo:['Flees to Malmö and is taken there by the Dutch the next day','Flieht nach Malmö und wird dort am nächsten Tag von den Niederländern erobert'],
  burnt:['Flees to Malmö and is burnt there the next day','Flieht nach Malmö und verbrennt dort am nächsten Tag'],
  wolf:['Follows the main fleet, runs onto the Falsterbo Reef and is taken in the night by the Charitas','Folgt der Hauptflotte, läuft auf das Falsterbo-Riff und wird in der Nacht von der Charitas erobert'],
  sparre:['Cut off by Juel with other ships of the rear, gets through','Von Juel mit anderen Schiffen der Nachhut abgeschnitten, schlägt sich durch'],
  cut:['Cut off by Juel in the rear, gets through','Von Juel in der Nachhut abgeschnitten, schlägt sich durch'],
  lion:['Taken by the Enighed in the pursuit','Bei der Verfolgung von der Enighed erobert'],
  horn:['Flagship of Field Marshal Horn, who has never commanded at sea before. Escapes to Bornholm','Flaggschiff von Feldmarschall Horn, der nie zuvor zur See befohlen hat. Entkommt nach Bornholm'],
  away:['Escapes towards Bornholm','Entkommt Richtung Bornholm']
}

const swedes='SOL VEN HER SLE SPE FEN KDA NYC JUP AND GUS SOM SAL VIC WRA SAT WIS RIG HJO FRA',danes='LIN NOR FRE ANN CIV HUM DEL HAV CSA CHU ENI CHV NEP MAA TLO POS SVN GYL LOS CHR TKR NEL CHA HFA SFA'
const paths=squadrons([
  ['DRK CES MAR MER KAL HIE FLV '+swedes,'0 320 770 315; .9 225 675 315',8],
  [danes,'0 305 720 315; 1 214 600 325; 1.15 206 587 335',8],
  [danes,'1.6 218 566 318 8 40; 1.9 238 566 310 8 90; 2.6 325 590 280 8 100; 3.4 445 598 280 8 100; 4.2 560 598 282 8 102; 4.8 640 606 285 8 110; 5.4 716 640 290 8 125; 6.1 808 700 300 8 125; 7 925 775 300 8 120'],
  [swedes,'1.3 262 700 315 8 330; 1.75 286 706 310 8 70; 2.05 308 676 301 8 85; 2.5 352 642 286 8 100; 3.2 452 625 280 8 100; 4.2 600 626 283 8 105; 4.8 672 648 288 8 118; 5.4 748 690 295 8 128; 6.1 852 768 300 8 125; 7 985 850 300 8 120']
],`
DRK .8 8 .95 210 664 312; 1.15 206 661 310; 8 206 661 310
CES .8 8 1 226 684 315; 1.6 226 690 330; 2.6 232 682 20; 3.3 240 676 30; 8 246 670 40
MAR .8 8 1 236 694 315; 1.6 240 704 340; 2.4 256 690 40; 3.4 274 668 50; 8 284 662 60
MER .8 8 1 244 706 315; 1.7 260 700 20; 2.4 262 640 5; 3.1 268 545 15; 4 350 440 40; 5 470 320 45; 6 600 200 45; 7 725 90 50; 7.7 800 20 48
KAL .8 8 1 252 716 315; 1.7 272 712 20; 2.4 274 652 5; 3.1 280 558 15; 4 364 452 40; 5 484 332 45; 6 614 212 45; 7 738 102 50; 7.7 814 32 48
HIE .8 8 1 262 726 315; 1.7 284 722 20; 2.4 287 664 5; 3.1 294 572 15; 4 378 464 40; 5 498 344 45; 6 628 224 45; 7 752 114 50; 7.7 828 44 48
FLV .8 8 1 270 736 315; 1.7 296 738 60; 2.4 370 720 95; 3 455 716 90; 4 600 704 88; 5 745 672 75; 6 885 616 65; 7 1020 550 70; 7.5 1086 528 75; 8 1090 527 75
ANN 1.7 6.3 2.1 232 634 200; 2.8 222 646 215; 3.2 250 622 90; 4 370 588 95; 4.8 530 581 98; 5.4 650 614 110; 6.2 800 702 121
NOR 1.7 6.3 2.1 222 626 210; 2.8 214 637 215; 3.2 236 610 90; 4 352 574 95; 4.8 510 567 98; 5.4 630 600 110; 6.2 787 694 121
CHU 1.6 8 2 272 634 110; 2.6 262 666 230; 3.2 257 673 220; 4 262 660 230; 8 262 656 230
TLO 1.6 8 2 310 640 110; 2.6 300 668 230; 3.4 291 664 230; 4.2 298 654 230; 8 302 650 230
CHV 4 8 4.3 648 612 120; 4.8 696 650 140; 5.3 720 668 100; 5.8 735 655 40; 6.6 720 625 330; 8 700 600 330
ENI 4 8 4.3 638 604 115; 4.8 684 640 135; 5.4 760 665 120; 6 850 712 125; 6.6 925 776 125; 7 936 786 125; 8 940 789 125
NEP 4 7 4.3 660 610 115; 4.8 708 640 130; 5.4 745 658 110; 6.1 800 672 110; 7 880 700 110
FRE 4.6 8 5 672 618 110; 5.5 742 645 120; 6.1 815 692 120; 6.7 850 700 60; 7.4 855 680 10; 8 850 665 350
CHA 5 7 5.4 770 640 120; 6.1 862 716 125; 7 970 790 122
SLE 5 8 5.4 768 700 125; 6 858 752 125; 6.6 930 790 120; 7 946 797 120; 8 952 799 120
CTS 0 8 5 1000 300 160; 6.4 1050 370 165; 7.3 1074 490 175; 7.7 1080 514 170; 8 1080 515 170`)
// The fleeing ships and the pursuers go on to the south-east.
for(const code of (swedes+' '+danes).split(' ')){const [t,x,y,h]=paths[code].at(-1),[dx,dy]=swedes.includes(code)?[55,32]:[45,25];if(t<8)paths[code].push([8,x+dx,y+dy,h])}

export default seaBattle({
  old:true,paths,gone:{MER:7.6,KAL:7.6,HIE:7.6},since:{CTS:6},
  id:'kogebay',title:['Battle of Køge Bay, 1677','Seeschlacht in der Køgebucht 1677'],colours:['#a81f2d','#2459a8'],
  commands:['Niels Juel','Horn'],
  plan:{height:1000,drawn:true},
  armies:[['Danes and Norwegians','Dänen und Norweger'],['Swedes','Schweden']],
  phases:[
    ['05:00',['Towards the cliffs','Auf die Klippen zu'],['It is 11 July 1677, 1 July by the old calendar. The Swedes want to beat Niels Juel before the Dutch join him. Field Marshal Horn has 31 ships and the wind, Juel has 25 with a quarter fewer guns. Side by side the two lines steer for the coast of Zealand. The Swedish fireships are towed aside.','Es ist der 11. Juli 1677, nach altem Kalender der 1. Juli. Die Schweden wollen Niels Juel schlagen, bevor die Niederländer zu ihm stoßen. Feldmarschall Horn hat 31 Schiffe und den Wind, Juel 25 mit einem Viertel weniger Geschützen. Seite an Seite halten die beiden Linien auf die Küste von Seeland zu. Die schwedischen Brander werden beiseitegeschleppt.']],
    ['06:30',['The Drake runs aground','Die Drake läuft auf Grund'],['Juel keeps close along the shore, and to stay on his windward side the Swedes have to go closer still. Off the white cliffs of Stevns the Drake is stuck fast.','Juel läuft dicht am Ufer entlang, und wer in Luv von ihm bleiben will, muss noch näher heran. Vor den weißen Klippen von Stevns sitzt die Drake fest.']],
    ['07:30',['Horn divides his fleet','Horn teilt seine Flotte'],['Horn leaves six ships with the Drake and turns east for open water. Juel has to choose. He sends Markvor Rodsteen with the Anna Sophia and the Norske Løve against the stragglers and goes after Horn with the rest.','Horn lässt sechs Schiffe bei der Drake zurück und dreht nach Osten ins freie Wasser. Juel muss sich entscheiden. Er schickt Markvor Rodsteen mit der Anna Sophia und der Norske Løve gegen die Zurückgelassenen und setzt mit den übrigen Horn nach.']],
    ['08:30',['Three prizes','Drei Prisen'],['Guns on the beach help to subdue the Drake. The Churprinds takes the Cesar, the Tre Løver the Mars. Three Swedes escape north to Malmö, the Flygande Varg runs after the main fleet.','Geschütze am Strand helfen, die Drake niederzukämpfen. Die Churprinds erobert die Cesar, die Tre Løver die Mars. Drei Schweden entkommen nach Norden Richtung Malmö, die Flygande Varg läuft der Hauptflotte nach.']],
    ['10:00',['Juel breaks the line','Juel durchbricht die Linie'],['The wind goes round to the west and north-west, and now the Danes have it. Juel drives into the Swedish line and cuts off its rear with Vice-Admiral Sparre. It is one of the first times that a fleet breaks an enemy line on purpose.','Der Wind dreht auf West und Nordwest, und jetzt steht Juel in Luv. Er stößt in die schwedische Linie hinein und schneidet ihr Ende mit Vizeadmiral Sparre ab. Es ist eines der ersten Male, dass eine Flotte die gegnerische Linie mit Absicht durchbricht.']],
    ['11:00',['Three flagships in one morning','Drei Flaggschiffe an einem Vormittag'],['The Christianus V has five feet of water in her hold. Juel has himself rowed to the Fredericus III and, when she too is wrecked, to the Charlotte Amalie. Rodsteen’s ships are back at his side.','Die Christianus V hat fünf Fuß Wasser im Raum. Juel lässt sich zur Fredericus III rudern und, als auch sie zerschossen ist, zur Charlotte Amalie. Rodsteens Schiffe sind wieder bei ihm.']],
    ['12:00',['Flight to Bornholm','Flucht nach Bornholm'],['In complete disorder the Swedes run before the wind. Andreas Dreyer catches the Svenska Lejon with the Enighed.','In völliger Unordnung laufen die Schweden vor dem Wind davon. Andreas Dreyer holt mit der Enighed die Svenska Lejon ein.']],
    [['Night','Nacht'],['On the Falsterbo Reef','Auf dem Falsterbo-Riff'],['The Flygande Varg has run onto the reef and falls to the little Charitas. Juel follows the others until they are out of sight in the morning.','Die Flygande Varg ist auf das Riff gelaufen und fällt der kleinen Charitas zu. Juel verfolgt die anderen, bis sie am Morgen außer Sicht sind.']],
    [['The next day','Der nächste Tag'],['The greatest victory of the Danish navy','Der größte Sieg der dänischen Flotte'],['The Dutch arrive at last and deal with the three ships at Malmö: two are taken, the new Kalmar burns. Sweden has lost eight large ships and, prisoners included, some 4,000 men. The Baltic belongs to the Danes until the peace of 1679, which gives them nothing for it.','Endlich kommen die Niederländer und erledigen die drei Schiffe vor Malmö: Zwei werden erobert, die neue Kalmar brennt. Schweden hat acht große Schiffe und mit den Gefangenen rund 4.000 Mann verloren. Die Ostsee gehört den Dänen bis zum Frieden von 1679, der ihnen dafür nichts einbringt.']]
  ],
  ships,fates,
  grapples:[],
  guns:duels([.15,1.1,'LIN-DRK NOR-CES FRE-MAR ANN-MER CIV-KAL HUM-HIE DEL-FLV CSA-SOL CHU-VEN ENI-HER CHV-SLE NEP-SPE TLO-NYC SVN-JUP GYL-AND CHR-VIC TKR-WRA NEL-SAT CHA-WIS'],[1.8,2.7,'ANN-DRK NOR-DRK'],[2.2,3.2,'CHU-CES TLO-MAR'],[2.4,4,'LIN-SOL FRE-VEN CIV-HER DEL-SLE CSA-SPE ENI-NYC CHV-JUP NEP-AND SVN-GUS GYL-VIC CHR-WRA TKR-SAT NEL-WIS CHA-RIG'],[4.1,5.2,'LIN-VEN FRE-SOL CIV-HER DEL-SLE CSA-SPE ENI-JUP CHV-NYC NEP-AND SVN-GUS GYL-VIC CHR-WRA TKR-SAT'],[5.2,6,'FRE-NYC ENI-SLE CIV-VEN CHA-JUP NOR-SOL ANN-HER TKR-VIC'],[6,6.5,'ENI-SLE CHA-AND']),
  fights:[[.1,1.2,300,740,['Side by side','Seite an Seite'],'LIN NOR DRK CES CHV SLE'],[1.2,2.8,212,655,['The Drake aground','Die Drake auf Grund'],'DRK ANN NOR'],[2.2,3.5,262,680,['Cesar and Mars are taken','Cesar und Mars werden erobert'],'CHU CES TLO MAR'],[2.6,4.1,520,612,['Running fight to the east','Laufendes Gefecht nach Osten'],'CHV ENI NYC VIC GYL'],[4.1,5.5,690,650,['Juel breaks through','Juel bricht durch'],'CHV ENI NEP FRE VEN HER'],[6,7,935,790,['The Svenska Lejon is caught','Die Svenska Lejon wird eingeholt'],'ENI SLE'],[7.2,8,1090,520,['On the reef','Auf dem Riff'],'FLV CTS']],
  sea:{
    printed:0,keep:[[0,0,1200,1000]],
    metres:16,wind:202,winds:[[0,202],[2,215],[3.6,255],[4.2,290],[6,315]],swell:210,ensigns:['danish','sweden'],jack:'danish',nations:[0,0],flags:{CHV:'danish'},approach:[-1,.6],moon:false,ground,shoals,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,10,62,.3,.7,.4],[1,22,80,.3,.7,.35],[2,31,92,.3,.7,.3],[3,39,106,.3,.7,.3],[4,51,132,.35,.8,.3],[5,55,155,.35,.8,.3],[6,57,180,.4,.8,.3],[6.7,4,305,.35,.7,.4],[7,-7,328,.35,.7,.4],[7.4,-8,345,.35,.7,.4],[8,30,92,.3,.5,.3]],
    shots:[[0,[380,820],4600,60,17],[1,'DRK',520,40,10],[2,'DRK',420,70,9],[3,'MAR',420,220,9],[4,'CHV',520,30,10],[5,'CHV',460,330,9],[6,'ENI',560,240,10],[7,'FLV',480,280,10],[8,'CHV',600,220,10]],
    views:[[['Whole battle','Ganze Schlacht'],[560,640],9500,20,28],['CHV'],['DRK'],['MAR'],['CES'],['VIC'],['NYC'],['ENI'],['FLV']]
  },
  totals:[[['Danes and Norwegians','Dänen und Norweger'],['25 ships with 1,267 guns and about 6,500 men, all shown, and the Charitas','25 Schiffe mit 1.267 Geschützen und etwa 6.500 Mann, alle gezeigt, dazu die Charitas'],['No ship lost. 76 killed and 211 wounded reported by 21 ships, about 400 in all','Kein Schiff verloren. 76 Tote und 211 Verwundete von 21 Schiffen gemeldet, insgesamt etwa 400']],
    [['Swedes','Schweden'],['31 ships with 1,701 guns; 27 shown','31 Schiffe mit 1.701 Geschützen; 27 gezeigt'],['8 large ships and some small craft with the next day. About 4,000 men, most of them prisoners','Mit dem folgenden Tag 8 große Schiffe und einige kleine. Etwa 4.000 Mann, meist Gefangene']]],
  strengthNote:['Guns after Anderson; captains after Guntelberg.','Geschütze nach Anderson, Kommandanten nach Guntelberg.'],
  notes:[
    ['Course, lists and losses follow R. C. Anderson, Naval Wars in the Baltic, and H. G. Guntelberg’s life of Niels Juel (1897). They give five o’clock for the start and noon for the flight; the hours between are estimates. Anderson’s Swedish order names a Sol of 32 guns beside the flagship Sol.','Verlauf, Listen und Verluste folgen R. C. Anderson, Naval Wars in the Baltic, und dem Leben Niels Juels von Guntelberg (1897). Sie nennen fünf Uhr für den Beginn und Mittag für die Flucht, die Stunden dazwischen sind geschätzt. Andersons schwedische Liste kennt neben dem Flaggschiff Sol eine zweite Sol mit 32 Geschützen.'],
    ['The courses, the Swedish order and the duels are reconstructed, and the ships sail closer together than they did. So that the long chase fits in, the 3D view shortens the distances on the chart by a third. In the text several Danish ships drop to leeward during the night before; here they keep their places.','Kurse, schwedische Reihenfolge und Duelle sind rekonstruiert, und die Schiffe segeln dichter beieinander als damals. Damit die lange Verfolgung Platz findet, sind die Entfernungen der Karte in der 3D-Ansicht um ein Drittel verkürzt. Nach dem Text waren mehrere dänische Schiffe in der Nacht zuvor nach Lee abgetrieben, hier halten sie ihren Platz.'],
    ['The 3D ships are typical of the 17th century, not portraits.','Die 3D-Schiffe sind typisch für das 17. Jahrhundert, keine Porträts.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],['Guntelberg, Niels Juel (1897)','https://archive.org/details/guntelberg-niels-juel']]
})
