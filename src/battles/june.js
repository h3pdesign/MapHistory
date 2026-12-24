import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. The courses begin with the fight; course() below adds the approach.
const ships=`
CAE|0|80|HMS Caesar|Capt Molloy|80|18|71||||yellow2|stay
3.2 104 418 280; 5 98 408 275; 5.6 100 380 350; 6.5 150 330 60; 7.5 330 300 80; 10 420 330 90
BLR|0|74|HMS Bellerophon|Capt Hope · Rear-Admiral Pasley|74|4|27||ft5.1 mt5.2||yellow2|afloat
3.3 146 352 280; 5.2 142 350 272; 6.5 170 352 280; 10 260 380 90
LEV|0|74|HMS Leviathan|Capt Lord Hugh Seymour|74|10|33||||yellow2|afloat
3.4 184 350 280; 4.6 174 350 270; 5.6 186 346 270; 6.3 330 290 80; 7.5 632 262 85; 8.3 700 262 85; 10 660 330 90
RUS|0|74|HMS Russell|Capt Payne|74|8|26||ft4.7||yellow2|afloat
3.4 224 352 280; 4.6 214 350 270; 5.6 210 336 300; 7 260 300 60; 10 360 380 90
SOV|0|100|HMS Royal Sovereign|Capt Nicholls · Vice-Admiral Graves|100|14|44||||chequer|afloat
3.4 264 358 285; 4.8 252 352 270; 5.5 262 330 330; 6.3 440 276 80; 7.5 748 258 85; 8.3 815 258 85; 10 740 330 90
MRL|0|74|HMS Marlborough|Capt Berkeley|74|29|90||z4.9 f5 m5.1||yellow2|afloat
3.5 316 356 320; 3.8 314 330 325; 4.1 302 316 275; 5.8 300 306 270; 6.4 306 310 200; 7.4 318 390 180; 10 330 440 90
DFC|0|74|HMS Defence|Capt Gambier|74|18|39||m4.2 z4.3 f4.9||yellow2|afloat
3.05 360 366 320; 3.35 354 322 325; 3.7 346 300 290; 5.5 350 290 275; 6.4 352 298 200; 7.5 380 390 180; 10 400 440 90
IMG|0|98|HMS Impregnable|Capt Westcott · Rear-Admiral Caldwell|98|7|24||mt4.9||chequer|afloat
3.6 390 382 285; 5 382 372 270; 7 420 350 80; 10 500 390 90
TRE|0|74|HMS Tremendous|Capt Pigott|74|3|8||||yellow2|afloat
3.6 428 398 285; 5 420 388 270; 7 470 340 80; 10 540 360 90
BAR|0|98|HMS Barfleur|Capt Collingwood · Rear-Admiral Bowyer|98|9|25||||chequer|afloat
3.5 466 356 285; 5 458 352 270; 5.7 490 326 60; 6.4 600 280 80; 7.5 864 254 85; 8.3 930 254 85; 10 820 330 90
INV|0|74|HMS Invincible|Capt Pakenham|74|14|31||mt4.6||yellow2|afloat
3.4 572 358 285; 4.4 572 350 270; 5.4 590 344 275; 7 590 350 80; 10 640 390 90
CUL|0|74|HMS Culloden|Capt Schomberg|74|2|5||||yellow2|afloat
3.6 512 398 285; 5 506 390 270; 7 540 350 80; 10 580 420 90
GIB|0|80|HMS Gibraltar|Capt Mackenzie|80|2|12||||yellow2|afloat
3.6 550 398 285; 5 542 392 270; 7 570 390 80; 10 620 430 90
QCH|0|100|HMS Queen Charlotte|Capt Curtis · Admiral Howe|100|14|29||ft4.35 mt5.3||chequer|afloat
3.3 662 372 315; 3.75 640 340 325; 4 630 320 310; 4.3 618 308 275; 5.2 588 306 270; 5.7 590 296 330; 6.3 700 272 80; 7.5 980 250 85; 8.3 1045 250 85; 10 900 330 90
BRU|0|74|HMS Brunswick|Capt John Harvey|74|44|114||z5.4||yellow2|brunswick
3.4 742 364 320; 4 734 341 290; 5.2 736 300 330; 7.15 738 232 350; 8 730 196 350; 10 744 60 0
VAL|0|74|HMS Valiant|Capt Pringle|74|2|9||||yellow2|afloat
3.5 784 384 285; 4.8 776 374 270; 5.6 790 330 60; 6.4 860 290 80; 7.5 1095 246 88; 8.3 1130 250 100; 10 980 330 100
ORI|0|74|HMS Orion|Capt Duckworth|74|5|24||mt4.8||yellow2|afloat
3.4 824 356 285; 4.6 816 350 270; 6 812 344 270; 7 830 330 80; 10 860 390 90
QUE|0|98|HMS Queen|Capt Hutt · Rear-Admiral Gardner|98|36|67||m5 zt5.1||chequer|afloat
3.4 846 362 285; 4 882 354 80; 4.4 902 344 280; 5.3 896 316 275; 6 900 276 300; 7 906 246 270; 7.6 880 280 250; 10 880 430 90
RAM|0|74|HMS Ramillies|Capt Henry Harvey|74|2|7||||yellow2|afloat
3.6 866 396 285; 4.8 850 386 280; 5.8 822 330 320; 6.6 796 280 310; 7.2 764 250 300; 7.6 758 240 300; 8.1 696 248 285; 10 690 270 90
ALF|0|74|HMS Alfred|Capt Bazely|74|0|8||||yellow2|afloat
3.6 920 398 285; 5 912 390 270; 6.4 880 330 300; 7.4 830 238 310; 8.5 786 204 320; 9.6 780 166 0; 10 780 160 0
MTG|0|74|HMS Montagu|Capt Montagu|74|4|13||||yellow2|afloat
3.4 948 354 285; 5 940 350 270; 7 960 350 80; 10 940 390 90
RGE|0|100|HMS Royal George|Capt Domett · Vice-Admiral Hood|100|20|72||f5 mt5.1 zt5.2||chequer|afloat
3.4 1046 360 315; 3.8 1036 326 325; 4.2 1026 308 285; 5.4 1024 296 270; 7 1040 320 180; 10 1030 400 90
MAJ|0|74|HMS Majestic|Capt Cotton|74|3|18||||yellow2|afloat
3.6 1002 394 285; 5 1000 384 270; 5.6 1030 366 60; 6.2 1054 352 270; 10 1060 356 270
GLO|0|98|HMS Glory|Capt Elphinstone|98|13|39||ft5||chequer|afloat
3.7 1092 366 315; 4.15 1078 326 325; 4.5 1068 308 285; 5.4 1062 300 270; 7 1090 330 180; 10 1090 400 90
THU|0|74|HMS Thunderer|Capt Bertie|74|0|0||||yellow2|stay
3.6 1130 420 285; 5 1122 412 270; 5.8 1120 350 340; 6.5 1080 268 60; 7.5 1130 200 90; 8.3 1140 212 100; 10 1120 330 180
LAT|0|frigate|HMS Latona|Capt Thornbrough|38||||||yellow1|afloat
0 260 740 315; 2 230 620 330; 4 180 440 300; 5.4 170 380 300; 7 180 372 90; 10 250 400 90
PHA|0|frigate|HMS Phaeton|Capt Bentinck|38|3|5||||yellow1|afloat
0 460 740 315; 2 420 640 330; 4 380 450 300; 5.6 366 340 320; 6 352 326 230; 7.5 382 412 180; 10 402 462 90
AQU|0|frigate|HMS Aquilon|Capt Stopford|32||||||yellow1|afloat
0 400 745 315; 2 370 650 330; 4 340 470 300; 5.8 320 360 320; 6.3 308 332 200; 7.4 320 412 180; 10 332 462 90
TRJ|1|74|Trajan|Capt Dumoutier|74||||||yellow2|away
4.8 95 330 270; 5.4 70 290 330
EOL|1|74|Éole|Capt Keranguen|74||||||yellow1|away
4.7 135 330 270; 5.4 110 280 320
AME|1|74|America|Capt L’Héritier|74|134|110||m5 z5.1 f5.3|6|yellow2|prize
4 175 330 270; 6 172 320 270; 10 180 296 270
TEM|1|74|Téméraire|Capt Morel|74||||||yellow1|away
4.7 215 330 270; 5.4 190 270 330
TER|1|112|Terrible|Capt Le Ray · Rear-Admiral Bouvet|110||||m4.9 z5||chequer|covered
4.4 255 330 270; 5.2 262 288 0; 6.2 330 210 60; 7.2 560 170 75; 8.2 720 120 60; 10 860 48 60
IMT|1|74|Impétueux|Capt Douville|74|100|85||z4.8 m4.9 f5.2|5.9|yellow2|prize
3.6 295 330 270; 5.8 292 312 270; 10 300 270 270
MUC|1|74|Mucius|Capt Larreguy|74||||m4.8 z4.9 f5.1||yellow1|covered
3.4 335 330 270; 4.3 326 312 260; 5 318 288 285; 5.8 330 250 0; 7 480 200 70; 8 660 140 60; 10 780 48 40
TOU|1|74|Tourville|Capt Langlois|74||||||yellow2|away
4.6 375 330 270; 5.3 366 260 340
GAS|1|74|Gasparin|Capt Tardy|74||||||yellow1|away
4.6 415 330 270; 5.3 410 250 0
CON|1|74|Convention|Capt Allary|74||||||yellow2|away
4.6 455 330 270; 5.3 450 250 0
TEU|1|74|Trente-et-un Mai|Capt Ganteaume|74||||||yellow1|away
4.5 495 330 270; 5.3 490 246 0
TYR|1|74|Tyrannicide|Capt d’Ordelin|74||||mt0 ft0||yellow2|away
4.5 535 330 270; 5.3 530 240 0
JUS|1|80|Juste|Capt Blavet|80|100|145||m4.7 f4.8 z5|5.7|yellow2|prize
4 575 330 270; 5 574 322 270; 6 574 316 270; 10 584 290 270
MON|1|120|Montagne|Capt Bazire · Rear-Admiral Villaret-Joyeuse|120||||||chequer|away
3.8 615 330 270; 4.2 592 322 285; 4.6 556 280 310; 5.2 560 200 10
JAC|1|80|Jacobin|Capt Gassin|80||||||yellow2|away
3.4 655 330 270; 3.8 640 296 290; 4.3 606 262 300; 5.2 610 190 20
ACH|1|74|Achille|Capt La Villegris|74|36|60||m4.6 z4.7 f5.6|8.1|yellow1|prize
4 695 330 270; 5 690 296 280; 6 680 250 270; 10 670 220 270
VEN|1|74|Vengeur du Peuple|Capt Renaudin|74|||about 200 drowned~etwa 200 ertrunken|f5.9 m6|7.7|yellow2|vengeur
3.9 735 330 270; 5.2 732 296 320; 7.15 741 232 350; 8 748 200 0; 10 760 150 0
PAT|1|74|Patriote|Capt Lucadou|74||||||yellow1|away
4.6 775 330 270; 5.3 790 250 20
NOR|1|74|Northumberland|Capt Étienne|74|60|100||m4.8 z4.9 f5.1|5.9|yellow2|prize
4 815 330 270; 6 812 318 270; 10 820 290 270
ENT|1|74|Entreprenant|Capt Lefrancq|74||||||yellow1|away
4.6 855 330 270; 5.3 850 240 0
JEM|1|74|Jemmapes|Capt Desmartis|74||||z4.8 m4.9 f5.2||yellow2|covered
3.7 895 330 270; 4.6 896 318 270; 5.4 892 290 270; 6.6 888 214 0; 7.4 870 170 40; 8 900 130 50; 10 950 50 40
NEP|1|74|Neptune|Capt Tiphaigne|74||||||yellow2|away
4.6 935 330 270; 5.3 930 230 0
PEL|1|74|Pelletier|Capt Berrade|74||||||yellow1|away
4.6 975 330 270; 5.3 966 226 0
REP|1|112|Républicain|Capt Longer · Rear-Admiral Nielly|110||||m4.9 z5||chequer|covered
4 1015 330 270; 4.6 1000 312 280; 5.4 984 270 330; 6.5 1000 200 30; 8 1020 130 40; 10 1040 52 30
SAN|1|80|Sans Pareil|Capt Courand|80|260|120||z4.7 m4.8 f4.9|5.8|yellow2|prize
4 1055 330 270; 6 1048 322 270; 10 1054 300 270
SCI|1|80|Scipion|Capt Huguet|80|64|151||m4.9 z5 f5.4||yellow2|covered
4 1095 330 270; 5 1090 318 270; 6 1086 240 350; 8 1084 140 20; 10 1120 54 30
PRE|1|frigate|Précieuse||40||||||yellow1|away
0 700 250 270; 3 620 250 270; 4.6 560 230 280; 5.4 600 150 40; 7 760 110 80; 10 640 70 40
TAM|1|frigate|Tamise|Capt L’Hermite|36||||||yellow1|away
0 420 250 270; 3 350 250 270; 5 340 220 300; 6 420 150 60; 7.2 548 140 75; 8.2 706 92 60; 10 700 30 60
NAI|1|frigate|Naïade||36||||||yellow1|away
0 1080 250 270; 3 1010 250 270; 5 1000 220 300; 6.5 1030 150 40; 8 1050 96 40; 10 1072 28 30`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  stay:['Keeps at a distance. Hardly comes into action','Bleibt auf Abstand. Kommt kaum ins Gefecht'],
  brunswick:['Badly damaged, sails home alone. Captain Harvey dies of his wounds','Schwer beschädigt, segelt allein nach Hause. Kapitän Harvey stirbt an seinen Wunden'],
  prize:['Taken and brought to England','Erobert und nach England gebracht'],
  vengeur:['Strikes and sinks in the evening. British boats save many of her crew','Streicht die Flagge und sinkt am Abend. Britische Boote retten viele ihrer Leute'],
  covered:['Crippled, but brought off by Villaret','Zerschossen, aber von Villaret in Sicherheit gebracht'],
  away:['Returns to Brest','Kehrt nach Brest zurück']
}

