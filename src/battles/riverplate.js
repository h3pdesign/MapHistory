import {sailing,steamBattle} from './sailing.js'

// River Plate, 13 to 17 December 1939, ship's time, two hours behind Greenwich. Kilometres count from a point near which the squadron sighted the smoke, 150 miles east of Punta del Este.
const sail=sailing(-34.45,-49.05,'117:10'),{line,form}=sail
line('AJX ACH',.75,'5:20 60 14; 6:17 340L 20; 6:22 65R 26; 6:31 @8.5:-10; 6:41 @3:-18; 6:52 @-6:-28.5; 7:11 @-12.6:-32.5; 7:20 @-16.4:-31.6; 7:25 @-20.6:-34.6; 7:31 @-27.4:-34.4; 7:39.5 100L 27; 7:46 350L 24; 7:54 262L 24; 8:10 @-429:44; 19:15 262 23; 19:19 @-545:92; 24:30 100 12; 36:00 270 12; 48:00 90 12; 60:00 270 12; 72:00 90 12; 84:00 270 12; 96:00 90 12; 108:00 @-625:78',[-21.4,13])
line('EXE',0,'5:20 60 14; 6:17 285L 22; 6:36 335 24; 6:42 55 24; 6:46 @-24:-20; 7:13 @-32:-22; 7:32 135L 14; 7:50 205 18',[-22.8,12.3])
line('SPE',0,'5:20 @-15:-16.5; 6:16 118 22; 6:23 @-2.5:-14.5; 6:36 325L 24; 6:51 @-20:-31; 7:16 215L 24; 7:20 320R 24; 7:29 265 24; 7:45 270 22; 8:10 @-456:52; 19:12 330R 18; 19:18 255 22; 19:40 @-541:84; 21:50 @-655.5:56; 24:50 285 0; 114:15 285 1; 114:18 200 6; 116:10 @-663:59.5; 116:50 270 0',[-24.6,-39.5])
const plan=[
  ['6:05','6:14',.5,3,'EXE','','','','AJX EXE SPE'],
  ['6:18','6:25',.5,3,'EXE','SPE',3000,'','AJX EXE SPE'],
  ['6:32','6:37.5',.5,3,'SPE','AJX',2800,'','AJX EXE SPE'],
  ['6:44','6:51',.5,3,'EXE','SPE',2800,'','AJX EXE SPE'],
  ['7:08','7:25',.5,3,'AJX','SPE',2200,'','AJX ACH EXE SPE'],
  ['7:34','7:41',.5,3,'AJX','SPE',2600,'','AJX ACH EXE SPE'],
  ['19:00','19:16',.5,3,'SPE','AJX',4200,'','AJX SPE'],
  ['114:10','116:53',.5,3,'SPE','','','','SPE AJX'],
  ['116:58','117:02',0,3,'SPE','','','','SPE AJX']
]

