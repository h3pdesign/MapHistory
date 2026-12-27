import {sailing,steamBattle} from './sailing.js'

// Off Lissa (Vis), 20 July 1866. Kilometres count from the gap in the Italian line where Tegetthoff broke through at ten to eleven.
const sail=sailing(43.17,16.05,'15:30'),{line,form,all}=sail
// Italian ironclads in line ahead, steering north-north-east. Vacca's three ships have drawn away from the rest.
line('CAR CAS ANC',.4,'10:00 40 4; 10:25 30 5; 10:52 300L 6; 11:00 262 6; 11:08 215 5; 11:18 170 5; 11:30 230R 5; 11:50 300 4; 12:20 310 2; 13:10 250 1',[.78,-1.35],'10:50')
line('ITA PAL SMA',.4,'10:00 40 4; 10:25 30 5; 10:53 60 5; 10:58 110 5; 11:06 200 4; 11:14 205 1.5; 11:18 205 0',[-.6,1.04],'10:50')
line('POR MPI VAR',.45,'10:00 40 4; 10:25 30 5; 11:02 12 4; 11:09 5 6; 11:18 320 6; 11:40 280 4; 12:20 280 2; 13:10 250 1',[-.58,1.2],'11:07')
line('AFF',0,'10:00 40 4; 10:25 30 5',[-.2,1.3],'10:50')
form('AFF',0,'10:52 45 8; 10:57 120R 8; 11:08 @3.45:3.15; 11:27 @1.72:3.95; 11:34.6 330R 8; 11:46 @-5.3:-1.5; 12:30 300 2; 13:10 250 1',1)
line('TER',0,'10:00 20 3.5; 11:40 330 3; 12:20 290 2; 13:10 250 1',[-11,8.6])
form('PAL',0,'10:57 20L 6; 11:03 310 7; 11:20 285 5; 11:50 270 2; 12:30 250 .6',6)
form('SMA',0,'10:57 60 6; 11:03 170R 7; 11:12 250 6; 11:22 345 5; 11:45 300 4; 12:25 290 2; 13:10 250 1',6)
// Albini's wooden ships and Governolo keep off, to the west of the island.
line('ADE EMA UMB GAE',.45,'10:00 20 3; 11:00 330 2; 12:00 300 2; 13:10 250 1',[-6.2,6.4])
line('GOV',0,'10:00 20 3; 11:00 340 3; 11:50 @-7.45:-4.3; 12:40 250 .6',[-5.4,6.6])
// The Austrian wedges: the ship at the point, the left wing, the right wing.
const wedge=(point,left,right,back,step=.17)=>{
  const u=Math.SQRT1_2,at=(b,r)=>[-b*u-r*u-back*u,-b*u+r*u-back*u],go='10:00 135 8.5; 10:40 135 9'
  line(point,0,go,at(0,0),'10:50');left.split(' ').forEach((c,i)=>line(c,0,go,at((i+1)*.2,-(i+1)*step),'10:50'));right.split(' ').forEach((c,i)=>line(c,0,go,at((i+1)*.2,(i+1)*step),'10:50'))
}
wedge('FMX','HAB SAL KMX','JUA DRA EUG',0)
wedge('KAI','NOV FRI ADR','SWZ RDK DON',1.5)
wedge('HUM','VEL REK','DAL SEE',2.9)
wedge('ELI','GRF','AND',.7,.3)
const gather='12:15 45L 4; 12:40 100 2; 13:10 100 1'
form('FMX',0,'10:55 120 9; 11:02 90 8',1)
form('FMX',0,'11:07 215R 8; 11:12 294R 11.5; 11:19 294 0',5,[1.129,1.87],'11:22')
form('FMX',0,'11:24 294 0; 11:26 330 3; 11:32 200L 7; 11:45 @2.4:5.2; '+gather,1)
form('HAB',0,'10:54 60L 9; 11:00 330 7; 11:05 230L 5; 11:11 130L 6; 11:28 120 6; 11:45 @2.05:5.5; '+gather,1)
form('KMX',0,'10:55 40L 9; 11:01 320 8; 11:09 60R 6; 11:17 140 7; 11:28 125 7; 11:45 @1.7:5.8; '+gather,1)
form('SAL',0,'10:54 95 9; 11:00 20L 8; 11:08 300 6; 11:15 220 6; 11:24 150 7; 11:45 @1.35:6.1; '+gather,1)
form('JUA',0,'10:54 170 9; 11:02 230 8; 11:10 320R 7; 11:20 70R 6; 11:30 160 7; 11:45 @1:6.4; '+gather,1)
form('DRA',0,'10:54 160 8; 11:00 220 6; 11:06 300R 6; 11:13 350 5; 11:20 100R 6; 11:30 170 7; 11:45 @.65:6.7; '+gather,1)
form('EUG',0,'10:54 150 9; 11:03 200 8; 11:10 270 8; 11:18 180L 6; 11:30 150 6; 11:45 @.3:7; '+gather,1)
// The wooden ships turn south and meet Riboty. The Kaiser runs into the Re di Portogallo.
all('KAI NOV FRI ADR SWZ RDK DON','10:51 135 9; 10:52 195 8.5; 10:57 215 7; 11:10 180 6; 11:20 130 7; 11:45 100 4; '+gather)
all('HUM DAL VEL SEE REK','10:54 135 9; 10:55 200 8; 11:08 190 5; 11:25 135 7; 11:45 110 4; '+gather)
all('ELI GRF AND','10:52 135 9; 10:53 170 8; 11:08 190 7; 11:25 120 8; 11:45 100 4; '+gather)
form('KAI',0,'10:58 200 5; 11:01 97L 8.5; 11:07 97 0; 11:12 135R 3; 11:20 150 6',5,[-.53,1.19],'11:09')
form('KAI',0,'11:44 @3.6:6.6; 12:20 125 6; 13:00 @10.3:11.2; 13:20 100 0',1)