// The fleets lie closer together at first than they did. French ships that can still sail gather to leeward
// and come back once in a line, in the order below from west to east.
const second='TRJ EOL TEM TOU GAS CON TEU TYR MON JAC PAT ENT NEP PEL'.split(' ')
const codes=ships.trim().split('\n').filter((_,i)=>i%2===0).map(line=>line.slice(0,3))
function course(path,{army,i}){
  const code=codes[i]
  if(path[0][0]===0)return
  if(!army){
    const x=100+i*42
    path.unshift([0,x+74,690,308],[1,x+36,640,285],[1.6,x+26,628,285],[2.4,x+18,540,325])
    return
  }
  const [t,x,y]=path[0],slot=second.indexOf(code)
  path.unshift([0,x+66,y,270],[1.5,x+38,y,270])
  if(t>3.1)path.splice(2,0,[3,x+4,y,270])
  if(slot<0)return
  path.push([6.2,190+slot*46,150,80],[7.2,430+slot*44,168-slot*2,82],[8,510+slot*44,128-slot*2,75],[9,500+slot*46,84-slot*2,50],[10,500+slot*48,44-slot,40])
}

export default seaBattle({
  course,
  id:'june',title:['The Glorious First of June','Seeschlacht am 1. Juni 1794'],colours:['#a81f2d','#2459a8'],
  commands:['Howe','Villaret-Joyeuse'],
  plan:{height:780,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['05:00',['Two fleets in the open Atlantic','Zwei Flotten im offenen Atlantik'],['More than 400 nautical miles west of Brittany, Howe has chased Villaret-Joyeuse for days and won the windward side in two fights. Behind the French a convoy with American grain sails for hungry France. On the first of June the fog is gone, and the fleets lie side by side.','Mehr als 400 Seemeilen westlich der Bretagne hat Howe Villaret-Joyeuse tagelang verfolgt und in zwei Gefechten die Windseite gewonnen. Hinter den Franzosen segelt ein Konvoi mit amerikanischem Getreide ins hungernde Frankreich. Am 1. Juni ist der Nebel weg, die Flotten liegen nebeneinander.']],
    ['07:30',['Breakfast before the battle','Frühstück vor der Schlacht'],['Howe heaves to and lets the crews eat. His plan is new: every ship is to turn towards her opponent, cut through the line under her stern and fight her from the far side, so that no Frenchman can escape before the wind.','Howe dreht bei und lässt die Besatzungen essen. Sein Plan ist neu: Jedes Schiff soll auf seinen Gegner zuhalten, unter dessen Heck die Linie durchbrechen und ihn von der anderen Seite bekämpfen, damit kein Franzose vor dem Wind entkommt.']],
    ['08:15',['All together','Alle zugleich'],['The whole British line bears down side by side. From the last signal on every captain is on his own.','Die ganze britische Linie läuft Seite an Seite auf den Gegner zu. Nach dem letzten Signal ist jeder Kapitän auf sich gestellt.']],
    ['09:25',['Defence is the first through','Die Defence bricht als Erste durch'],['The French open fire. Defence runs ahead of all others and breaks through between Mucius and Tourville, Marlborough follows close by. Only six or seven ships cut the line as ordered. Most stop on the windward side, and Caesar at the head stays far off.','Die Franzosen eröffnen das Feuer. Die Defence läuft allen voraus und bricht zwischen Mucius und Tourville durch, dicht dabei die Marlborough. Nur sechs oder sieben Schiffe durchbrechen die Linie wie befohlen. Die meisten bleiben auf der Windseite, und die Caesar an der Spitze hält sich weit entfernt.']],
    ['10:00',['Under the stern of Montagne','Unter dem Heck der Montagne'],['Queen Charlotte wants to pass close behind the French flagship, but Jacobin has moved into the gap. Howe squeezes in between the two and fires into both. The guns of Montagne on that side are not even manned. She suffers terribly, loses her captain and then draws ahead out of the fight.','Die Queen Charlotte will dicht hinter dem französischen Flaggschiff durch, doch die Jacobin hat sich in die Lücke geschoben. Howe zwängt sich zwischen beide und feuert in beide. Die Geschütze der Montagne sind auf dieser Seite nicht einmal bemannt. Sie leidet furchtbar, verliert ihren Kapitän und zieht dann nach vorn aus dem Kampf.']],
    ['10:30',['Brunswick and Vengeur','Brunswick und Vengeur'],['The anchors of Brunswick hook into Vengeur du Peuple. For almost three hours the two drift along side by side, so close that the British have to blow off the lids of their gun ports. Everywhere masts fall. Defence and Marlborough lie without a mast among the enemy.','Die Anker der Brunswick verhaken sich in der Vengeur du Peuple. Fast drei Stunden treiben beide Bord an Bord, so eng, dass die Briten die Klappen ihrer Stückpforten wegschießen müssen. Überall fallen Masten. Defence und Marlborough liegen ohne Mast zwischen den Gegnern.']],
    ['11:30',['Wrecks on both sides','Wracks auf beiden Seiten'],['The worst is over. About a dozen French ships have lost their masts, and several have struck. Villaret has broken away to leeward and collects what can still sail. Frigates tow the crippled British ships out.','Das Schlimmste ist vorbei. Etwa ein Dutzend französische Schiffe hat die Masten verloren, mehrere haben die Flagge gestrichen. Villaret hat sich nach Lee gelöst und sammelt, was noch segeln kann. Fregatten schleppen die zerschossenen Briten heraus.']],
    ['12:30',['Villaret comes back','Villaret kommt zurück'],['With twelve ships Villaret turns on the crippled Queen. Howe calls a few ships into a new line to cover her. The French pass by and take five of their own wrecks in tow. Brunswick and Vengeur drift apart; Vengeur is sinking.','Mit zwölf Schiffen wendet sich Villaret gegen die zerschossene Queen. Howe ruft einige Schiffe in eine neue Linie, um sie zu decken. Die Franzosen laufen vorbei und nehmen fünf eigene Wracks mit. Brunswick und Vengeur treiben auseinander; die Vengeur sinkt langsam.']],
    ['13:15',['The last shots','Die letzten Schüsse'],['The guns fall silent. Vengeur has hung out a Union Jack as a sign of surrender. Howe does not pursue, which is later held against him.','Die Geschütze schweigen. Die Vengeur hat als Zeichen der Aufgabe einen Union Jack ausgehängt. Howe verfolgt den Gegner nicht, was man ihm später vorwirft.']],
    ['14:30',['Six prizes','Sechs Prisen'],['Boats take possession of America, Impétueux, Juste, Achille, Northumberland and Sans Pareil. Others pull men out of Vengeur.','Boote besetzen America, Impétueux, Juste, Achille, Northumberland und Sans Pareil. Andere holen Männer von der Vengeur.']],
    ['18:15',['Vengeur goes down','Die Vengeur sinkt'],['Vengeur sinks with some 200 men still on board. In Paris she becomes a legend. Both sides claim the day: the British win the battle, but the grain convoy reaches Brest.','Die Vengeur geht mit etwa 200 Mann unter. In Paris wird sie zur Legende. Beide Seiten feiern: Die Briten gewinnen die Schlacht, doch der Getreidekonvoi erreicht Brest.']]
  ],
  ships,fates,
  grapples:[[4.2,7.15,'BRU','VEN',-17.5,3,0],[4.25,5.9,'MRL','IMT',17.5,4,4]],
  guns:`3 3.5 MUC DFC;3 3.5 TOU DFC;3.1 5.2 TRJ CAE;3.3 5 CAE TRJ;3.2 5 EOL BLR;3.3 5.1 BLR EOL;3.2 5.2 AME LEV;3.3 5.9 LEV AME;3.3 4.8 TEM RUS;3.4 4.8 RUS TEM;3.2 5 TER SOV;3.4 5 SOV TER;3.3 5.4 IMT MRL;3.4 5.8 MRL IMT;4.2 5.1 MUC MRL;4 5.2 DFC MUC;3.4 4.7 DFC TOU
3.4 4.7 TOU IMG;3.6 4.8 IMG TOU;3.4 4.7 GAS TRE;3.7 4.8 TRE GAS;3.4 4.7 CON BAR;3.5 4.8 BAR CON;3.5 4.6 TEU CUL;3.7 4.7 CUL TEU;3.4 4.9 JUS INV;3.4 5 INV JUS;3.5 4.6 TYR GIB;3.7 4.7 GIB TYR;3.3 3.8 JUS QCH;3.4 4 MON QCH;3.9 4.4 QCH MON;3.9 4.2 JAC QCH;4 4.4 QCH JAC;4.6 5.6 QCH JUS;4.8 5.4 JUS QCH
3.4 4.1 ACH BRU;4.1 7.1 BRU VEN;4 7 VEN BRU;4.8 5.3 BRU ACH;3.5 4.7 PAT VAL;3.6 4.8 VAL PAT;3.4 5.1 NOR ORI;3.5 5.8 ORI NOR;3.4 4.4 ENT QUE;4.2 5.6 QUE JEM;4.2 5.3 JEM QUE;7.22 7.65 RAM VEN;7.85 8.08 RAM ACH;3.4 4.7 NEP MTG;3.5 4.8 MTG NEP;3.5 4.7 PEL MAJ
3.4 5 REP RGE;3.8 5.1 RGE REP;4 5.7 RGE SAN;3.6 5.6 SAN RGE;4.2 5.7 GLO SAN;3.7 5 SCI GLO;4.3 5.4 GLO SCI;3.7 4.8 ENT ALF
6.8 7.4 PAT QUE;6.9 7.5 NEP QUE;6.9 7.4 QUE ENT;7.2 7.95 QCH NEP;7.2 7.95 BAR ENT;7.3 7.9 MON SOV;7.3 7.95 SOV MON;7.3 7.9 PEL QCH`,
  sinking:{VEN:[9.5,9.98]},
  fights:[[3.3,5.9,316,322,['Defence and Marlborough among the enemy','Defence und Marlborough mitten im Gegner'],'DFC MRL IMT MUC TOU'],[3.8,4.6,622,322,['Howe against Villaret','Howe gegen Villaret'],'QCH MON JAC'],[4.1,7.6,738,270,['Brunswick and Vengeur','Brunswick und Vengeur'],'BRU VEN ACH RAM'],[4.2,5.5,898,330,['Queen and Jemmapes','Queen und Jemmapes'],'QUE JEM'],[3.8,5.8,1050,322,['Hood in the French rear','Hood in der französischen Nachhut'],'RGE GLO REP SAN SCI'],[3.3,5.8,180,340,['The French van','Die französische Vorhut'],'BLR LEV AME EOL CAE TRJ'],[6.9,7.9,890,200,['Villaret’s second line','Villarets zweite Linie'],'QUE QCH BAR SOV MON NEP ENT']],
  sea:{
    printed:0,keep:[[0,0,1200,780]],
    metres:6.5,wind:191,swell:215,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],flags:{QCH:'oldJack'},approach:[1.7,2.9],flight:[8.4,11],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,6,62,.4,1.6,.45],[1,30,87,.35,1.6,.35],[2,38,97,.32,1.6,.3],[3,49,113,.32,1.6,.3],[4,54,123,.34,1.6,.35],[5,58,134,.36,1.6,.4],[6,63,157,.36,1.6,.35],[7,64,188,.34,1.6,.3],[8,62,211,.32,1.6,.25],[9,53,237,.32,1.6,.2],[10,17,281,.34,1.5,.25]],
    shots:[[0,[620,560],3000,300,11],[1,'QCH',380,300,9],[2,'BRU',620,60,10],[3,'DFC',300,40,9],[4,'QCH',230,40,9],[5,'BRU',210,30,9],[6,'MRL',320,200,10],[7,'QUE',420,50,9],[8,'QCH',360,20,9],[9,'SAN',300,320,9],[10,'VEN',230,262,8]],
    views:[[['Whole battle','Ganze Schlacht'],[620,350],4600,10,26],['QCH'],['DFC'],['MRL'],['BRU'],['QUE'],['RGE'],['MON'],['VEN']]
  },
  totals:[[['British','Briten'],['25 ships of the line of 74 to 100 guns and frigates','25 Linienschiffe mit 74 bis 100 Geschützen und Fregatten'],['290 killed and 858 wounded with the fights of 28 and 29 May, no ship lost','290 Tote und 858 Verwundete einschließlich der Gefechte am 28. und 29. Mai, kein Schiff verloren']],
    [['French','Franzosen'],['26 ships of the line of 74 to 120 guns and frigates','26 Linienschiffe mit 74 bis 120 Geschützen und Fregatten'],['6 ships taken, 1 sunk. About 7,000 men with the prisoners','6 Schiffe erobert, 1 gesunken. Mit den Gefangenen rund 7.000 Mann']]],
  notes:[
    ['The order of both lines, the times, the losses and who fought whom follow Clowes. All courses are reconstructed. No plan with measured places was used, and the movement of both fleets to the west during the fight is left out.','Die Reihenfolge beider Linien, Zeiten, Verluste und wer gegen wen kämpfte folgen Clowes. Alle Kurse sind rekonstruiert. Ein Plan mit gemessenen Orten lag nicht zugrunde, und die Bewegung beider Flotten nach Westen während des Kampfes ist weggelassen.'],
    ['British losses per ship cover 28 and 29 May and 1 June together, as in the returns. The rest of the total belongs to Audacious, which had left the fleet; two wounded remain unexplained. The figures for Caesar, and French losses except for a few ships, are uncertain.','Die britischen Verluste je Schiff gelten wie in den Meldungen für den 28. und 29. Mai und den 1. Juni zusammen. Der Rest der Summe gehört zur Audacious, die die Flotte verlassen hatte; zwei Verwundete bleiben ungeklärt. Die Zahlen der Caesar und die französischen Verluste sind, bis auf wenige Schiffe, unsicher.'],
    ['When many masts fell is assumed. Which French ships formed Villaret’s second line is not recorded; here all that could still sail take part. Most frigates and small craft are left out.','Wann viele Masten fielen, ist angenommen. Welche französischen Schiffe Villarets zweite Linie bildeten, ist nicht überliefert; hier sind es alle, die noch segeln konnten. Die meisten Fregatten und kleinen Schiffe fehlen.'],
    ['3D ships are typical of their rate. The British ensign and the colours of the ships’ sides are assumed.','Die 3D-Schiffe sind typisch für ihre Größe. Die britische Flagge am Heck und die Farben der Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Glorious First of June','https://en.wikipedia.org/wiki/Glorious_First_of_June']]
})