// CODE|army|class|Name~German|commander|main guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
AJX|0|ajax|Ajax|Commodore Harwood · Capt C. H. L. Woodhouse|8|7|5|||||ajax
ACH|0|ajax|Achilles|Capt W. E. Parry|8|4|3|||||achilles
EXE|0|exeter|Exeter|Capt F. S. Bell|6|61|23|||||exeter
SPE|1|spee|Admiral Graf Spee|Captain Hans Langsdorff|6|36|60|||||spee
`
const fates={
  ajax:['Harwood’s flagship. A 28 cm shell knocks out both after turrets','Harwoods Flaggschiff. Eine 28-cm-Granate setzt beide achteren Türme außer Gefecht'],
  achilles:['Of the New Zealand Division, with many New Zealanders on board. Splinters hit her gunnery control tower','Von der neuseeländischen Division, mit vielen Neuseeländern an Bord. Splitter treffen ihren Artillerieleitstand'],
  exeter:['Hit by seven heavy shells. With no turret left she steers for the Falkland Islands by a boat’s compass','Von sieben schweren Granaten getroffen. Ohne einen einzigen Turm steuert sie mit einem Bootskompass zu den Falklandinseln'],
  spee:['Has sunk nine merchant ships since September. Hit about twenty times, then blown up by her own crew','Hat seit September neun Handelsschiffe versenkt. Etwa zwanzigmal getroffen, dann von der eigenen Besatzung gesprengt']
}

export default steamBattle({
  id:'riverplate',title:['Battle of the River Plate','Seeschlacht am Río de la Plata'],colours:['#2d5f8f','#4a4f45'],commands:['Commodore Harwood','Captain Langsdorff'],
  plan,chart:{metres:640,height:760,west:-57.05,north:-33.75,near:22},sail,
  armies:[['British and New Zealanders','Briten und Neuseeländer'],['Germans','Deutsche']],
  phases:[
    [['13 December 1939 06:05','13. Dezember 1939 6:05'],['Smoke in the north-west','Rauch im Nordwesten'],['The Admiral Graf Spee has sunk nine merchant ships in the Atlantic and the Indian Ocean. Harwood has guessed that she will come to the busy sea lanes off the River Plate. Just after dawn his three cruisers see smoke. The Exeter turns to look and signals that she thinks it is a pocket battleship.','Die Admiral Graf Spee hat im Atlantik und im Indischen Ozean neun Handelsschiffe versenkt. Harwood hat vermutet, dass sie zu den belebten Seewegen vor dem Río de la Plata kommt. Kurz nach Sonnenaufgang sehen seine drei Kreuzer Rauch. Die Exeter dreht zur Erkundung ab und signalisiert, sie halte es für ein Westentaschenschlachtschiff.']],
    ['6:18',['Attack from two sides','Angriff von zwei Seiten'],['Langsdorff thinks he faces one cruiser and two destroyers and attacks. Harwood splits his force so that the enemy must fire in two directions. At 06:24 a 28 cm shell destroys the Exeter’s second turret. Its splinters kill or wound almost everybody on the bridge. Captain Bell steers his ship from the after position, by shouting orders along a chain of men.','Langsdorff glaubt, einen Kreuzer und zwei Zerstörer vor sich zu haben, und greift an. Harwood teilt seine Schiffe, damit der Gegner nach zwei Seiten schießen muss. Um 6:24 zerstört eine 28-cm-Granate den zweiten Turm der Exeter. Ihre Splitter töten oder verwunden fast alle auf der Brücke. Kapitän Bell führt sein Schiff vom achteren Leitstand aus und lässt die Befehle durch eine Kette von Männern weiterrufen.']],
    ['6:32',['Graf Spee turns away','Die Graf Spee dreht ab'],['The two light cruisers come close and fire fast. At 06:37 the Graf Spee makes smoke and turns away to the north-west. In the blast of her own guns the Ajax launches her Seafox seaplane to spot the fall of shot. Three minutes later splinters sweep the gunnery control tower of the Achilles. Four men die, the others go on working beside them.','Die beiden Leichten Kreuzer kommen nah heran und feuern schnell. Um 6:37 nebelt sich die Graf Spee ein und dreht nach Nordwesten ab. Im Luftdruck der eigenen Geschütze startet die Ajax ihr Wasserflugzeug vom Typ Seafox zur Feuerbeobachtung. Drei Minuten später fegen Splitter durch den Artillerieleitstand der Achilles. Vier Männer sterben, die anderen arbeiten neben ihnen weiter.']],
    ['6:44',['Exeter burns','Die Exeter brennt'],['The Exeter fires torpedoes, but they miss. More heavy shells hit her. Two of three turrets are gone, she is on fire amidships and lies over by seven degrees. With the one turret left, aimed by hand, she keeps on firing.','Die Exeter schießt Torpedos, die ihr Ziel verfehlen. Weitere schwere Granaten treffen. Zwei von drei Türmen sind ausgefallen, mittschiffs brennt es, und sie liegt sieben Grad über. Mit dem letzten Turm, von Hand gerichtet, feuert sie weiter.']],
    ['7:08',['At close range','Auf kurze Entfernung'],['Harwood closes at full speed to draw the fire away from the Exeter. At 07:16 the Graf Spee turns towards the damaged cruiser to finish her, but the shells of Ajax and Achilles force her back. At 07:25 a hit knocks out both after turrets of the Ajax. Torpedoes run on both sides, and none finds a target.','Harwood geht mit voller Kraft heran, um das Feuer von der Exeter abzulenken. Um 7:16 dreht die Graf Spee auf den beschädigten Kreuzer zu, um ihn zu erledigen, doch die Granaten von Ajax und Achilles zwingen sie zurück. Um 7:25 setzt ein Treffer beide achteren Türme der Ajax außer Gefecht. Auf beiden Seiten laufen Torpedos, keiner trifft.']],
    ['7:34',['Harwood breaks off','Harwood bricht ab'],['The range is down to 7 kilometres. The Exeter has fallen silent and leaves to the south-east. Harwood is told that ammunition is running low and turns away under smoke. To his surprise the Graf Spee does not follow. She steers west, for the River Plate, and the two small cruisers go after her.','Die Entfernung ist auf 7 Kilometer gesunken. Die Exeter ist verstummt und läuft nach Südosten ab. Harwood erfährt, dass die Munition knapp wird, und dreht im Nebel ab. Zu seiner Überraschung folgt die Graf Spee nicht. Sie steuert nach Westen, zum Río de la Plata, und die beiden kleinen Kreuzer folgen ihr.']],
    ['19:00',['Chase along the coast','Jagd entlang der Küste'],['All day the cruisers keep just out of range, one on each quarter. Whenever they come too near, the Graf Spee fires a few salvoes. At 19:15 she turns on the Ajax once more. People on the coast of Uruguay watch the flashes. Shortly after midnight she anchors at Montevideo.','Den ganzen Tag halten sich die Kreuzer knapp außer Schussweite, einer auf jeder Seite achteraus. Kommen sie zu nah, feuert die Graf Spee ein paar Salven. Um 19:15 wendet sie sich noch einmal gegen die Ajax. An der Küste Uruguays sehen Menschen das Mündungsfeuer. Kurz nach Mitternacht ankert sie vor Montevideo.']],
    [['17 December 1939 18:10','17. Dezember 1939 18:10'],['The scuttling','Die Selbstversenkung'],['Uruguay grants 72 hours for repairs. British agents spread the word that an aircraft carrier and a battle cruiser are waiting outside, though only the Cumberland has arrived. Langsdorff believes it. In the evening the Graf Spee leaves the harbour with a small crew, watched by a great crowd. At 20:54, at sunset, charges tear her apart in the shallow water.','Uruguay gewährt 72 Stunden für Reparaturen. Britische Agenten verbreiten, draußen warteten ein Flugzeugträger und ein Schlachtkreuzer, dabei ist nur die Cumberland eingetroffen. Langsdorff glaubt es. Am Abend verlässt die Graf Spee mit kleiner Besatzung den Hafen, eine große Menge sieht zu. Um 20:54, bei Sonnenuntergang, reißen Sprengladungen sie im flachen Wasser auseinander.']],
    [['17 December 1939 20:58','17. Dezember 1939 20:58'],['Outcome','Ausgang'],['The wreck burns for days. Langsdorff has saved more than a thousand of his men. Three days later he shoots himself in Buenos Aires. For Britain it is the first success at sea in this war, won by three smaller ships that would not let go.','Das Wrack brennt tagelang. Langsdorff hat mehr als tausend seiner Männer gerettet. Drei Tage später erschießt er sich in Buenos Aires. Für Großbritannien ist es der erste Erfolg auf See in diesem Krieg, errungen von drei kleineren Schiffen, die nicht lockerließen.']]
  ],
  ships,fates,types:{Battleship:'spee'},
  burning:{EXE:['6:26','8:30'],SPE:[7.51,9]},
  sinking:{SPE:[7.52,7.75,0,0,6.2]},
  gone:{EXE:'18:30'},
  fire:[
    ['6:18','6:30','SPE-EXE'],['6:20','6:50','EXE-SPE AJX-SPE ACH-SPE'],['6:30','6:44','SPE-AJX SPE-ACH'],['6:44','7:14','SPE-EXE EXE-SPE'],['7:08','7:41','AJX-SPE ACH-SPE SPE-AJX'],['7:16','7:30','EXE-SPE'],['19:13','19:19','SPE-AJX AJX-SPE']
  ],
  fights:[
    ['6:18','7:42',[-34.24,-49.2],['Three cruisers against the Graf Spee','Drei Kreuzer gegen die Graf Spee'],'AJX ACH EXE SPE'],
    ['19:10','19:24',[-34.95,-53.95],['Salvoes at dusk','Salven am Abend'],'SPE AJX']
  ],
  sea:{
    ensigns:['white','german1938'],nations:[0,3],wind:135,swell:135,touch:[],planes:[[2,3,'seafox','over','SPE','',{at:96,from:60,high:120,speed:46,aside:-260}]],
    sky:[[0,2,117,.18,.7,.18],[1,4,115,.18,.7,.16],[3,9,111,.18,.7,.14],[5,17,105,.2,.7,.12],[6,17,256,.25,.6,.14],[7,3,243,.3,.35,.16],[7.5,-.6,241,.3,.35,.16],[8,-3,240,.3,.35,.18]],
    shots:[[0,'EXE',300,300,8],[.99,'EXE',320,320,9],[1,'EXE',300,330,8],[1.99,'EXE',300,350,8],[2,'SPE',330,130,9],[2.5,'SPE',330,110,9],[2.99,'SPE',340,90,9],[3,'EXE',290,340,8],[3.99,'EXE',280,310,8],[4,'AJX',300,240,8],[4.5,'AJX',290,260,8],[4.99,'ACH',310,280,9],[5,'AJX',300,250,9],[5.99,'AJX',330,280,10],[6,'SPE',330,60,9],[6.99,'SPE',350,90,9],[7,'SPE',330,300,8],[7.45,'SPE',340,260,8],[7.99,'SPE',420,240,9],[8,'SPE',420,235,9]],
    views:[['AJX'],['ACH'],['EXE'],['SPE']]
  },
  strengthNote:['Main guns: 28 cm on the Graf Spee, 20 cm on the Exeter, 15 cm on Ajax and Achilles.','Hauptgeschütze: 28 cm auf der Graf Spee, 20 cm auf der Exeter, 15 cm auf Ajax und Achilles.'],
  totals:[[['British and New Zealanders','Briten und Neuseeländer'],['1 heavy and 2 light cruisers','1 Schwerer und 2 Leichte Kreuzer'],['72 killed, about 30 wounded. Exeter out of action for over a year','72 Tote, etwa 30 Verwundete. Die Exeter fällt für mehr als ein Jahr aus']],
    [['Germans','Deutsche'],['1 pocket battleship','1 Panzerschiff („Westentaschenschlachtschiff“)'],['36 killed, about 60 wounded. Admiral Graf Spee scuttled','36 Tote, etwa 60 Verwundete. Admiral Graf Spee selbst versenkt']]],
  notes:[
    ['Times, turns and ranges follow Harwood’s despatch. The ways between them, those of the Graf Spee above all, and the British patrol of 14 to 17 December are approximate. The Cumberland, which joined on the 14th, is not shown.','Zeiten, Wendungen und Entfernungen folgen Harwoods Bericht. Die Wege dazwischen, vor allem die der Graf Spee, und die britische Wache vom 14. bis 17. Dezember sind ungefähr. Die Cumberland, die am 14. dazustieß, ist nicht dargestellt.'],
    ['In the 3D view each phase is a scene of three minutes at true speed. Ships that fought at 7 to 20 kilometres are brought closer together.','In der 3D-Ansicht ist jede Phase eine Szene von drei Minuten in echter Geschwindigkeit. Schiffe, die auf 7 bis 20 Kilometer kämpften, sind näher zusammengerückt.'],
    ['Models follow published lengths, beams and the layout of guns, funnels and masts. The camouflage of the Graf Spee is left out, and her flag is drawn without its emblem. Sources differ on the wounded.','Die Modelle folgen veröffentlichten Längen, Breiten und der Anordnung von Geschützen, Schornsteinen und Masten. Der Tarnanstrich der Graf Spee fehlt, ihre Flagge ist ohne Hoheitszeichen gezeichnet. Bei den Verwundeten weichen die Quellen voneinander ab.']
  ],
  links:[['Rear-Admiral Harwood’s despatch','https://www.ibiblio.org/hyperwar/UN/UK/LondonGazette/37989.pdf'],['NZHistory: Battle of the River Plate','https://nzhistory.govt.nz/war/battle-of-river-plate/the-battle'],['NavWeaps: Order of battle','https://www.navweaps.com/index_oob/OOB_WWII_Atlantic/OOB_WWII_River-Plate.php']]
})