/** Start of the phase, moment of the scene, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her, ships left out, ships the map shows. */
const plan=[
  ['10:08','10:18',.5,3,'FMX','','','','FMX KAI ITA CAR'],
  ['10:34','10:41',.5,3,'ITA','','','','FMX KAI ITA CAR POR'],
  ['10:46','10:51',.5,3,'FMX','','','','FMX KAI ITA CAR POR'],
  ['11:01','11:06.7',.5,3,'POR','','','','KAI POR ITA CAR FMX'],
  ['11:12','11:19.6',.55,3,'ITA','','','','ITA FMX POR CAR'],
  ['11:27','11:35',.5,3,'KAI','','','','KAI AFF FMX POR'],
  ['12:05','12:25',.5,3,'FMX','','','','FMX KAI POR PAL'],
  ['14:20','14:29.5',.5,3,'PAL','','','','PAL AFF CAR'],
  ['14:40','14:50',0,3,'FMX','','','','FMX KAI AFF CAR']
]

// CODE|army|class|Name~German|commander|guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
FMX|0|ferdinand|Erzherzog Ferdinand Max|Rear-Admiral Wilhelm von Tegetthoff · Capt Maximilian von Sterneck||||||||ferdinand
HAB|0|habsburg|Habsburg|||||||||left
SAL|0|salamander|Salamander|||||||||left
KMX|0|kaisermax|Kaiser Max|||||||||left
JUA|0|juan|Don Juan d’Austria|||||||||right
DRA|0|drache|Drache|Capt Heinrich von Moll||||||||drache
EUG|0|eugen|Prinz Eugen|||||||||right
KAI|0|twodecker|Kaiser|Commodore Anton von Petz|91|24|75|||||kaiser
NOV|0|screwfrigate|Novara|||||||||wooden
SWZ|0|screwfrigate|Schwarzenberg|||||||||wooden
RDK|0|radetzky|Radetzky|||||||||wooden
ADR|0|screwfrigate|Adria|||||||||wooden
DON|0|screwfrigate|Donau|||||||||wooden
FRI|0|screwcorvette|Erzherzog Friedrich|||||||||wooden
HUM|0|cannonboat|Hum|||||||||gunboats
VEL|0|cannonboat|Vellebich~Velebit|||||||||gunboats
DAL|0|cannonboat|Dalmat|||||||||gunboats
SEE|0|cannonboat|Seehund|||||||||gunboats
REK|0|cannonboat|Reka|||||||||gunboats
ELI|0|paddleaviso|Kaiserin Elisabeth|||||||||repeater
GRF|0|paddleaviso|Greif|||||||||repeater
AND|0|paddleaviso|Andreas Hofer|||||||||repeater
CAR|1|carignano|Principe di Carignano|Rear-Admiral Giovanni Vacca||||||||vacca
CAS|1|mariapia|Castelfidardo|||||||||vacca
ANC|1|mariapia|Ancona|||||||||ancona
ITA|1|reditalia|Re d’Italia|Capt Emilio Faà di Bruno||||||||italia
PAL|1|palestro|Palestro|Commander Alfredo Cappellini||||||||palestro
SMA|1|mariapia|San Martino|||||||||martino
AFF|1|affondatore|Affondatore|Admiral Carlo Pellion di Persano|2|||||||affondatore
POR|1|reditalia|Re di Portogallo|Capt Augusto Riboty||||||||portogallo
MPI|1|mariapia|Regina Maria Pia|||||||||riboty
VAR|1|palestro|Varese|||||||||varese
TER|1|terribile|Terribile|||||||||terribile
ADE|1|screwfrigate|Maria Adelaide|Vice-Admiral Giovanni Battista Albini||||||||albini
EMA|1|screwfrigate|Vittorio Emanuele|||||||||albini
UMB|1|screwfrigate|Principe Umberto|||||||||albini
GAE|1|screwfrigate|Gaeta|||||||||albini
GOV|1|paddleaviso|Governolo|||||||||governolo
`
const fates={
  ferdinand:['Leads the wedge through the Italian line and sinks the Re d’Italia with her bow','Führt den Keil durch die italienische Linie und versenkt mit ihrem Bug die Re d’Italia'],
  left:['Left wing of the first wedge. Fights Vacca’s three ships and the Italian centre','Linker Flügel des ersten Keils. Kämpft gegen Vaccas drei Schiffe und die italienische Mitte'],
  right:['Right wing of the first wedge. Closes on the Re d’Italia and the Palestro','Rechter Flügel des ersten Keils. Rückt der Re d’Italia und der Palestro auf den Leib'],
  drache:['Her captain is killed at the start. Her shells set the Palestro on fire','Ihr Kommandant fällt gleich zu Beginn. Ihre Granaten setzen die Palestro in Brand'],
  kaiser:['The last wooden ship of the line in a fleet battle. Rams the Re di Portogallo and loses bowsprit, foremast and funnel. Reaches the harbour of Lissa','Das letzte hölzerne Linienschiff in einer Flottenschlacht. Rammt die Re di Portogallo und verliert Bugspriet, Fockmast und Schornstein. Erreicht den Hafen von Lissa'],
  wooden:['Wooden frigate or corvette behind the Kaiser. Fights Riboty’s ironclads','Hölzerne Fregatte oder Korvette hinter der Kaiser. Kämpft gegen Ribotys Panzerschiffe'],
  gunboats:['Gunboat of the third wedge. Keeps close to the frigates','Kanonenboot des dritten Keils. Hält sich dicht bei den Fregatten'],
  repeater:['Repeats the admiral’s signals for the fleet','Wiederholt die Signale des Admirals für die Flotte'],
  vacca:['Leads round to the west to reach the Austrian wooden ships, and comes too late','Schwenkt nach Westen, um die österreichischen Holzschiffe zu fassen, und kommt zu spät'],
  ancona:['On fire for a short time. Later runs foul of the Varese','Brennt kurze Zeit. Stößt später mit der Varese zusammen'],
  italia:['Persano’s flagship until just before the battle. Loses her rudder, is rammed on the port side and sinks within minutes. 166 men are saved, about 400 die','Bis kurz vor der Schlacht Persanos Flaggschiff. Verliert das Ruder, wird an Backbord gerammt und sinkt in wenigen Minuten. 166 Mann werden gerettet, etwa 400 sterben'],
  palestro:['Burns for hours. The crew stays with Captain Cappellini. Blows up at half past two. 19 of 230 men are saved','Brennt stundenlang. Die Besatzung bleibt bei Kapitän Cappellini. Fliegt um halb drei in die Luft. 19 von 230 Mann werden gerettet'],
  martino:['Fights in the centre and goes back to the west','Kämpft in der Mitte und zieht sich nach Westen zurück'],
  affondatore:['New turret ship with a ram. Persano changes to her at the last moment, and few notice. Turns aside twice before the Kaiser. Sinks in a storm at Ancona in August','Neues Turmschiff mit Rammsporn. Persano steigt im letzten Augenblick auf sie um, was kaum jemand bemerkt. Dreht zweimal vor der Kaiser ab. Sinkt im August bei einem Sturm in Ancona'],
  portogallo:['Rammed by the Kaiser, but hardly damaged. Fires a broadside into her at touching distance','Von der Kaiser gerammt, aber kaum beschädigt. Feuert ihr aus nächster Nähe eine Breitseite in den Rumpf'],
  riboty:['Follows Riboty against the Austrian wooden ships','Folgt Riboty gegen die österreichischen Holzschiffe'],
  varese:['Comes up late and joins Riboty. Runs foul of the Ancona','Stößt spät dazu und schließt sich Riboty an. Kollidiert mit der Ancona'],
  terribile:['Comes from Comisa on the west coast after the decisive fight','Kommt erst nach dem entscheidenden Kampf aus Comisa an der Westküste'],
  albini:['Wooden ship. Albini stays out of the battle in spite of all signals','Holzschiff. Albini bleibt der Schlacht trotz aller Signale fern'],
  governolo:['Paddle steamer. Takes the burning Palestro in tow','Raddampfer. Nimmt die brennende Palestro in Schlepp']
}

export default steamBattle({
  id:'lissa1866',title:['Battle of Lissa 1866','Seeschlacht von Lissa 1866'],colours:['#b8912f','#2f7a52'],commands:['Rear-Admiral von Tegetthoff','Admiral di Persano'],
  plan,chart:{metres:26,height:940,west:15.865,north:43.275,near:60},sail,
  armies:[['Austrians','Österreicher'],['Italians','Italiener']],
  phases:[
    [['20 July 1866 10:08','20. Juli 1866 10:08'],['Out of the squall','Aus der Regenbö'],['Italy fights beside Prussia for Venetia. For two days Persano’s fleet has bombarded the Austrian island of Lissa, today Vis. In rain and rough sea Tegetthoff comes from Pola with seven ironclads and a number of wooden ships. When the sky clears, he steers for the Italians in three wedges, one behind the other.','Italien kämpft an der Seite Preußens um Venetien. Zwei Tage lang hat Persanos Flotte die österreichische Insel Lissa beschossen, das heutige Vis. Bei Regen und grober See kommt Tegetthoff mit sieben Panzerschiffen und einer Reihe hölzerner Schiffe aus Pola. Als der Himmel aufklart, steuert er in drei Keilen hintereinander auf die Italiener zu.']],
    ['10:34',['The admiral changes ship','Der Admiral wechselt das Schiff'],['Persano forms his ironclads in one long line and then has himself rowed from the Re d’Italia to the turret ship Affondatore. The centre stops for him, Vacca’s three ships steam on, and a gap opens. Few captains know where their admiral is. At 10:35 Tegetthoff signals: ironclads to charge the enemy and sink him.','Persano stellt seine Panzerschiffe in einer langen Linie auf und lässt sich dann von der Re d’Italia auf das Turmschiff Affondatore übersetzen. Die Mitte wartet auf ihn, Vaccas drei Schiffe laufen weiter, und eine Lücke öffnet sich. Kaum ein Kommandant weiß, wo sein Admiral ist. Um 10:35 lässt Tegetthoff signalisieren: Panzerschiffe den Feind anrennen und zum Sinken bringen.']],
    ['10:46',['Through the gap','Durch die Lücke'],['The Italians have the better guns and open fire first. The Austrians hold theirs back. Powder smoke lies on the water, and in it the first wedge passes between Ancona and Re d’Italia without touching a ship. Captain von Moll falls on the bridge of the Drache. Then both sides turn round, and the lines dissolve.','Die Italiener haben die besseren Geschütze und eröffnen das Feuer. Die Österreicher warten ab. Pulverrauch liegt auf dem Wasser, und darin stößt der erste Keil zwischen Ancona und Re d’Italia hindurch, ohne ein Schiff zu berühren. Auf der Brücke der Drache fällt Kapitän von Moll. Dann machen beide Seiten kehrt, und die Linien lösen sich auf.']],
    ['11:01',['A wooden ship rams','Ein Holzschiff rammt'],['Commodore Petz turns south with the wooden ships and runs into Riboty’s ironclads. To help the smaller ships he drives the old two-decker Kaiser into the Re di Portogallo at full speed. The Kaiser loses her bowsprit and foremast. The mast falls on the funnel and catches fire.','Kommodore Petz dreht mit den Holzschiffen nach Süden und trifft auf Ribotys Panzerschiffe. Um den kleineren Schiffen zu helfen, setzt er den alten Zweidecker Kaiser mit voller Fahrt auf die Re di Portogallo. Die Kaiser verliert Bugspriet und Fockmast. Der Mast fällt auf den Schornstein und gerät in Brand.']],
    ['11:12',['Re d’Italia','Re d’Italia'],['The Re d’Italia is surrounded, and a hit has carried away her rudder. Tegetthoff suddenly sees a great grey mass before him in the smoke. At eleven and a half knots the Ferdinand Max strikes her on the port side. When the ram comes free, the frigate rolls over to port and is gone within minutes, with about 400 men.','Die Re d’Italia ist umstellt, ein Treffer hat ihr das Ruder genommen. Plötzlich sieht Tegetthoff im Rauch eine große graue Masse vor sich. Mit elfeinhalb Knoten trifft die Ferdinand Max sie an Backbord. Als sich der Sporn löst, legt sich die Fregatte nach Backbord über und ist in wenigen Minuten verschwunden, mit etwa 400 Mann.']],
    ['11:27',['The Kaiser escapes','Die Kaiser entkommt'],['The burning Kaiser makes for Lissa. Out of the smoke comes the Affondatore with her long ram, straight for the helpless ship. The crew throw themselves on the deck. At the last moment Persano orders the helm over, for the second time that morning. Nobody can say for certain why.','Die brennende Kaiser hält auf Lissa zu. Aus dem Rauch kommt die Affondatore mit ihrem langen Rammsporn, geradewegs auf das wehrlose Schiff zu. Die Besatzung wirft sich auf das Deck. Im letzten Augenblick lässt Persano abdrehen, zum zweiten Mal an diesem Vormittag. Warum, weiß niemand sicher.']],
    ['12:05',['The fleets part','Die Flotten trennen sich'],['Tegetthoff gathers his ships between the island and the enemy, the ironclads on the outer side. Persano signals to turn on the enemy’s rear and to give free chase. Hardly a ship follows. Albini’s wooden frigates have not fired a shot at the Austrian fleet. In the west the Palestro is burning.','Tegetthoff sammelt seine Schiffe zwischen der Insel und dem Feind, die Panzerschiffe auf der Außenseite. Persano signalisiert, das Ende des Feindes zu umgehen und frei zu jagen. Kaum ein Schiff folgt. Albinis hölzerne Fregatten haben keinen Schuss auf die österreichische Flotte abgegeben. Im Westen brennt die Palestro.']],
    ['14:20',['Palestro blows up','Die Palestro explodiert'],['For three hours the crew of the Palestro have fought the fire. The magazines are flooded, but ammunition brought up for the battle has been forgotten. Captain Cappellini lets anyone leave who wishes. The crew stay with him. At about half past two the ship blows up. 19 of 230 men are saved.','Drei Stunden lang hat die Besatzung der Palestro gegen das Feuer gekämpft. Die Pulverkammern sind geflutet, doch die für die Schlacht heraufgeschaffte Munition wurde vergessen. Kapitän Cappellini stellt jedem frei zu gehen. Die Besatzung bleibt bei ihm. Gegen halb drei fliegt das Schiff in die Luft. 19 von 230 Mann werden gerettet.']],
    ['14:40',['Lissa is held','Lissa ist gehalten'],['At dusk Persano steers for Ancona. He first reports a victory and is later dismissed. Italy receives Venetia all the same, through Prussia’s victory on land. The first battle between fleets of ironclads makes the ram famous. For thirty years almost every new battleship gets one, though guns soon decide at a distance.','In der Dämmerung läuft Persano nach Ancona ab. Er meldet zuerst einen Sieg und wird später entlassen. Italien erhält Venetien trotzdem, durch Preußens Sieg an Land. Die erste Schlacht zwischen Panzerflotten macht den Rammsporn berühmt. Dreißig Jahre lang bekommt ihn fast jedes neue Linienschiff, obwohl bald die Geschütze auf Entfernung entscheiden.']]
  ],
  ships,fates,types:{Ironclad:'ferdinand habsburg salamander kaisermax juan drache eugen carignano mariapia reditalia palestro affondatore terribile','Two-decker':'twodecker','Frigate or brig':'screwfrigate radetzky screwcorvette','Gunboat or boat':'paddleaviso cannonboat'},
  burning:{KAI:['11:08','12:40'],PAL:['11:05','14:31'],ANC:['11:04','11:12']},
  sinking:{ITA:[4.6,4.97,-105,-4]},
  gone:{ITA:4.97,PAL:7.62},blast:{PAL:7.5},
  fire:[
    ['10:43','10:51','CAR-FMX CAS-FMX ANC-HAB ITA-FMX PAL-JUA SMA-DRA AFF-FMX'],['10:49','10:56','HAB-ANC SAL-ANC KMX-CAS JUA-ITA DRA-ITA EUG-PAL FMX-ITA'],
    ['10:56','11:12','CAR-HUM CAS-NOV ANC-HAB HAB-ANC SAL-ITA KMX-CAS DRA-PAL PAL-DRA JUA-ITA ITA-JUA EUG-SMA SMA-EUG'],['10:58','11:14','POR-KAI KAI-POR MPI-NOV VAR-SWZ NOV-MPI SWZ-VAR FRI-MPI ADR-POR RDK-VAR DON-MPI'],
    ['11:12','11:20','DRA-ITA SAL-ITA JUA-ITA ITA-DRA EUG-SMA SMA-EUG CAR-HAB HAB-CAR'],['11:26','11:42','AFF-KAI KAI-AFF CAR-FMX FMX-CAR'],['12:10','12:24','KMX-AFF AFF-KMX']
  ],
  fights:[
    ['10:43','10:58',[43.17,16.05],['The Austrians break through','Die Österreicher brechen durch'],'FMX HAB SAL KMX JUA DRA EUG CAR CAS ANC ITA PAL SMA AFF'],
    ['10:58','11:26',[43.158,16.043],['Kaiser against Re di Portogallo','Kaiser gegen Re di Portogallo'],'KAI NOV FRI ADR SWZ RDK DON POR MPI VAR'],
    ['10:58','11:26',[43.163,16.06],['Fight around the Re d’Italia','Kampf um die Re d’Italia'],'FMX HAB SAL KMX JUA DRA EUG ITA PAL SMA CAR CAS ANC'],
    ['11:26','11:46',[43.15,16.045],['Retreat of the Kaiser','Rückzug der Kaiser'],'KAI AFF FMX']
  ],
  sea:{
    ensigns:['austria','italy1861'],nations:[1,2],wind:315,swell:315,touch:['KAI-POR','POR-KAI','FMX-ITA','ITA-FMX'],
    sky:[[0,57,115,.75,1.3,.5],[.99,60,122,.6,1.2,.4],[2,62,128,.5,1.1,.35],[4,65,142,.45,1,.35],[6,67,178,.4,.8,.28],[7,52,240,.4,.6,.25],[8,49,246,.4,.55,.25]],
    shots:[[0,'FMX',260,315,10],[.99,'FMX',300,350,11],[1,'ITA',300,330,10],[1.99,'FMX',320,150,10],[2,'FMX',260,320,10],[2.5,'FMX',260,260,11],[2.99,'FMX',300,235,12],[3,'KAI',230,60,9],[3.5,'KAI',190,40,10],[3.99,'KAI',210,10,11],[4,'ITA',250,120,9],[4.5,'ITA',210,60,10],[4.97,'FMX',230,30,11],[5,'KAI',240,95,9],[5.5,'KAI',230,65,10],[5.99,'KAI',260,35,10],
      [6,'FMX',320,300,11],[6.99,'FMX',420,320,12],[7,'PAL',250,60,9],[7.6,'PAL',330,75,10],[7.99,'GOV',330,90,10],[8,'FMX',330,130,10]],
    views:[['FMX'],['HAB'],['DRA'],['KMX'],['KAI'],['NOV'],['ELI'],['HUM'],['ITA'],['AFF'],['POR'],['CAR'],['PAL'],['TER']]
  },
  strengthNote:['Guns on board, where a source names them.','Geschütze an Bord, soweit eine Quelle sie nennt.'],
  totals:[[['Austrians','Österreicher'],['7 ironclads, 1 ship of the line, 6 frigates and corvettes, 10 gunboats and several small steamers','7 Panzerschiffe, 1 Linienschiff, 6 Fregatten und Korvetten, 10 Kanonenboote und mehrere kleine Dampfer'],['38 killed, 138 wounded','38 Tote, 138 Verwundete']],
    [['Italians','Italiener'],['12 ironclads, of which 10 in the battle, and about 20 wooden ships','12 Panzerschiffe, davon 10 in der Schlacht, und rund 20 Holzschiffe'],['About 620 killed, most of them on Re d’Italia and Palestro. 2 ironclads lost','Etwa 620 Tote, die meisten auf Re d’Italia und Palestro. 2 Panzerschiffe verloren']]],
  notes:[
    ['The map shows 38 ships. Known are the order of both fleets, the breakthrough, the rammings and the explosion of the Palestro. The ways of the single ships in the smoke between eleven and half past are reconstructed.','Die Karte zeigt 38 Schiffe. Bekannt sind die Aufstellung beider Flotten, der Durchbruch, die Rammstöße und die Explosion der Palestro. Die Wege der einzelnen Schiffe im Rauch zwischen elf und halb zwölf sind rekonstruiert.'],
    ['Times differ between the sources by up to ten minutes. The order within the second and third wedge is assumed.','Die Zeiten weichen in den Quellen um bis zu zehn Minuten ab. Die Reihenfolge im zweiten und dritten Keil ist angenommen.'],
    ['In the 3D view distances and speeds are true. The Austrian ships were black with funnels in different colours, the Italian ones light grey. Which funnel had which colour is assumed. Models follow published lengths and beams. Similar ships share a model.','In der 3D-Ansicht sind Entfernungen und Geschwindigkeiten echt. Die österreichischen Schiffe waren schwarz mit verschiedenfarbigen Schornsteinen, die italienischen hellgrau. Welcher Schornstein welche Farbe trug, ist angenommen. Die Modelle folgen veröffentlichten Längen und Breiten. Ähnliche Schiffe teilen sich ein Modell.']
  ],
  links:[['H. W. Wilson, Ironclads in Action, vol. 1 (1896)','https://archive.org/details/ironcladsinactio0001wils?q=Persano'],['Warfare History Network: Ironclad clash at Lissa','https://warfarehistorynetwork.com/article/battle-of-lissa-1866-ironclad-clash/']]
})
