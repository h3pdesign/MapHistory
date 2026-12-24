import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. The first place of each ship is that of the printed plan.
const ships=`
MON|0|74|HMS Monarch|Capt O’Brien · Vice-Admiral Onslow|74|36|100||||yellow2|afloat
1.9 923 387 10; 2.05 936 336 10; 2.2 940 304 350; 2.45 912 298 296; 5.6 912 298 296; 6.2 890 290 296; 7 880 250 200
POW|0|74|HMS Powerful|Capt Drury|74|10|78||||yellow2|afloat
1.9 974 402 10; 2.15 996 345 10; 2.35 998 306 340; 2.6 976 299 296; 4.7 976 299 296; 5.6 800 290 275; 7 700 260 240
MOM|0|64|HMS Monmouth|Capt Walker|64|5|22||||yellow2|afloat
1.9 1012 415 10; 2.4 1020 347 320; 2.6 1018 346 296; 4.9 1018 346 296; 7 1000 350 240
RUS|0|74|HMS Russell|Capt Trollope|74|0|7||||yellow2|afloat
1.9 1005 485 10; 2.4 1110 380 50; 2.65 1132 325 10; 2.9 1102 299 296; 4.2 1102 299 296; 4.8 860 370 265; 5.3 552 352 280; 7 540 360 240
MNT|0|74|HMS Montagu|Capt Knight|74|3|5||||yellow2|afloat
1.9 953 517 10; 2.6 892 352 330; 2.8 888 346 296; 5.9 888 346 296; 7 860 360 240
VET|0|64|HMS Veteran|Capt Gregory|64|4|21||||yellow2|afloat
1.9 1015 573 10; 2.6 1080 360 20; 2.85 1079 347 296; 5 1079 347 296; 7 1060 370 240
AGI|0|64|HMS Agincourt|Capt Williamson|64|0|0||||yellow2|idle
1.9 1095 695 0; 3 1120 560 0; 5 1120 470 0; 7 1090 420 240
BEA|0|frigate|HMS Beaulieu|Capt Fayerman|40||||||yellow1|afloat
1.9 958 617 10; 3 850 420 0; 3.6 868 330 20; 4.1 930 268 40; 5 936 262 296; 7 930 250 240
VEN|0|74|HMS Venerable|Capt Fairfax · Admiral Duncan|74|15|62||||yellow2|afloat
1.9 432 473 12; 2.7 440 366 20; 2.95 484 330 40; 3.12 486 298 340; 3.35 440 292 285; 3.6 403 299 296; 4.9 403 299 296; 5.2 380 270 330; 5.5 410 246 80; 6.2 440 280 170; 7 440 330 200
TRI|0|74|HMS Triumph|Capt Essington|74|29|55||||yellow2|afloat
1.9 473 527 12; 2.9 506 362 10; 3.1 508 346 296; 4.4 508 346 296; 5 430 356 290; 5.95 424 358 296; 7 480 380 240
ARD|0|64|HMS Ardent|Capt Burges|64|41|107||||yellow2|afloat
1.9 407 543 12; 2.95 384 358 5; 3.15 380 346 296; 5.95 380 346 296; 7 380 370 240
BED|0|74|HMS Bedford|Capt Byard|74|30|41||||yellow2|afloat
1.9 449 605 0; 2.8 356 372 340; 3.1 350 326 350; 3.35 324 298 290; 3.7 300 296 290; 4.7 262 299 296; 7 290 330 220
LAN|0|64|HMS Lancaster|Capt Wells|64|3|18||||yellow2|afloat
1.9 405 650 0; 3.1 136 380 330; 3.3 110 348 296; 4.2 110 348 296; 7 200 390 60
BLQ|0|64|HMS Belliqueux|Capt Inglis|64|25|78||||yellow2|afloat
1.9 485 707 0; 3.1 210 372 330; 3.35 174 346 296; 5.3 174 346 296; 7 180 350 240
ISI|0|50|HMS Isis|Capt Mitchell|50|2|21||||yellow2|afloat
1.9 525 762 0; 3.4 270 362 330; 3.6 240 347 296; 5 240 347 296; 7 250 360 240
ADA|0|50|HMS Adamant|Capt Hotham|50|0|0||||yellow2|afloat
1.9 417 720 0; 3.6 320 380 350; 4.8 320 380 330; 7 330 380 240
DIR|0|64|HMS Director|Capt Bligh|64|0|7||||yellow2|afloat
1.9 505 637 12; 3 590 372 20; 3.3 578 350 296; 4.5 578 350 296; 5 470 352 290; 5.25 428 326 340; 5.95 424 322 350; 7 440 370 200
CIR|0|frigate|HMS Circe|Capt Halkett|28||||||yellow1|afloat
1.9 650 655 12; 3.5 660 470 10; 7 620 410 240
MAT|0|brig|HMS Martin|Commander Paget|16||||||black|afloat
1.9 790 612 12; 3.5 780 480 10; 7 760 420 240
ACT|0|schooner|Active|Lieut Hamilton|12||||||black|afloat
1.9 752 577 12; 3.5 720 460 10; 7 700 400 240
BES|1|56|Beschermer|Capt Hinxt|56||||||yellow1|away
0 118 322 296; 3.3 118 322 296; 4.1 90 280 320; 7 24 130 320
GEL|1|68|Gelijkheid|Commander Ruijsch|68|||40 killed~40 Tote|m5|5.2|red1|prize
0 185 322 296; 7 190 318 296
HER|1|64|Hercules|Commander Ruijsoort|64||||z3.9|4.3|yellow1|prize
0 250 322 296; 7 256 316 296
DVR|1|68|Admiraal Tjerk Hiddes De Vries|Capt Zegers|68||||z4.4|5|yellow1|prize
0 320 322 296; 7 326 316 296
VRY|1|74|Vrijheid|Commander Van Rossum · Vice-Admiral De Winter|74|58|98||m5.05 z5.3 f5.6|5.95|yellow2|prize
0 392 322 296; 7 398 316 296
STA|1|74|Staten Generaal|Capt Storij · Rear-Admiral Storij|74||||||yellow2|away
0 458 322 296; 3.1 456 320 296; 3.5 500 262 340; 4.3 470 216 320; 7 210 118 300
WAS|1|64|Wassenaar|Commander Holland|64||||z4|4.2|red1|prize
0 520 322 296; 7 526 316 296
BAT|1|56|Batavier|Commander Souter|56||||||yellow1|away
0 587 322 296; 3.4 587 322 296; 4.1 570 270 330; 7 330 126 300
BRU|1|74|Brutus|Commander Polders · Rear-Admiral Bloijs van Treslong|74||||||yellow2|away
0 648 322 296; 3.8 648 322 296; 4.7 610 262 300; 5.5 500 214 300; 7 400 146 300
LEY|1|68|Leijden|Commander Musquetier|68||||||yellow1|away
0 712 322 296; 3.8 712 322 296; 4.7 680 268 300; 7 460 122 300
MAR|1|frigate|Mars|Commander Kolff|44||||||yellow1|away
0 770 322 296; 3.8 770 322 296; 4.7 740 260 300; 7 520 140 300
CER|1|68|Cerberus|Commander Jacobson|68||||||red1|away
0 837 322 296; 3.6 837 322 296; 4.5 800 266 310; 7 590 124 300
JUP|1|74|Jupiter|Vice-Admiral Reijntjes|72|||61 killed~61 Tote|z4.8 m5.4|5.95|yellow2|prize
0 900 322 296; 7 906 316 296
HAA|1|68|Haarlem|Capt Wiggerts|68||||m4.5|4.6|yellow1|prize
0 965 322 296; 7 971 316 296
ALK|1|56|Alkmaar|Commander Krafft|56||||z4.4 m4.6|4.8|yellow1|prize
0 1030 322 296; 7 1036 316 296
DEL|1|54|Delft|Capt Verdooren|54|||43 killed~43 Tote|z4.2 m4.7|4.95|red1|delft
0 1090 322 296; 7 1096 316 296
GAL|1|brig|Galathee|Lieut Riverij|18||||||black|away
0 220 245 296; 4 220 245 296; 7 40 90 310
DAP|1|brig|Daphne|Lieut Frederiks|18||||||black|away
0 867 258 296; 2 867 258 296; 2.4 890 264 296; 3.5 860 240 296; 7 620 84 310
AJX|1|brig|Ajax|Lieut Arkenbout|18||||||black|away
0 355 246 296; 4 355 246 296; 7 110 86 310
WAA|1|frigate|Waakzaamheid|Commander Van Nierop|24||||||black|away
0 427 252 296; 3 427 250 296; 4 400 220 310; 7 150 112 310
MIN|1|frigate|Minerva|Lieut Eijlbracht|24||||||black|away
0 488 254 296; 3 488 244 296; 4 520 200 310; 7 280 96 310
HEL|1|frigate|Heldin|Commander Dumenil de Lestrille|32||||||black|away
0 617 254 296; 4 617 230 296; 7 400 96 310
AMB|1|frigate|Embuscade|Commander Huijs|36|||||5.4|black|ambus
0 742 256 296; 5 742 236 296; 7 740 230 296
ATA|1|brig|Atalante|Commander Pletsz|18||||||black|away
0 290 250 296; 4 290 240 296; 7 80 78 310
MNK|1|frigate|Monnikendam|Commander Lancester|44|||50 killed~50 Tote|m3.6|4.4|black|wrecked
0 935 254 296; 2.1 938 254 296; 2.5 960 262 296; 7 966 256 296`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  idle:['Hardly comes into action. Her captain is dismissed','Kommt kaum ins Gefecht. Ihr Kapitän wird bestraft'],
  prize:['Taken and brought to England, never fit for sea again','Erobert und nach England gebracht, nie wieder seetüchtig'],
  away:['Escapes to the Texel','Entkommt zum Texel'],
  delft:['Taken. Founders on 14 October with many hands still on board','Erobert. Sinkt am 14. Oktober mit vielen Männern an Bord'],
  ambus:['Taken, driven onto the Dutch coast and lost to her old owners','Erobert, an die holländische Küste getrieben und wieder verloren'],
  wrecked:['Taken. Wrecked off Westkapelle','Erobert. Zerschellt vor Westkapelle']
}

