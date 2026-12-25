import {seaBattle} from './build.js'
import ground from './navarino-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
ASI|0|84|Asia|Vice-Admiral Codrington|84|19|57||z4.2||chequer|codr
0 468 800 354; 0.08 464 760 24; 1.05 653 332 331; 9 653 332 331
GEN|0|74|Genoa|Capt Bathurst|76|26|33||||chequer|bath
0 468 824 357; 0.14 464 760 19; 1.2 626 296 316; 9 626 296 316
ALB|0|74|Albion|Capt Ommanney|74|10|50||ft4.7||chequer|albion
0 468 848 357; 0.21 464 760 15; 1.4 593 270 300; 9 593 270 300
GLA|0|frigate|Glasgow|Capt Maude|50|0|2||||chequer|late
0 496 985 0; 2.4 496 985 357; 3.48 484 760 340; 4.7 398 523 20; 9 398 523 20
CAM|0|frigate|Cambrian|Capt Hamilton|48|1|1||||chequer|late
0 440 985 0; 2.2 440 985 1; 3.14 444 760 350; 4.6 381 417 10; 9 381 417 10
DAR|0|frigate|Dartmouth|Capt Fellowes|42|6|8||||chequer|dart
0 468 872 358; 0.41 464 760 54; 1.1 618 650 60; 9 618 650 60
TAL|0|frigate|Talbot|Capt Spencer|28|6|17||mt4.6||chequer|talbot
0 510 812 342; 0.22 494 760 339; 1.5 381 460 0; 9 381 460 0
ROS|0|corvette|Rose|Commander Davies|18|3|15||||chequer|rose
0 510 831 347; 0.55 494 760 331; 1.7 420 628 340; 9 420 628 340
BRI|0|brig|Brisk|Commander Anson|10|1|2||||black|small
0 510 850 350; 0.55 494 760 49; 1.2 575 690 70; 9 575 690 70
MOS|0|brig|Mosquito|Commander Martin|10|2|4||||black|small
0 510 869 351; 0.65 494 760 71; 1.3 596 724 80; 9 596 724 80
PHI|0|brig|Philomel|Commander Ingestre|10|1|7||||black|small
0 510 888 353; 0.91 494 760 73; 1.4 560 740 80; 9 560 740 80
HIN|0|schooner|Hind|Lieut Robb|10||||||black|hind
0 510 964 355; 0.99 494 760 16; 2.6 585 440 40; 9 585 440 40
SIR|2|frigate|Sirène|Rear-Admiral de Rigny|60|23|42||z4.8||yellow1|rigny
0 468 896 358; 0.5 464 760 39; 1.7 671 504 16; 9 671 504 16
SCI|2|80|Scipion|Capt Milius|80|2|36||||yellow1|scipion
0 468 920 359; 0.72 464 760 40; 1.95 642 551 31; 9 642 551 31
TRI|2|74|Trident|Capt Morice|74|0|7||||yellow1|trident
0 468 944 359; 0.67 464 760 35; 2.05 680 447 2; 9 680 447 2
BRE|2|84|Breslau|Capt de La Bretonnière|84|1|15||||yellow1|breslau
0 468 968 359; 0.72 464 760 30; 2.2 675 391 348; 2.7 675 391 300; 3.1 590 390 320; 3.6 555 263 282; 9 555 263 282
ARM|2|frigate|Armide|Capt Hugon|44|14|25||||yellow1|armide
0 510 907 354; 0.72 494 760 338; 2.1 387 498 20; 9 387 498 20
ALC|2|schooner|Alcyone|Commander Turpin|10|1|10||||black|small
0 510 926 354; 0.87 494 760 65; 1.6 620 700 60; 9 620 700 60
DAP|2|schooner|Daphné|Capt Frézier|6|2|5||||black|small
0 510 945 355; 1.26 494 760 47; 1.7 540 716 60; 9 540 716 60
AZO|3|74|Azov~Asow|Rear-Admiral Heiden|74|24|67||zt4.4 mt5||chequer|azov
0 420 832 0; 0.7 420 832 8; 0.92 430 760 10; 2.5 517 253 264; 9 517 253 264
GAN|3|84|Gangut|Capt Avinov|84|14|37||ft4.9||chequer|russian
0 420 854 0; 0.75 420 854 6; 1.05 430 760 5; 2.6 476 264 244; 9 476 264 244
IEZ|3|74|Iezekiil~Jesekiil|Capt Svinkin|74|13|18||||chequer|russian
0 420 876 0; 0.8 420 876 5; 1.18 430 760 1; 2.7 440 290 227; 9 440 290 227
NEV|3|74|Aleksandr Nevsky~Alexander Newski|Capt Bogdanovich|74|5|7||||chequer|nevsky
0 420 898 0; 0.85 420 898 4; 1.32 430 760 358; 2.8 412 324 212; 9 412 324 212
PRO|3|frigate|Provornyi~Prowornyj|Capt Ivan Yepanchin|48|3|4||||yellow2|rfrig
0 420 920 0; 0.9 420 920 4; 1.5 430 760 355; 3 395 358 201; 9 395 358 201
ELE|3|frigate|Yelena~Jelena|Capt Nikolai Yepanchin|38|0|5||||yellow2|rfrig
0 420 942 0; 0.95 420 942 3; 1.65 430 760 355; 3.1 396 385 194; 9 396 385 194
KAS|3|frigate|Kastor|Capt Sytin|36|0|0||||yellow2|rfrig
0 420 964 0; 1 420 964 3; 2.01 430 760 357; 3.2 420 520 20; 9 420 520 20
KON|3|frigate|Konstantin|Commander Khrushchov|44|0|1||||yellow2|rfrig
0 396 985 0; 2.7 396 985 4; 3.81 414 760 7; 4.8 440 560 20; 9 440 560 20
LEO|1|60|Leone||60||||mt3.6 z4||yellow1|sunk
0 680 582 213; 9 680 582 213
IHS|1|60|Ihsania~Ihsanije||64||||ft3 mt3.4 z4||yellow1|ihsania
0 706 526 198; 9 706 526 198
SUR|1|60|Surya||56||||zt3.7 mt4.2 f5||yellow2|burnt
0 719 464 185; 9 719 464 185
EGF|1|frigate|Eighth Ottoman frigate~Achte osmanische Fregatte||48||||mt4||yellow1|sunk
0 718 408 173; 9 718 408 173
GUE|1|60|Guerrière|Admiral Moharrem Bey|60||||z3.1 m3.4 ft3.6||yellow1|moharrem
0 704 346 160; 9 704 346 160
FAH|1|74|Fahti Bahri~Fathi Bahri|Admiral Capitan Bey|74||||zt2.6 m3 f3.5||red1|capitan
0 669 283 142; 9 669 283 142
BUR|1|70|Burj Zafer~Burdsch Safer||70||||z3 mt3.3 f4||red1|burnt
0 631 245 127; 9 631 245 127
GHI|1|84|Ghiuh Rewan~Ghiuh Rewan|Admiral Tahir Pasha|84||||f3.6 m4.2 z4.5||red1|tahir
0 579 218 108; 9 579 218 108
FEV|1|60|Fevz Nusrat~Fews Nusrat||64||||mt3.4 z3.8 f4.4||yellow1|sunk
0 527 210 89; 9 527 210 89
KAI|1|60|Ka’id Zafer~Kaid Safer||64||||m3.8 z4.2||red1|blown
0 478 219 71; 9 478 219 71
KEY|1|60|Fifth Ottoman frigate~Fünfte osmanische Fregatte||48||||ft3.6 m4.3||yellow2|burnt
0 432 243 54; 9 432 243 54
FEY|1|60|Sixth Ottoman frigate~Sechste osmanische Fregatte||48||||z3.9 mt4.5||red1|sunk
0 393 280 39; 9 393 280 39
MEJ|1|60|Seventh Ottoman frigate~Siebte osmanische Fregatte||48||||m4.6 f5.2||yellow1|blown
0 365 325 25; 9 365 325 25
OFA|1|frigate|First Ottoman frigate~Erste osmanische Fregatte||48||||mt4 z4.5||yellow1|sunk
0 348 373 14; 9 348 373 14
OFB|1|frigate|Second Ottoman frigate~Zweite osmanische Fregatte||48||||m5||red1|blown
0 340 424 3; 9 340 424 3
OFC|1|frigate|Sultana||56||||mt3.6 f4.3||yellow2|sultana
0 343 480 352; 9 343 480 352
OFD|1|frigate|Third Ottoman frigate~Dritte osmanische Fregatte||48||||z5 mt5.2||red1|blown
0 355 530 341; 9 355 530 341
OFE|1|frigate|Fourth Ottoman frigate~Vierte osmanische Fregatte||48||||mt4.8||yellow1|afloat
0 376 575 329; 9 376 575 329
COA|1|corvette|First corvette~Erste Korvette||22||||mt5||yellow1|sunk
0 744 552 201; 9 744 552 201
COB|1|corvette|Second corvette~Zweite Korvette||22||||m5.1||black|blown
0 759 496 190; 9 759 496 190
COC|1|corvette|Third corvette~Dritte Korvette||22||||||red1|burnt
0 764 438 180; 9 764 438 180
COD|1|corvette|Fourth corvette~Vierte Korvette||22||||z4.8||yellow1|sunk
0 758 380 169; 9 758 380 169
COE|1|corvette|Fifth corvette~Fünfte Korvette||22||||mt5||black|afloat
0 742 324 159; 9 742 324 159
COF|1|corvette|Sixth corvette~Sechste Korvette||22||||m5.1||red1|burnt
0 717 274 147; 9 717 274 147
COG|1|corvette|Seventh corvette~Siebte Korvette||22||||||yellow1|blown
0 683 231 136; 9 683 231 136
COH|1|corvette|Eighth corvette~Achte Korvette||22||||z4.8||black|sunk
0 642 198 123; 9 642 198 123
COI|1|corvette|Ninth corvette~Neunte Korvette||22||||mt5||red1|afloat
0 596 175 109; 9 596 175 109
COJ|1|corvette|Tenth corvette~Zehnte Korvette||22||||m5.1||yellow1|blown
0 547 165 95; 9 547 165 95
COK|1|corvette|Eleventh corvette~Elfte Korvette||22||||||black|sunk
0 497 167 81; 9 497 167 81
COL|1|corvette|Twelfth corvette~Zwölfte Korvette||22||||z4.8||red1|burnt
0 449 181 67; 9 449 181 67
COM|1|corvette|Thirteenth corvette~Dreizehnte Korvette||22||||mt5||yellow1|afloat
0 405 207 53; 9 405 207 53
CON|1|corvette|Fourteenth corvette~Vierzehnte Korvette||22||||m5.1||black|sunk
0 366 243 41; 9 366 243 41
BGA|1|brig|First brig~Erste Brigg||16||||||black|blown
0 803 484 187; 9 803 484 187
BGB|1|brig|Second brig~Zweite Brigg||16||||mt5.3||yellow1|sunk
0 805 417 176; 9 805 417 176
BGC|1|brig|Third brig~Dritte Brigg||16||||ft5.6||black|afloat
0 795 350 166; 9 795 350 166
BGD|1|brig|Fourth brig~Vierte Brigg||16||||||yellow1|burnt
0 772 288 155; 9 772 288 155
BGE|1|brig|Fifth brig~Fünfte Brigg||16||||mt5.3||black|sunk
0 739 232 143; 9 739 232 143
BGF|1|brig|Sixth brig~Sechste Brigg||16||||ft5.6||yellow1|blown
0 696 186 131; 9 696 186 131
BGG|1|brig|Seventh brig~Siebte Brigg||16||||||black|afloat
0 646 151 118; 9 646 151 118
BGH|1|brig|Eighth brig~Achte Brigg||16||||mt5.3||yellow1|sunk
0 590 130 104; 9 590 130 104
BGI|1|brig|Ninth brig~Neunte Brigg||16||||ft5.6||black|burnt
0 532 122 90; 9 532 122 90
BGJ|1|brig|Tenth brig~Zehnte Brigg||16||||||yellow1|afloat
0 474 129 76; 9 474 129 76
BGK|1|brig|Eleventh brig~Elfte Brigg||16||||mt5.3||black|blown
0 420 149 62; 9 420 149 62
BGL|1|brig|Twelfth brig~Zwölfte Brigg||16||||ft5.6||yellow1|sunk
0 371 183 49; 9 371 183 49
FSA|1|brig|First fireship~Erster Brander||||||||black|firea
0 648 628 250; 9 648 628 250
FSB|1|brig|Second fireship~Zweiter Brander||||||||black|fireb
0 664 692 270; 9 664 692 270
FSC|1|brig|Third fireship~Dritter Brander||||||||black|firec
0 380 640 90; 9 380 640 90
NEO|1|fort|Fort of Navarino~Festung Navarino||40||||||black|fort
0 572 835 300; 9 572 835 300
SPB|1|fort|Sphacteria battery~Batterie auf Sphakteria||12||||||black|fort
0 328 850 40; 9 328 850 40`

const fates={
  codr:['Allied flagship. Fights the ships of Capitan Bey and Moharrem Bey, one on each side, and loses her mizzen mast','Flaggschiff der Verbündeten. Kämpft nach beiden Seiten gegen die Schiffe von Capitan Bey und Moharrem Bey und verliert den Besanmast'],
  bath:['Captain Bathurst, 63 years old, is killed. Highest loss of the British ships','Kapitän Bathurst, 63 Jahre alt, fällt. Höchste Verluste der Briten'],
  albion:['Under fire from three ships of the line until the Breslau comes to help','Liegt im Feuer dreier Linienschiffe, bis die Breslau zu Hilfe kommt'],
  late:['Needs two hours to reach her place in the light wind','Braucht bei dem schwachen Wind zwei Stunden bis zu ihrem Platz'],
  dart:['Watches the fireships at the entrance. Her boats draw the first shots','Bewacht die Brander an der Einfahrt. Ihre Boote ziehen die ersten Schüsse auf sich'],
  talbot:['Hard pressed by three opponents until the Armide steps in','Von drei Gegnern bedrängt, bis die Armide eingreift'],
  rose:['Saves the Armide from a fireship','Rettet die Armide vor einem Brander'],
  small:['One of the small ships that keep the fireships away','Eines der kleinen Schiffe, die die Brander fernhalten'],
  hind:['Codrington’s tender. Her lieutenant takes the tiny cutter into the fight without orders','Codringtons Beiboot. Ihr Leutnant führt den winzigen Kutter ohne Befehl ins Gefecht'],
  rigny:['French flagship. Drawn into the fight by the first cannon shot','Französisches Flaggschiff. Vom ersten Kanonenschuss ins Gefecht gezogen'],
  scipion:['A fireship catches under her bowsprit and sets her sails alight. She fights on','Ein Brander verfängt sich unter ihrem Bugspriet und setzt die Segel in Brand. Sie kämpft weiter'],
  trident:['Tows the burning fireship away from the Scipion','Schleppt den brennenden Brander von der Scipion weg'],
  breslau:['Leaves her place on her own decision and closes the gap between British and Russians','Verlässt aus eigenem Entschluss ihren Platz und schließt die Lücke zwischen Briten und Russen'],
  armide:['Places herself between the Talbot and her strongest opponent','Legt sich zwischen die Talbot und deren stärksten Gegner'],
  azov:['Russian flagship under Captain Lazarev, who had sighted Antarctica seven years before. Hit 153 times','Russisches Flaggschiff unter Kapitän Lasarew, der sieben Jahre zuvor die Antarktis gesichtet hatte. 153 Treffer'],
  russian:['Fights at the northern end of the crescent, badly damaged','Kämpft am nördlichen Ende des Halbmonds, schwer beschädigt'],
  nevsky:['Fights at the northern end of the crescent','Kämpft am nördlichen Ende des Halbmonds'],
  rfrig:['Comes in with the last ships','Läuft mit den letzten Schiffen ein'],
  capitan:['Shot to pieces by the Asia, drifts away as a wreck','Von der Asia zusammengeschossen, treibt als Wrack ab'],
  moharrem:['Moharrem Bey sends word that he will not fire. When an interpreter is shot at her side, the Asia destroys her','Moharrem Bey lässt ausrichten, er werde nicht schießen. Als an ihrer Bordwand ein Dolmetscher erschossen wird, zerstört die Asia sie'],
  sultana:['Strikes her flag to the Armide, whose captain hoists the British flag beside the French one in honour of the Talbot. Burns out later','Streicht die Flagge vor der Armide, deren Kapitän zu Ehren der Talbot die britische neben der französischen Flagge setzt. Brennt später aus'],
  tahir:['Flagship of Tahir Pasha, commander of the fleet. Dismasted, but still afloat','Flaggschiff von Tahir Pascha, dem Befehlshaber der Flotte. Entmastet, aber noch schwimmfähig'],
  ihsania:['Burns opposite the Sirène and blows up','Brennt der Sirène gegenüber und fliegt in die Luft'],
  blown:['Burns and blows up','Brennt und fliegt in die Luft'],
  sunk:['Sinks at her anchors','Sinkt vor Anker'],
  burnt:['Set on fire and burnt out','In Brand geraten und ausgebrannt'],
  afloat:['Still afloat at the end','Schwimmt am Ende noch'],
  firea:['Drifts against the Scipion, is towed off and burns out','Treibt gegen die Scipion, wird weggeschleppt und brennt aus'],
  fireb:['Sunk by the guns of the small ships','Von den Kanonen der kleinen Schiffe versenkt'],
  firec:['Sent against the Armide, burns out without harm','Auf die Armide angesetzt, brennt aus, ohne Schaden anzurichten'],
  fort:['Lets the fleet pass, fires later and is silenced','Lässt die Flotte passieren, feuert später und wird zum Schweigen gebracht']
}

const guns=[]
// Two ships fire at each other, or with > only the first at the second.
const fight=(from,to,...couples)=>{for(const [i,pair] of couples.join(' ').split(' ').entries()){const [a,b]=pair.split(/[->]/),f=(from+i%5*.07).toFixed(2);guns.push(`${f} ${to} ${a} ${b}`);if(pair.includes('-'))guns.push(`${f} ${to} ${b} ${a}`)}}
fight(1.9,3.4,'DAR-FSA DAR-FSB SIR-IHS BRI-FSB')
fight(2.1,3.4,'ASI-FAH GEN-BUR ALB-GHI SCI-LEO TRI-SUR TAL-OFC TAL-OFB')
fight(2.35,4,'SCI-IHS EGF>TRI BUR>ALB NEO>SCI SPB>TAL COA>SIR COC>TRI')
fight(2.6,4,'ASI-GUE ARM-OFD ARM-OFC ROS-FSC MOS-FSB AZO-FEV GAN-KAI')
fight(3,5,'AZO-GHI IEZ-KEY NEV-FEY PRO-MEJ ELE-OFA KAS-OFB AZO-KAI COE>ASI COF>GEN COH>AZO')
fight(3.5,5,'ASI-FAH GEN-BUR BRE-GHI ALB-GHI SIR-IHS TRI-EGF SCI-LEO TAL-OFC ARM-OFD')
fight(4,5.6,'GAN-KEY COG>ASI COI>GAN COJ>IEZ BGD>ASI BGF>GEN BGH>AZO')
fight(4.6,6.2,'CAM-OFB GLA-OFE GLA-SPB ASI-COE GEN-COF AZO-COH GAN-COI SIR-SUR TRI-COC BRE-COG')
fight(5.3,6.8,'ASI-BGD GEN-BGE ALB-COH AZO-COI GAN-COJ IEZ-COK NEV-COL KON-OFB TRI-BGB SIR-COB CAM-CON')
fight(6,6.9,'BRE-BGG GAN-BGI IEZ-BGJ ASI-COE SCI-COE')

export default seaBattle({
  id:'navarino',title:['Battle of Navarino','Schlacht von Navarino'],colours:['#a81f2d','#2c6e49','#27468f','#7a4a1c'],
  commands:['Codrington','Tahir Pasha'],
  plan:{height:1000,drawn:true},
  armies:[['British','Briten'],['Ottomans and Egyptians','Osmanen und Ägypter'],['French','Franzosen'],['Russians','Russen']],
  phases:[
    [['14:00','14:00'],['Into the bay','In die Bucht'],['Greece has been fighting for its freedom for six years. Britain, France and Russia want a truce, the Sultan refuses. His ships and those of Egypt lie in the bay of Navarino in a horseshoe of three lines. In a light south-westerly wind three allied squadrons sail in to put pressure on them, with orders not to fire first.','Griechenland kämpft seit sechs Jahren um seine Freiheit. Großbritannien, Frankreich und Russland wollen einen Waffenstillstand, der Sultan lehnt ab. Seine Schiffe und die Ägyptens liegen in der Bucht von Navarino in einem Hufeisen aus drei Reihen. Bei leichtem Südwestwind laufen drei verbündete Geschwader ein, um Druck zu machen. Niemand soll zuerst schießen.']],
    [['14:15','14:15'],['Anchor beside anchor','Anker neben Anker'],['The forts let them pass. Asia, Genoa and Albion drop anchor inside the horseshoe, close to the largest Ottoman ships. On the Asia the band is called on deck. A message from Ibrahim Pasha says that he has given no permission; Codrington answers that he has come to give orders, not to take them.','Die Festungen lassen sie passieren. Asia, Genoa und Albion ankern im Inneren des Hufeisens, dicht vor den größten osmanischen Schiffen. Auf der Asia wird die Kapelle an Deck gerufen. Ibrahim Pascha lässt ausrichten, er habe keine Erlaubnis gegeben; Codrington antwortet, er sei gekommen, um Befehle zu geben, nicht um welche zu empfangen.']],
    [['14:25','14:25'],['A boat at the fireships','Ein Boot bei den Brandern'],['The Dartmouth sends a boat to ask the fireships at the entrance to move away. Musket shots kill Lieutenant Fitzroy and several sailors. Dartmouth and Sirène fire back, an Egyptian ship fires the first cannon. Within minutes the whole bay is in battle.','Die Dartmouth schickt ein Boot, das die Brander an der Einfahrt zum Verlegen auffordern soll. Gewehrschüsse töten Leutnant Fitzroy und mehrere Matrosen. Dartmouth und Sirène schießen zurück, ein ägyptisches Schiff feuert die erste Kanone ab. In wenigen Minuten steht die ganze Bucht im Gefecht.']],
    [['15:00','15:00'],['In the smoke','Im Rauch'],['The Russians find their places in smoke so thick that friend and foe look alike. A fireship hangs under the bowsprit of the Scipion until the Trident tows it off. The Breslau leaves her place to help the Albion.','Die Russen suchen ihre Plätze in so dichtem Rauch, dass Freund und Feind kaum zu unterscheiden sind. Ein Brander hängt unter dem Bugspriet der Scipion, bis die Trident ihn wegschleppt. Die Breslau verlässt ihren Platz und hilft der Albion.']],
    [['15:30','15:30'],['Asia between two flagships','Die Asia zwischen zwei Flaggschiffen'],['Moharrem Bey has promised not to fire. Then Codrington’s interpreter is shot dead beside his ship, and the Guerrière is a burning wreck within twenty minutes. The Asia loses her mizzen mast to ships of the second and third line, which fire through the gaps.','Moharrem Bey hat versprochen, nicht zu schießen. Dann wird neben seinem Schiff Codringtons Dolmetscher erschossen, und in zwanzig Minuten ist die Guerrière ein brennendes Wrack. Die Asia verliert den Besanmast durch Schiffe der zweiten und dritten Reihe, die durch die Lücken feuern.']],
    [['16:00','16:00'],['The front line breaks','Die vordere Reihe bricht'],['The Ihsania blows up. The three Ottoman ships of the line and most of the large frigates are out of action. The Azov has been hit 153 times. Cambrian and Glasgow come in at last and silence the battery on Sphacteria.','Die Ihsania fliegt in die Luft. Die drei osmanischen Linienschiffe und die meisten großen Fregatten sind ausgeschaltet. Die Azov hat 153 Treffer. Endlich kommen auch Cambrian und Glasgow heran und bringen die Batterie auf Sphakteria zum Schweigen.']],
    [['17:00','17:00'],['Corvettes and brigs','Korvetten und Briggs'],['The small ships behind now face the full weight of the allied guns. Twice Codrington tries to stop the firing, but nobody sees his signals.','Die kleinen Schiffe dahinter stehen nun der ganzen Wucht der verbündeten Kanonen gegenüber. Zweimal versucht Codrington, das Feuer einzustellen, doch niemand sieht seine Signale.']],
    [['18:00','18:00'],['Cease fire','Feuer eingestellt'],['After four hours the guns fall silent. The Ottomans and Egyptians have fought bravely. Now they set their disabled ships on fire so that nobody can take them, and one after another explodes. Many men are still on board.','Nach vier Stunden schweigen die Kanonen. Osmanen und Ägypter haben tapfer gekämpft. Nun zünden sie ihre wehrlosen Schiffe an, damit niemand sie erbeutet, und eines nach dem anderen explodiert. Viele Männer sind noch an Bord.']],
    [['Night','Nacht'],['Explosions all night','Explosionen die ganze Nacht'],['The allies stay at quarters among burning wrecks. None of their ships is lost.','Die Verbündeten bleiben zwischen brennenden Wracks auf Gefechtsstation. Keines ihrer Schiffe ist verloren.']],
    [['21 October','21. Oktober'],['An untoward event','Ein unliebsames Ereignis'],['Some sixty ships are gone. In London the government calls the victory of its own admiral an untoward event and recalls him the next year. For Greece it is the turning point: French troops land, Russia goes to war with the Sultan, and in 1830 Greece is independent. It is the last great battle fought entirely under sail.','Rund sechzig Schiffe sind verloren. In London nennt die Regierung den Sieg des eigenen Admirals ein unliebsames Ereignis und beruft ihn im Jahr darauf ab. Für Griechenland ist es die Wende: Französische Truppen landen, Russland führt Krieg gegen den Sultan, und 1830 ist Griechenland unabhängig. Es ist die letzte große Schlacht, die nur unter Segeln geschlagen wird.']]
  ],
  ships,fates,
  grapples:[],
  fire:{IHS:[4.25,5.0],SUR:[5.3,6.4],GUE:[3.35,4.1],FAH:[4.9,6.0],BUR:[5.15,5.9],KAI:[4.65,5.4],KEY:[5.6,6.7],MEJ:[5.75,6.5],OFB:[6.35,7.1],OFC:[4.6,5.7],OFD:[5.35,6.1],COB:[5.3,6.05],COC:[5.8,6.9],COF:[5.97,7.07],COG:[4.79,5.54],COJ:[4.96,5.71],COL:[6.31,7.41],BGA:[4.65,5.4],BGD:[4.84,5.94],BGF:[4.83,5.58],BGI:[5.02,6.12],BGK:[5.01,5.76],FSA:[1.9,3.0],FSC:[2.8,3.9]},
  blast:{IHS:5.0,GUE:4.1,BUR:5.9,KAI:5.4,MEJ:6.5,OFB:7.1,OFD:6.1,COB:6.05,COG:5.54,COJ:5.71,BGA:5.4,BGF:5.58,BGK:5.76},
  sinking:{LEO:[4.4,5.1],SUR:[6.0,6.4],EGF:[5.0,5.7],FAH:[5.6,6.0],FEV:[4.1,4.8],KEY:[6.3,6.7],FEY:[5.5,6.2],OFA:[4.9,5.6],OFC:[5.3,5.7],COA:[4.5,5.2],COC:[6.5,6.9],COD:[4.67,5.37],COF:[6.67,7.07],COH:[5.69,6.39],COK:[5.86,6.56],COL:[7.01,7.41],CON:[6.03,6.73],BGB:[5.6,6.3],BGD:[5.54,5.94],BGE:[6.14,6.84],BGH:[6.68,7.38],BGI:[5.72,6.12],BGL:[5.96,6.66],FSA:[2.6,3.0],FSB:[3.5,4.2],FSC:[3.5,3.9]},
  gone:{LEO:5.1,SUR:6.4,EGF:5.7,FAH:6.0,FEV:4.8,KEY:6.7,FEY:6.2,OFA:5.6,OFC:5.7,COA:5.2,COC:6.9,COD:5.37,COF:7.07,COH:6.39,COK:6.56,COL:7.41,CON:6.73,BGB:6.3,BGD:5.94,BGE:6.84,BGH:7.38,BGI:6.12,BGL:6.66,FSA:3.0,FSB:4.2,FSC:3.9},
  guns:guns.join(';'),
  fights:[[1.9,3,640,650,['The fireships at the entrance','Die Brander an der Einfahrt'],'DAR FSA FSB SIR SCI'],[2.2,4.2,670,310,['Codrington between two admirals','Codrington zwischen zwei Admiralen'],'ASI FAH GUE'],[2.3,5,600,230,['The ships of the line','Die Linienschiffe'],'GEN ALB BRE BUR GHI'],[2.8,6,440,260,['The Russians','Die Russen'],'AZO GAN IEZ NEV FEV KAI KEY FEY'],[2.2,6,370,470,['The western side','Die westliche Seite'],'TAL ARM ROS CAM GLA OFB OFC OFD'],[5.4,6.9,620,150,['The second and third line','Die zweite und dritte Reihe'],'COE COF COG BGD BGE BGF']],
  sea:{
    printed:0,keep:[[0,0,1200,1000]],
    metres:6,wind:225,swell:215,anchored:true,moon:false,ensigns:['blueEnsign','ottoman','bourbon','russian'],nations:[0,3,0,2],ground,lanterns:true,flags:{ASI:'blue'},approach:[-1,.7],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,37,212,.2,.25,.25],[1,35,216,.2,.25,.25],[2,33,220,.2,.25,.3],[3,29,227,.2,.25,.35],[4,24,234,.2,.25,.4],[5,20,239,.22,.25,.4],[6,8,250,.25,.25,.4],[6.6,1,256,.25,.25,.45],[7,-6,262,.25,.25,.45],[7.4,-11,268,.25,.2,.45],[8.4,-11,90,.25,.2,.45],[9,22,125,.2,.2,.35]],
    shots:[[0,'ASI',420,200,12],[1,'GEN',400,230,12],[2,'DAR',380,240,11],[3,'SCI',360,250,10],[4,'ASI',360,230,11],[5,'SIR',420,250,11],[6,'AZO',400,170,12],[7,[600,300],1500,215,16],[8,[560,330],1300,190,14],[9,'ASI',620,215,14]],
    views:[[['Whole battle','Ganze Schlacht'],[530,480],4600,195,28],['ASI'],['SIR'],['AZO'],['GHI'],['ARM'],[['Entrance of the bay','Einfahrt der Bucht'],[460,840],1700,190,14]]
  },
  totals:[[['British','Briten'],['3 ships of the line, 4 frigates and 5 smaller ships','3 Linienschiffe, 4 Fregatten und 5 kleinere Schiffe'],['75 killed, 197 wounded','75 Tote, 197 Verwundete']],
    [['Ottomans and Egyptians','Osmanen und Ägypter'],['3 ships of the line, about 17 frigates and 50 to 60 smaller ships; 44 shown','3 Linienschiffe, etwa 17 Fregatten und 50 bis 60 kleinere Schiffe; 44 gezeigt'],['3,000 to 4,000 dead, about 60 ships','3.000 bis 4.000 Tote, etwa 60 Schiffe']],
    [['French','Franzosen'],['3 ships of the line, 2 frigates and 2 schooners','3 Linienschiffe, 2 Fregatten und 2 Schoner'],['43 killed, about 140 wounded','43 Tote, etwa 140 Verwundete']],
    [['Russians','Russen'],['4 ships of the line, 4 frigates','4 Linienschiffe, 4 Fregatten'],['59 killed, 139 wounded','59 Tote, 139 Verwundete']]],
  notes:[
    ['Allied ships, commanders and losses follow the table of Clowes; its wounded add up to one less for the British. The strength of the other side is uncertain, the lists run from 60 to 90 ships. Here 44 are shown. The names follow an order of battle in the Russian magazine “Battles” and Troude, who counts 3 ships of the line, 4 Egyptian frigates of 64 guns and 15 others of 48; ships named only on Wikipedia are numbered.','Verbündete Schiffe, Kommandanten und Verluste folgen der Tabelle von Clowes; seine Zahlen der britischen Verwundeten ergeben einen weniger. Die Stärke der Gegenseite ist unsicher, die Listen reichen von 60 bis 90 Schiffen. Hier sind 44 gezeigt. Die Namen folgen einer Schlachtordnung in der russischen Zeitschrift „Schlachten“ und Troude, der 3 Linienschiffe, 4 ägyptische Fregatten zu 64 und 15 weitere zu 48 Geschützen zählt; Schiffe, deren Namen nur Wikipedia nennt, sind nummeriert.'],
    ['The order of the Ottoman and Egyptian ships and the end of most of them are assumed. Only the three flagships, the Ihsania and the Sultana are described by name. The horseshoe is drawn after the accounts, not measured.','Die Reihenfolge der osmanischen und ägyptischen Schiffe und das Ende der meisten sind angenommen. Nur die drei Flaggschiffe, die Ihsania und die Sultana werden mit Namen beschrieben. Das Hufeisen ist nach den Berichten gezeichnet, nicht vermessen.'],
    ['Coast and hills are those of today without the harbour mole. The forts are drawn as simple batteries. 3D ships are typical of their rate, the colours of most sides are assumed.','Küste und Hügel sind die von heute ohne die Hafenmole. Die Festungen sind als einfache Batterien gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der meisten Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft'],['Troude, Batailles navales de la France, vol. 4','https://archive.org/details/bub_gb_3cRCAAAAYAAJ'],['Codrington, Memoir, vol. 2','https://archive.org/details/memoiroflifeofad02codruoft'],['Bogdanovitch, La bataille de Navarin','https://archive.org/details/labatailledenav00bogdgoog']]
})
