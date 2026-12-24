import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
SUP|0|74|HMS Superb|Capt Keats|74|0|15||||yellow2|afloat
0 1090 296 270; 1 850 294 270; 2 604 298 268; 3 508 314 262; 3.6 446 336 250; 4 402 354 254; 5 340 374 255; 6 296 394 235; 7 280 410 210; 8 274 420 200
CAE|0|80|HMS Caesar|Capt Brenton · Rear-Admiral Saumarez|80|0|0||||yellow2|afloat
0 1120 330 270; 1 1060 330 270; 2 980 330 270; 3 880 330 270; 4 760 326 270; 5 600 322 268; 5.6 480 326 262; 6 400 342 256; 6.35 330 358 262; 7 230 372 278; 8 170 350 285
VEN|0|74|HMS Venerable|Capt Hood|74|18|87||mt6.95 m7.25 f7.8 z7.9||yellow2|venerable
0 1150 300 270; 1 1080 300 270; 2 990 296 270; 3 870 286 270; 4 730 276 270; 5 560 270 268; 6 350 292 262; 6.4 270 300 270; 6.8 168 292 280; 7 140 280 275; 7.4 116 274 268; 8 98 290 200
SPE|0|74|HMS Spencer|Capt Darby|74|0|0||||yellow2|afloat
0 1150 360 270; 2 1060 362 270; 3 970 362 270; 4 860 360 270; 5 700 356 270; 6 460 358 264; 6.5 350 356 272; 7 300 350 280; 8 260 340 285
AUD|0|74|HMS Audacious|Capt Peard|74|0|0||||yellow1|afloat
0 1175 395 270; 2 1100 398 270; 4 960 398 270; 6 640 380 268; 7 480 360 272; 8 380 330 280
THA|0|frigate|HMS Thames|Capt Hollis|32|0|0||||yellow1|afloat
0 1130 268 270; 2 1010 262 270; 3 890 254 270; 4 750 248 270; 5 580 246 268; 6 350 270 262; 6.5 250 268 275; 7 176 250 240; 7.5 160 262 190; 8 140 300 200
CAR|0|frigate|Carlotta|Capt Duncan|32||||||yellow1|portuguese
0 1160 240 270; 2 1050 232 270; 4 800 230 268; 5 620 260 262; 6 420 310 258; 7 316 370 240; 8 306 380 220
CAL|0|brig|HMS Calpe|Commander Dundas|14||||||black|afloat
0 1175 270 270; 2 1080 200 270; 4 860 205 268; 6 440 280 256; 7 330 336 245; 8 320 346 230
LOU|0|brig|HMS Louisa|Lieut Truscott|8||||||black|afloat
0 1180 430 270; 2 1120 432 270; 4 960 432 270; 6 480 410 270; 7 330 426 270; 8 318 430 260
RCA|1|112|Real Carlos|Capt Esquerra|112||||ft2.75||yellow2|carlos
0 790 332 270; 1 690 328 270; 2 590 322 270; 2.6 548 324 268; 3 526 334 240; 3.4 514 350 205; 3.7 508 362 196; 8 506 372 196
HMG|1|112|San Hermenegildo|Capt Emparran|112||||||yellow2|hermenegildo
0 800 384 270; 1 696 382 270; 2 594 378 270; 3 528 378 268; 3.7 508 382 260; 8 506 392 250
ANT|2|74|Saint Antoine|Commodore Le Ray|74|||||5.1|yellow1|antoine
0 740 432 270; 1 640 430 270; 2 536 424 270; 3 450 408 268; 4 384 382 256; 5 334 392 255; 6 288 412 235; 7 268 428 210; 8 260 440 200
FER|1|90|San Fernando|Capt Malina|94||||||yellow2|cadiz
0 640 250 270; 4 236 236 275; 6 90 200 282; 8 40 150 300
ARG|1|80|Argonauta|Capt Herrera|80||||||yellow2|cadiz
0 660 300 270; 4 246 290 272; 6 84 260 280; 8 30 210 300
AGU|1|74|San Agustín|Capt Topete|74||||||red1|cadiz
0 600 200 270; 4 190 190 275; 6 70 150 285; 8 60 100 300
SAB|1|frigate|Sabina|Vice-Admiral Moreno · Rear-Admiral Linois|44||||||yellow1|cadiz
0 560 280 270; 4 140 262 275; 6 48 220 282; 8 24 170 300
FOR|2|80|Formidable|Capt Troude|80||||zt7.3||yellow2|cadiz
0 680 350 270; 2 480 340 270; 4 290 318 275; 5 232 304 276; 6 170 288 278; 6.5 132 276 280; 7 112 262 275; 7.4 88 250 280; 8 44 236 285
IND|2|80|Indomptable|Capt Lucas|80||||||yellow2|cadiz
0 620 400 270; 4 200 372 275; 6 84 340 285; 8 30 280 300
DES|2|74|Desaix|Capt Christy-Pallière|74||||||yellow1|cadiz
0 580 350 270; 4 160 330 275; 6 50 300 285; 8 24 250 300
LIB|2|frigate|Libre|Capt Proteau|40||||||yellow1|cadiz
0 540 440 270; 4 150 420 278; 6 50 380 288; 8 24 320 300
MUI|2|frigate|Muiron|Capt Martinencq|40||||||yellow1|cadiz
0 520 220 270; 4 110 200 275; 6 34 170 285; 8 24 120 300
VAU|2|brig|Vautour|Lieut Kémel|14||||||black|cadiz
0 500 330 270; 4 90 310 275; 6 28 270 285; 8 50 60 300`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  venerable:['Loses all her masts and runs aground. Saved the same day','Verliert alle Masten und läuft auf Grund. Noch am selben Tag gerettet'],
  portuguese:['Portuguese frigate with the British squadron','Portugiesische Fregatte beim britischen Geschwader'],
  carlos:['Burns and blows up','Brennt und explodiert'],
  hermenegildo:['Catches fire from Real Carlos and blows up','Fängt von der Real Carlos Feuer und explodiert'],
  antoine:['Taken, reaches England as HMS San Antonio','Erobert, erreicht England als HMS San Antonio'],
  cadiz:['Reaches Cadiz','Erreicht Cádiz']
}

export default seaBattle({
  id:'gibraltar',title:['Night battle in the Strait of Gibraltar','Nachtgefecht in der Straße von Gibraltar'],colours:['#a81f2d','#c98a12','#2459a8'],
  commands:['Saumarez','Moreno, Linois'],
  plan:{height:560,drawn:true},
  armies:[['British','Briten'],['Spanish','Spanier'],['French','Franzosen']],
  phases:[
    ['20:40',['Superb goes ahead','Die Superb eilt voraus'],['After Algeciras a strong Spanish squadron has fetched Linois and his ships. Nine ships of the line now make for Cadiz. Saumarez has repaired his ships in six days and follows with five. He sends the fastest ahead: Keats in Superb.','Nach Algeciras hat ein starkes spanisches Geschwader Linois und seine Schiffe abgeholt. Neun Linienschiffe laufen nun nach Cádiz. Saumarez hat seine Schiffe in sechs Tagen geflickt und folgt mit fünf. Er schickt das schnellste voraus: Keats auf der Superb.']],
    ['22:00',['Alone in the dark','Allein im Dunkeln'],['The east wind freshens. Superb leaves the squadron further and further behind. By eleven even Caesar is three miles astern.','Der Ostwind frischt auf. Die Superb lässt das Geschwader immer weiter zurück. Um elf ist selbst die Caesar drei Meilen hinter ihr.']],
    ['23:20',['Three broadsides','Drei Breitseiten'],['Keats sees three large ships close together to port. He shortens sail and fires three broadsides into the nearest, the three-decker Real Carlos. Her fore topmast falls, then she is on fire. Superb makes sail and disappears.','Keats sieht an Backbord drei große Schiffe dicht beieinander. Er nimmt Segel weg und feuert drei Breitseiten in das nächste, den Dreidecker Real Carlos. Dessen Vormarsstenge fällt, dann brennt er. Die Superb setzt Segel und verschwindet.']],
    ['23:35',['Friend against friend','Freund gegen Freund'],['The burning ship swings into the wind and drops back. In the dark the three neighbours take one another for enemies and fire at each other.','Das brennende Schiff dreht in den Wind und fällt zurück. Im Dunkeln halten die drei Nachbarn einander für Feinde und beschießen sich gegenseitig.']],
    ['23:50',['Two three-deckers on fire','Zwei Dreidecker in Flammen'],['Real Carlos has run into San Hermenegildo and sets her alight as well. A little further on, Superb has caught up with the French Saint Antoine.','Die Real Carlos ist mit der San Hermenegildo zusammengestoßen und steckt auch sie in Brand. Ein Stück weiter hat die Superb die französische Saint Antoine eingeholt.']],
    ['00:15',['The first explosion','Die erste Explosion'],['Real Carlos blows up. Soon afterwards Saint Antoine surrenders to Superb after half an hour of fighting.','Die Real Carlos explodiert. Kurz darauf ergibt sich die Saint Antoine nach einer halben Stunde Kampf der Superb.']],
    ['00:30',['The second explosion','Die zweite Explosion'],['San Hermenegildo blows up too. About 1,700 men die on the two ships, 300 are saved. The British ships coming up fire at Saint Antoine, because her commodore’s pennant is still flying.','Auch die San Hermenegildo explodiert. Etwa 1.700 Menschen sterben auf den beiden Schiffen, 300 werden gerettet. Die nachrückenden Briten beschießen die Saint Antoine, weil dort noch der Stander des Kommodore weht.']],
    ['05:30',['Formidable defends herself','Die Formidable wehrt sich'],['At daybreak, off the coast south of Cadiz, Venerable and the frigate Thames catch up with the last French ship. In light airs the two ships of the line fight within musket shot.','Bei Tagesanbruch holen Venerable und die Fregatte Thames vor der Küste südlich von Cádiz das letzte französische Schiff ein. Bei schwachem Wind kämpfen die beiden Linienschiffe auf Musketenschussweite.']],
    ['08:00',['Venerable without masts','Die Venerable ohne Masten'],['Venerable has lost every mast and drifts ashore. Her crew and the boats of the squadron get her off again. Formidable reaches Cadiz, where Troude is celebrated. Three allied ships of the line are lost.','Die Venerable hat alle Masten verloren und treibt auf den Strand. Ihre Besatzung und die Boote des Geschwaders bringen sie wieder frei. Die Formidable erreicht Cádiz, wo Troude gefeiert wird. Drei verbündete Linienschiffe sind verloren.']]
  ],
  ships,fates,grapples:[[3.75,5.05,'RCA','HMG',13,-2,20]],
  guns:`2.05 2.8 SUP RCA;2.9 3.6 RCA HMG;2.95 3.6 HMG RCA;3 3.3 ANT RCA;4 5.08 SUP ANT;4.05 5 ANT SUP;6 6.3 CAE ANT;6 6.2 VEN ANT;6.05 6.2 THA ANT;6.75 7.7 VEN FOR;6.6 7.9 FOR VEN;7.05 7.5 THA FOR`,
  fire:{RCA:[2.7,5.05],HMG:[3.85,6.08]},blast:{RCA:5.06,HMG:6.09},
  fights:[[2,2.9,590,310,['Superb surprises Real Carlos','Die Superb überrascht die Real Carlos'],'SUP RCA'],[3,6,508,372,['The burning three-deckers','Die brennenden Dreidecker'],'RCA HMG'],[4,5.1,365,370,['Superb and Saint Antoine','Superb und Saint Antoine'],'SUP ANT'],[6.7,7.8,120,268,['Venerable and Formidable','Venerable und Formidable'],'VEN FOR THA']],
  sea:{
    printed:0,keep:[[0,0,1200,560]],
    metres:12,wind:90,swell:90,moon:false,ensigns:['blueEnsign','spanish','french'],nations:[0,2,1],flags:{CAE:'blue'},
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-13,305,.35,.9,.5],[1,-14,322,.35,1.1,.5],[2,-14,343,.35,1.3,.5],[6,-14,2,.4,1.6,.5],[6.6,-10,50,.4,1.3,.5],[7,7,66,.35,.8,.45],[8,37,86,.3,.6,.4]],
    shots:[[0,'SUP',420,60,9],[1,'SUP',420,70,9],[2,'RCA',420,330,9],[3,'RCA',380,330,8],[4,'RCA',480,320,8],[5,'RCA',700,320,8],[6,'HMG',800,330,8],[7,'VEN',420,130,9],[8,'VEN',300,140,9]],
    views:[[['Whole battle','Ganze Schlacht'],[540,330],4600,330,26],['SUP'],['RCA'],['HMG'],['ANT'],['CAE'],['VEN'],['FOR']]
  },
  totals:[[['British','Briten'],['5 ships of the line, 2 frigates and 2 small vessels, with a Portuguese frigate among them','5 Linienschiffe, 2 Fregatten und 2 kleine Schiffe, darunter eine portugiesische Fregatte'],['18 killed and 102 wounded, no ship lost','18 Tote und 102 Verwundete, kein Schiff verloren']],
    [['Spanish','Spanier'],['5 ships of the line and a frigate','5 Linienschiffe und eine Fregatte'],['2 ships of 112 guns blown up, about 1,700 dead','2 Schiffe mit 112 Geschützen explodiert, etwa 1.700 Tote']],
    [['French','Franzosen'],['4 ships of the line, 2 frigates and a lugger','4 Linienschiffe, 2 Fregatten und ein Logger'],['Saint Antoine taken, more than 20 casualties in Formidable','Saint Antoine erobert, über 20 Tote und Verwundete auf der Formidable']]],
  notes:[
    ['Times, the order of events and the positions of Superb and her opponents follow Clowes. No plan of the action was found. The courses of the other ships are invented to fit the account.','Zeiten, Ablauf und die Stellungen der Superb und ihrer Gegner folgen Clowes. Ein Plan des Gefechts wurde nicht gefunden. Die Kurse der übrigen Schiffe sind passend zum Bericht erfunden.'],
    ['The morning fight took place many miles further north-west, off the coast at Sancti Petri. It is moved to the edge of this map, and the coast is left out.','Das Gefecht am Morgen fand viele Meilen weiter nordwestlich statt, vor der Küste bei Sancti Petri. Es ist an den Rand dieser Karte gerückt, die Küste fehlt.'],
    ['The moon had set early that evening. The night is still shown lighter than it was. 3D ships are typical of their rate, the colours of the ships’ sides are assumed.','Der Mond war an diesem Abend früh untergegangen. Die Nacht ist trotzdem heller gezeigt, als sie war. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft']]
})