// Before the Dutch line is reached, the British lie to windward in two loose groups, closer than they really were.
function course(path,{army,i}){
  if(army)return
  const [,x,y]=path[0],far=(y-387)/375
  path.unshift([0,x+i%3*8-8,690+far*140,296],[.8,x+i%3*8-10,684+far*140,296],[1.1,x-4,650+far*150,12],[1.5,x,y+(650+far*150-y)*.5,12])
}

export default seaBattle({
  course,up:96,
  id:'camperdown',title:['Battle of Camperdown','Seeschlacht bei Camperduin'],colours:['#a81f2d','#c4660f'],
  commands:['Duncan','De Winter'],
  plan:{height:883,sheet:'RUMSEY~8~1~317638~90086489'},
  armies:[['British','Briten'],['Dutch','Niederländer']],
  phases:[
    ['08:30',['The Dutch are out','Die Niederländer sind draußen'],['After months of blockade and a mutiny in his own fleet, Duncan finds De Winter off the dunes of Holland, between the villages of Egmond and Camperduin. The Dutch draw up in a line close to their own shallow coast. North is to the left on this plan, and the coast at the top is a profile.','Nach Monaten der Blockade und einer Meuterei in der eigenen Flotte findet Duncan De Winter vor den Dünen Hollands zwischen Egmond und Camperduin. Die Niederländer stellen sich dicht vor ihrer flachen Küste in Linie auf. Norden ist auf diesem Plan links, die Küste oben ist eine Ansicht im Profil.']],
    ['11:30',['No time for a line','Keine Zeit für eine Linie'],['If Duncan waits until his ships are in order, the Dutch will be in water too shallow to follow. He signals to bear up, break through and fight from the landward side, so that nobody can escape. In thick weather few see the signal, and the ships come down in two groups.','Wartet Duncan, bis seine Schiffe geordnet sind, sind die Niederländer in zu flachem Wasser. Er signalisiert abzufallen, durchzubrechen und von der Landseite zu kämpfen, damit niemand entkommt. Im dichten Wetter sehen nur wenige das Signal, und die Schiffe laufen in zwei Gruppen heran.']],
    ['12:30',['Onslow breaks the rear','Onslow durchbricht die Nachhut'],['Monarch cuts the line between Jupiter and Haarlem and fires into both. The Dutch frigates of the second line do not run away: Monnikendam and Daphne fire into the flagship and suffer for it.','Die Monarch durchbricht die Linie zwischen Jupiter und Haarlem und feuert in beide. Die Fregatten der zweiten Linie weichen nicht aus: Monnikendam und Daphne feuern auf das Flaggschiff und büßen dafür.']],
    ['12:50',['Duncan against De Winter','Duncan gegen De Winter'],['Venerable wants to pass behind De Winter’s Vrijheid, but Staten Generaal closes the gap. Duncan passes behind her instead, with a broadside that drives her out of the line, and then lies down beside Vrijheid. Ardent attacks from the other side.','Die Venerable will hinter De Winters Vrijheid durchlaufen, doch die Staten Generaal schließt die Lücke. Duncan geht hinter ihr durch, treibt sie mit einer Breitseite aus der Linie und legt sich dann neben die Vrijheid. Die Ardent greift von der anderen Seite an.']],
    ['13:30',['Fire on Hercules','Feuer auf der Hercules'],['Hercules burns. Her crew put out the flames, but have thrown the powder overboard and must surrender. The Dutch aim at the hulls, not at the rigging, and the British lose more men than in most battles of the war. Captain Burges of Ardent is killed.','Die Hercules brennt. Die Besatzung löscht, hat aber das Pulver über Bord geworfen und muss sich ergeben. Die Niederländer zielen auf die Rümpfe, nicht auf die Takelage, und die Briten verlieren mehr Männer als in den meisten Schlachten des Krieges. Kapitän Burges von der Ardent fällt.']],
    ['14:15',['Vrijheid fights on alone','Die Vrijheid kämpft allein'],['The ships of the Dutch centre turn away to the coast, though two of them try to help first. Vrijheid beats off Venerable, but now has Triumph, Ardent and Director around her. One mast after another falls across her guns.','Die Schiffe der niederländischen Mitte drehen zur Küste ab, zwei versuchen vorher noch zu helfen. Die Vrijheid schlägt die Venerable ab, hat nun aber Triumph, Ardent und Director um sich. Ein Mast nach dem anderen fällt über ihre Geschütze.']],
    ['15:00',['De Winter surrenders','De Winter ergibt sich'],['Vrijheid has no masts left and almost no officers standing. De Winter himself is unhurt and gives his sword to Duncan, who refuses to take it. Jupiter strikes at about the same time.','Die Vrijheid hat keinen Mast mehr und kaum noch einen Offizier auf den Beinen. De Winter selbst ist unverletzt und reicht Duncan seinen Degen, der ihn nicht annimmt. Etwa zur gleichen Zeit streicht die Jupiter die Flagge.']],
    ['16:00',['Nine fathoms of water','Sechzehn Meter Wasser'],['With the coast only five miles off, Duncan gives up the pursuit and struggles to get the wrecks away from the shore. Nine ships of the line and two frigates are taken. Delft sinks three days later.','Nur fünf Meilen vor der Küste gibt Duncan die Verfolgung auf und müht sich, die Wracks vom Land freizubekommen. Neun Linienschiffe und zwei Fregatten sind erobert. Die Delft sinkt drei Tage später.']]
  ],
  ships,fates,grapples:[],
  guns:`1.85 2.5 JUP MON;1.95 2.1 MON HAA;2.1 5.6 MON JUP;2.4 5.9 JUP MON;1.95 2.5 HAA POW;2.2 4.6 POW HAA;2.5 4.5 HAA POW;2.2 2.7 MNK MON;2.25 2.7 DAP MON;2.5 2.8 MON MNK;2.1 2.6 ALK MOM;2.4 4.8 MOM ALK;2.6 4.7 ALK MOM;2.7 4.2 RUS DEL;2.6 4.4 DEL RUS;2.8 5.9 MNT JUP;2.75 4.95 VET DEL;4.4 4.9 DEL VET;2.9 3.4 CER MNT
2.4 3 VRY VEN;2.5 3 STA VEN;2.9 3.3 VEN STA;3.4 4.95 VEN VRY;3.4 5 VRY VEN;2.8 5.95 ARD VRY;2.8 5.4 VRY ARD;2.9 4.2 TRI WAS;2.8 4.15 WAS TRI;3.1 3.75 BED DVR;3 3.7 DVR BED;3.8 4.3 BED HER;3.6 4.2 HER BED;4.4 5 BED DVR
3.2 4 LAN BES;3.2 3.8 BES LAN;3.2 5.2 BLQ GEL;3.1 5.1 GEL BLQ;3.5 4.3 ISI HER;3.5 4.9 ISI GEL;4.2 5 GEL ISI;3.2 4.3 DIR BAT;3.2 4 BAT DIR;4.2 4.9 BRU VEN;4 4.6 LEY POW;4.9 5.9 TRI VRY;5.2 5.95 DIR VRY;5 5.6 VRY DIR;5.2 5.45 RUS WAS;4 4.4 BEA MNK;3.6 4.3 MNK BEA`,
  fire:{HER:[3.6,4]},
  fights:[[1.9,5.9,960,320,['The rear overwhelmed','Die Nachhut wird überwältigt'],'MON POW MOM RUS VET MNT JUP HAA ALK DEL'],[2.8,5.95,396,322,['Around Vrijheid','Um die Vrijheid'],'VEN ARD TRI DIR VRY STA'],[3.1,5.2,250,322,['The Dutch van','Die niederländische Vorhut'],'BED BLQ ISI LAN HER DVR GEL BES'],[2.9,4.2,514,335,['Triumph and Wassenaar','Triumph und Wassenaar'],'TRI WAS']],
  sea:{
    printed:1.9,keep:[[4,60,1192,48],[28,425,270,125],[4,674,332,206]],
    metres:4,wind:337,swell:325,ensigns:['oldBlueEnsign','dutch'],jack:'oldJack',nations:[0,4],flags:{VEN:'blue',MON:'blue'},flight:[3.4,7.5],
    sky:[[0,17,128,.68,1.7,.8],[1,30,175,.7,1.7,.85],[2,29,192,.66,1.7,.75],[3,28,199,.62,1.7,.7],[4,26,209,.6,1.7,.55],[5,22,220,.6,1.75,.4],[6,17,231,.62,1.8,.3],[7,10,244,.66,1.9,.25]],
    shots:[[0,'VRY',420,330,7],[1,'VEN',420,60,7],[2,'MON',300,40,9],[3,'VRY',330,30,8],[4,'HER',280,20,8],[5,'VRY',260,30,8],[6,'VRY',190,205,9],[7,'DEL',360,350,8]],
    views:[[['Whole battle','Ganze Schlacht'],[600,330],4200,5,26],['VEN'],['MON'],['ARD'],['DIR'],['VRY'],['JUP'],['HER']]
  },
  totals:[[['British','Briten'],['16 ships of the line of 50 to 74 guns and smaller ships','16 Linienschiffe mit 50 bis 74 Geschützen und kleinere Schiffe'],['203 killed and 622 wounded, no ship lost','203 Tote und 622 Verwundete, kein Schiff verloren']],
    [['Dutch','Niederländer'],['16 ships of the line of 44 to 74 guns and 10 smaller ships','16 Schiffe der Linie mit 44 bis 74 Geschützen und 10 kleinere'],['9 ships of the line and 2 frigates taken. No full list of losses','9 Linienschiffe und 2 Fregatten erobert. Keine vollständige Verlustliste']]],
  notes:[
    ['North is to the left on the plan of 1852, and it is not to scale. Here one unit counts as 4 metres, so that the ships of the Dutch line lie about 260 metres apart. At first the British were much further off than the map can show.','Auf dem Plan von 1852 liegt Norden links, und er ist nicht maßstäblich. Hier gilt eine Einheit als 4 Meter, sodass die Schiffe der niederländischen Linie etwa 260 Meter Abstand haben. Anfangs waren die Briten viel weiter entfernt, als die Karte zeigen kann.'],
    ['Who fought whom follows Clowes. Some places in the northern group, the moment at which most Dutch ships struck and all courses are reconstructed. The plan puts Daphne near the head of the second line and Atalante near its end; Clowes has them the other way round. The smallest British vessels and the Dutch Haasje are left out.','Wer gegen wen kämpfte, folgt Clowes. Einige Plätze in der nördlichen Gruppe, der Zeitpunkt der meisten niederländischen Kapitulationen und alle Kurse sind rekonstruiert. Der Plan hat die Daphne vorn in der zweiten Linie und die Atalante hinten, Clowes umgekehrt. Die kleinsten britischen Fahrzeuge und die niederländische Haasje fehlen.'],
    ['Dutch losses are known only for five ships, mostly the killed alone.','Niederländische Verluste sind nur für fünf Schiffe bekannt, meist nur die Toten.'],
    ['3D ships are typical of their rate. The colours of most ships’ sides are assumed.','Die 3D-Schiffe sind typisch für ihre Größe. Die Farben der meisten Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft']]
})
