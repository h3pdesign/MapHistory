import {clock,sailing,steamBattle} from './sailing.js'

// Hunt for the Bismarck, 24 to 27 May 1941, British double summer time, two hours ahead of Greenwich. The clock runs on past midnight: 80:47 is 08:47 on 27 May.
const sail=sailing(56,-22,'83:20'),{line,form,all,near,ways,place}=sail
/** The point so many kilometres to the east and south of another ship at a time. */
const from=(code,time,east,south)=>{const [x,y]=ways[code](clock(time));return [x+east,y+south]}
// Denmark Strait. Hood and Prince of Wales come in from the south-east, Bismarck lies 15.7 km to the north-west when Hood blows up.
line('HOO',0,'5:20 240 28; 5:37 280 28; 5:49 300 28; 5:54.5 280 28; 5:59.4 258 28; 6:10 258 .05','63.33 -31.83','6:00')
near('POW','HOO',82,.8)
all('POW','5:59.9 285 27; 6:01.4 262 27; 6:03.6 160L 27; 6:20 160 26')
form('POW',0,'6:20 @62.55,-33.1; 9:06 @59.18,-35.53; 18:40 @56.95,-35.6; 25:30 @55.2,-35.93; 31:00 @55.67,-31.83; 44:00 @63.7,-23.8; 76:00 320 .1')
line('BIS',0,'5:20 220 28; 6:03.2 268R 28; 6:06.4 220L 28; 6:20 220 27',from('HOO','6:00',-9,-12.9),'6:00')
line('PEU',0,'5:20 220 27.6; 6:03 270R 28; 6:06.2 220L 28; 6:20 220 27',from('BIS','6:00',-1.4,1.7),'6:00')
form('BIS',0,'6:20 @61.45,-35.4; 12:00 @61,-35.9; 13:20 @59.72,-36.25; 17:34 @57.45,-36.62; 23:50 180 27; 23:58.4 128L 27; 24:01 205R 27; 24:05 175 26; 24:40 @56.5,-36; 27:06 @56.55,-36.55; 28:20 @56.8,-36.1; 29:20 @54.9,-32; 40:00 @49.55,-21.78; 58:30 @49.2,-20.9; 60:15 @48.2,-17.4; 66:00 @47.9,-16.12; 68:40 118 22; 68:54 98L 22; 68:56.6 150R 20; 68:59 70L 15; 69:05 330L 9; 72:00 @47.96,-16.2; 73:12 325 8; 73:30 @48.018,-15.985; 80:40 330 8; 81:15 330 6; 81:40 330 3; 82:20 330 .1')
form('PEU',0,'6:20 @61.4,-35.45; 12:00 @60.95,-35.9; 13:20 @59.45,-36.4; 18:14 @46.1,-35.5; 51:00 180 .1')
// The cruisers that hold contact
line('SUF',0,'4:47 @63.6,-31.55; 6:29 @63.05,-32.62; 8:37 @62.43,-34.38; 10:44 @60.15,-36.08; 16:09 @57.92,-36.45; 22:34 @56.82,-36.13; 26:13 @56.03,-36.02; 28:41 @57.5,-34; 36:00 40 .1','64.17 -30.67')
line('NOR',0,'2:29 @63.65,-31.17; 5:41 @62.93,-32.47; 7:45 @62.27,-33.68; 10:01 @61.68,-34.87; 12:05 @61.2,-35.43; 13:49 @59.93,-35.73; 16:52 @58.75,-36.25; 19:57 @57.88,-36.4; 22:31 @56.4,-36.1; 27:06 @55.33,-35.9; 30:30 @55.83,-31.47; 45:00 @48.9,-15.32; 73:00 @48.63,-15.62; 78:21 @48.25,-15.9; 80:40 220 20; 81:06 165 20; 81:26 345R 16; 81:46 180 14; 82:06 10R 12; 82:30 20 8; 83:10 20 12','64.47 -28.6')
// The Home Fleet
line('KGV',0,'5:20 @60.78,-25.52; 12:00 @60.05,-27.93; 15:00 @58.18,-30.23; 20:00 @54,-35.03; 32:00 @53.52,-36.45; 34:47 @53.92,-35.92; 36:00 @54.83,-33.33; 40:00 @54.57,-30.57; 43:39 @54.12,-29.3; 46:00 @52.18,-22.65; 56:00 @51.3,-20.62; 60:00 @50.3,-18.75; 63:51 @49.62,-16.45; 68:00 @49.17,-15.48; 70:15 @48.77,-15.33; 71:47 @48.22,-16.63; 80:00 115 18','60.93 -19.5')
line('VIC',0,'5:20 @60.78,-25.6; 12:00 @60.05,-28.02; 15:00 @58.97,-33.28; 22:02 325 26; 22:24 @56.3,-36.47; 32:10 @57.7,-35.67; 41:00 @57.45,-30.73; 49:00 @60,-26.53; 69:00 20 .1','60.97 -19.62')
line('ROD',0,'5:20 @55.25,-22.42; 12:00 @52.57,-29.38; 33:00 @50.2,-18.45; 63:51 @49.95,-17.3; 66:06 @49.12,-15.75; 70:15 @48.7,-15.6; 71:47 @48.17,-16.75; 80:00 110 18','55.6 -18.6')
// Force H and Vian’s destroyers
line('ARK',0,'48:00 @48.43,-19.22; 56:35 @49.58,-18.5; 62:50 @48.6,-16.95; 67:03 315 12; 67:24 @48.7,-15.28; 71:45 @47.3,-15.85; 81:26 330 .1','46.1 -18.2')
near('REN','ARK',35,1.5)
line('COS',0,'48:00 @48.72,-17.78; 65:30 @48.05,-16.3; 70:38 110 10; 72:20 @48.1,-16; 72:50 210 20','51.2 -19.5')
near('ZUL','COS',250,1.4);near('MAO','COS',160,1.6);near('SIK','COS',60,1.5)
// The night attacks: each destroyer runs in, turns, fires torpedoes and makes off.
form('MAO',0,'72:50 60 20; 73:18.6 330L 27; 73:22 20 27; 73:28 60 20',14,from('BIS','73:20',-2.2,2.4),'73:20')
form('COS',0,'72:50 215 22; 73:19.6 300R 27; 73:26 340 22',14,from('BIS','73:20',3.1,-1.4),'73:20')
form('ZUL',0,'72:50 95 22; 73:20.6 20L 26; 73:26 340 22',14,from('BIS','73:20',-4,-.8),'73:20')
form('SIK',0,'72:50 330 24; 73:21 270L 25; 73:26 270 22',14,from('BIS','73:20',1.8,5),'73:20')
form('MAO',0,'74:10 @48.1,-16.02; 80:30 80 6')
form('COS',0,'74:10 @48.28,-16.14; 80:30 170 9; 82:30 90 6')
form('ZUL',0,'74:10 @48.3,-16.05; 80:30 170 9; 82:30 90 6')
form('SIK',0,'74:10 @48,-16.2; 80:30 60 6')
line('DOR',0,'74:40 @47.89,-16.22; 80:33 40 9; 81:10 @48.03,-16.14; 82:14 340 6','46.3 -15.98')
// The last battle. King George V and Rodney come in from the west, turn south, then north, and end close to her.
form('KGV',0,'80:20 112 19; 80:58 175R 19; 81:16 350L 19; 81:42 165R 17; 82:02 345R 17; 82:20 20 19; 83:10 30 19',20,from('BIS','80:47',-19.8,-11.3),'80:47')
form('ROD',0,'80:20 112 19; 80:57 178R 19; 81:15 352L 19; 81:38 170R 17; 81:56 350R 15; 82:18 20 19; 83:10 30 19',20,from('BIS','80:47',-19.4,-12.8),'80:47')
form('ROD',0,'81:44 168 17; 81:55 345R 13; 82:16 15 18; 83:10 30 19',9,from('BIS','82:02',-3.4,.6),'82:02')
form('KGV',0,'81:44 168 17; 81:56 345R 14; 82:16 15 18; 83:10 30 19',9,from('BIS','82:02',-6.2,2.2),'82:02')
form('NOR',0,'81:40 160 14; 82:28 335 10; 83:10 20 14',12,from('BIS','82:02',4.4,-1.2),'82:02')
form('DOR',0,'82:12 325 8; 82:44 322 2; 82:56 300 1; 83:10 30 16',12,from('BIS','82:36',-1.9,1.1),'82:36')
form('MAO',0,'82:40 300 12; 82:55 330 2; 83:10 40 16',14,from('BIS','83:00',1.1,1.2),'83:00')
const plan=[
  ['5:35','5:38',.5,3,'HOO','','','','HOO POW BIS PEU'],
  ['5:51','5:53.5',.5,3,'HOO','PEU',4200,'','HOO POW BIS PEU'],
  ['5:55','5:57',.5,3,'BIS','HOO',3900,'','HOO POW BIS PEU'],
  ['5:58.6','6:00.4',.5,3,'HOO','BIS',3700,'','HOO POW BIS PEU'],
  ['6:02','6:04',.5,3,'POW','BIS',3600,'','POW BIS PEU'],
  ['22:06','22:11',.5,3,'VIC','','','','VIC BIS SUF'],
  ['23:56','24:00',.5,3,'BIS','','','','BIS VIC'],
  ['67:06','67:12',.5,3,'ARK','','','','ARK REN BIS'],
  ['68:52','68:56',.5,3,'BIS','','','','BIS ARK'],
  ['73:15','73:20',.5,3,'BIS','MAO',1900,'','BIS COS MAO ZUL SIK'],
  ['80:44','80:48.5',.5,3,'ROD','BIS',5200,'','BIS ROD KGV NOR'],
  ['81:00','81:04',.5,3,'BIS','ROD',3400,'','BIS ROD KGV NOR DOR'],
  ['81:58','82:02',.5,3,'BIS','ROD',2300,'','BIS ROD KGV NOR DOR'],
  ['82:33','82:37',.5,3,'BIS','DOR',1300,'','BIS DOR MAO'],
  ['82:56','83:00',0,3,'DOR','','','','DOR MAO']
]

// CODE|army|class|Name~German|commander|main guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
HOO|0|hood41|Hood|Vice-Admiral Holland · Capt R. Kerr|8|1415|0|||||hood
POW|0|kgv41|Prince of Wales|Capt J. C. Leach|10|13|9|||||wales
NOR|0|norfolk41|Norfolk|Rear-Admiral Wake-Walker · Capt A. J. L. Phillips|8|||||||norfolk
SUF|0|suffolk41|Suffolk|Capt R. M. Ellis|8|||||||suffolk
VIC|0|victorious41|Victorious|Capt H. C. Bovell||||||||victorious
KGV|0|kgv41|King George V|Admiral Tovey · Capt W. R. Patterson|10|||||||kgv
ROD|0|rodney41|Rodney|Capt F. H. G. Dalrymple-Hamilton|9|||||||rodney
ARK|0|ark41|Ark Royal|Capt L. E. H. Maund||||||||ark
REN|0|renown41|Renown|Vice-Admiral Somerville · Capt R. R. McGrigor|6|||||||renown
DOR|0|dorsetshire41|Dorsetshire|Capt B. C. S. Martin|8|||||||dorsetshire
COS|0|cossack41|Cossack|Capt P. L. Vian|8|||||||cossack
MAO|0|cossack41|Maori|Commander H. T. Armstrong|8|||||||maori
ZUL|0|cossack41|Zulu|Commander H. R. Graham|8|||||||
SIK|0|cossack41|Sikh|Commander G. H. Stokes|8|||||||
BIS|1|bismarck41|Bismarck|Admiral Lütjens · Capt Ernst Lindemann|8|||more than 2,100~mehr als 2.100||||bismarck
PEU|1|eugen41|Prinz Eugen|Capt Helmuth Brinkmann|8|0|0|||||eugen
`
const fates={
  hood:['Holland’s flagship, for twenty years the largest warship in the world. A shell sets off her after magazines. Only three of 1,418 men live','Hollands Flaggschiff, zwanzig Jahre lang das größte Kriegsschiff der Welt. Eine Granate bringt die achteren Munitionskammern zur Explosion. Nur drei von 1418 Mann überleben'],
  wales:['So new that workmen are still on board and her turrets keep jamming. She hits the Bismarck three times. One of the hits costs the Germans the oil they need','So neu, dass noch Werftarbeiter an Bord sind und ihre Türme immer wieder ausfallen. Sie trifft die Bismarck dreimal. Einer der Treffer kostet die Deutschen das Öl, das sie brauchen'],
  norfolk:['Follows the Germans from the Denmark Strait and is there again at the end','Folgt den Deutschen seit der Dänemarkstraße und ist auch am Ende wieder dabei'],
  suffolk:['Her new radar holds the contact for a day and a half, until 03:06 on 25 May','Ihr neues Radar hält den Kontakt anderthalb Tage lang, bis zum 25. Mai um 3:06'],
  victorious:['In service for only a few weeks. Her nine Swordfish find their way to the target and back to the deck in the dark','Erst seit wenigen Wochen im Dienst. Ihre neun Swordfish finden das Ziel und im Dunkeln zurück zum Deck'],
  kgv:['Tovey’s flagship. She has fuel left only for the way home when the battle ends','Toveys Flaggschiff. Als die Schlacht endet, reicht ihr Öl nur noch für den Heimweg'],
  rodney:['On her way to a refit in America, with 500 passengers on board. Her nine guns of 40.6 cm hit first','War auf dem Weg zur Überholung nach Amerika, mit 500 Passagieren an Bord. Ihre neun Geschütze von 40,6 cm treffen zuerst'],
  ark:['Her Swordfish take off from a deck that rises and falls by 17 metres. One torpedo decides the hunt','Ihre Swordfish starten von einem Deck, das sich um 17 Meter hebt und senkt. Ein Torpedo entscheidet die Jagd'],
  renown:['Leads Force H from Gibraltar. Tovey forbids her to fight the Bismarck alone','Führt die Force H aus Gibraltar. Tovey verbietet ihr, die Bismarck allein anzugreifen'],
  dorsetshire:['Leaves her convoy and steams 600 miles to be there. Fires the last torpedoes and takes 86 men on board, one of whom dies','Verlässt ihren Geleitzug und läuft 600 Seemeilen, um dabei zu sein. Schießt die letzten Torpedos und nimmt 86 Männer an Bord, von denen einer stirbt'],
  cossack:['Leads the five destroyers that keep the Bismarck awake all night','Führt die fünf Zerstörer, die die Bismarck die ganze Nacht nicht zur Ruhe kommen lassen'],
  maori:['Pulls 25 men out of the water','Zieht 25 Männer aus dem Wasser'],
  bismarck:['On her first voyage. Of more than 2,200 men 115 are saved. James Cameron’s and other dives found her hull almost whole','Auf ihrer ersten Fahrt. Von mehr als 2200 Mann werden 115 gerettet. Tauchfahrten, darunter die von James Cameron, fanden den Rumpf fast unversehrt'],
  eugen:['Parts from the Bismarck on the evening of 24 May and reaches Brest on 1 June','Trennt sich am Abend des 24. Mai von der Bismarck und erreicht am 1. Juni Brest']
}

export default steamBattle({
  id:'bismarck',title:['Hunt for the Bismarck','Jagd auf die Bismarck'],colours:['#2d5f8f','#4a4f45'],commands:['Admiral Tovey','Admiral Lütjens'],
  plan,chart:{metres:1800,height:1240,west:-40,north:66,near:26},sail,
  armies:[['British','Briten'],['Germans','Deutsche']],
  phases:[
    [['24 May 1941 05:35','24. Mai 1941 5:35'],['Smoke in the north-west','Rauch im Nordwesten'],['The Bismarck and the Prinz Eugen have slipped through the Denmark Strait to attack the convoys in the Atlantic. Two cruisers have followed them by radar all night. South-west of Iceland Vice-Admiral Holland waits with the Hood and the new Prince of Wales. Before sunrise both sides sight each other at 30 kilometres.','Die Bismarck und die Prinz Eugen sind durch die Dänemarkstraße gelaufen, um die Geleitzüge im Atlantik anzugreifen. Zwei Kreuzer sind ihnen die ganze Nacht mit Radar gefolgt. Südwestlich von Island wartet Vizeadmiral Holland mit der Hood und der neuen Prince of Wales. Vor Sonnenaufgang sichten sich beide Seiten auf 30 Kilometer.']],
    ['5:52',['Hood opens fire','Die Hood eröffnet das Feuer'],['Holland wants to come close quickly, because the thin deck of the Hood cannot stand shells that fall from a great height. So only his forward turrets can fire. At 05:52 the Hood begins, but at the wrong ship: the Prinz Eugen leads and looks like the Bismarck from afar.','Holland will schnell nah heran, denn das dünne Deck der Hood hält Granaten nicht stand, die steil von oben fallen. Deshalb können nur seine vorderen Türme feuern. Um 5:52 beginnt die Hood, aber auf das falsche Schiff: Vorn fährt die Prinz Eugen, die der Bismarck von Weitem gleicht.']],
    ['5:55',['The Bismarck replies','Die Bismarck antwortet'],['Lütjens hesitates, then Captain Lindemann gets leave to fire. Both German ships aim at the Hood. A hit sets ammunition on her boat deck on fire. The Prince of Wales hits the Bismarck three times. One shell goes through the bow, sea water runs into the oil, and a thousand tons of it cannot be used any more.','Lütjens zögert, dann erhält Kapitän Lindemann die Feuererlaubnis. Beide deutschen Schiffe zielen auf die Hood. Ein Treffer setzt Munition auf ihrem Bootsdeck in Brand. Die Prince of Wales trifft die Bismarck dreimal. Eine Granate durchschlägt den Bug, Seewasser dringt in das Öl, und tausend Tonnen davon sind nicht mehr zu brauchen.']],
    ['5:59',['The Hood blows up','Die Hood explodiert'],['Holland turns to bring his after turrets to bear. In the turn the fifth salvo of the Bismarck strikes. A column of flame shoots up behind the mainmast, then the ship breaks in two. In three minutes the pride of the Royal Navy is gone. Three men of 1,418 are found alive.','Holland dreht, damit auch die achteren Türme feuern können. In der Drehung schlägt die fünfte Salve der Bismarck ein. Hinter dem Großmast schießt eine Feuersäule hoch, dann bricht das Schiff entzwei. In drei Minuten ist der Stolz der Royal Navy verschwunden. Drei von 1418 Mann werden lebend gefunden.']],
    ['6:02',['The Prince of Wales turns away','Die Prince of Wales dreht ab'],['The Prince of Wales has to steer round the wreck. A shell goes through her bridge and kills almost everybody around Captain Leach. Seven hits and jammed turrets force her to turn away behind smoke. Lindemann wants to go after her. Lütjens orders him on to the south-west.','Die Prince of Wales muss dem Wrack ausweichen. Eine Granate durchschlägt ihre Brücke und tötet fast alle um Kapitän Leach. Nach sieben Treffern und mit klemmenden Türmen dreht sie im Rauch ab. Lindemann will ihr nachsetzen. Lütjens befiehlt den Weitermarsch nach Südwesten.']],
    ['22:08',['Victorious launches her biplanes','Die Victorious startet ihre Doppeldecker'],['Tovey must slow the Bismarck down. He sends the Victorious ahead, a carrier with crews who have hardly practised. In the late evening light nine Swordfish take off. The biplanes of fabric and steel tubes fly at 160 kilometres an hour, through rain clouds, for 190 kilometres.','Tovey muss die Bismarck bremsen. Er schickt die Victorious voraus, einen Träger mit kaum geübten Besatzungen. Im späten Abendlicht starten neun Swordfish. Die Doppeldecker aus Stoff und Stahlrohr fliegen mit 160 Stundenkilometern 190 Kilometer weit durch Regenwolken.']],
    [['25 May 1941 00:00','25. Mai 1941 0:00'],['One torpedo hits','Ein Torpedo trifft'],['In the far north it is still light at midnight. Eight planes attack low over the waves from several sides. The Bismarck fires every gun, even the heavy ones, and twists between the torpedoes. One hits her thickest armour and kills one man. All nine planes find their carrier again in the dark. Three hours later the cruisers lose the contact.','Im hohen Norden ist es um Mitternacht noch hell. Acht Flugzeuge greifen dicht über den Wellen von mehreren Seiten an. Die Bismarck feuert mit allen Geschützen, sogar den schweren, und windet sich zwischen den Torpedos hindurch. Einer trifft den dicksten Panzer und tötet einen Mann. Alle neun Flugzeuge finden im Dunkeln ihren Träger wieder. Drei Stunden später verlieren die Kreuzer den Kontakt.']],
    [['26 May 1941 19:10','26. Mai 1941 19:10'],['Take-off in the gale','Start im Sturm'],['For 31 hours nobody knows where the Bismarck is. Then a Catalina flying boat finds her, less than a day from the French coast. Only the Ark Royal from Gibraltar can still stop her. Her first strike attacks the British cruiser Sheffield by mistake. In the evening 15 Swordfish start again from the heaving deck.','31 Stunden lang weiß niemand, wo die Bismarck ist. Dann findet sie ein Flugboot vom Typ Catalina, weniger als einen Tag vor der französischen Küste. Nur die Ark Royal aus Gibraltar kann sie noch aufhalten. Ihr erster Angriff gilt aus Versehen dem britischen Kreuzer Sheffield. Am Abend starten vom schwankenden Deck noch einmal 15 Swordfish.']],
    ['20:55',['The torpedo at the rudders','Der Torpedo an den Rudern'],['The planes come out of low clouds one after another and from all sides. The guns of the Bismarck tear 175 holes in one of them, but none is shot down. One torpedo hits amidships. Another strikes the stern while the ship is turning. Both rudders jam. The Bismarck can only steer against the wind, towards her enemies.','Die Flugzeuge stoßen nacheinander und von allen Seiten aus tiefen Wolken. Die Geschütze der Bismarck reißen 175 Löcher in eines von ihnen, doch keines wird abgeschossen. Ein Torpedo trifft mittschiffs. Ein anderer trifft das Heck, während das Schiff dreht. Beide Ruder klemmen. Die Bismarck kann nur noch gegen den Wind laufen, ihren Gegnern entgegen.']],
    [['27 May 1941 01:20','27. Mai 1941 1:20'],['Destroyers in the night','Zerstörer in der Nacht'],['Captain Vian surrounds the Bismarck with five destroyers. In heavy sea and rain they run in one by one, light her up with star shells and fire sixteen torpedoes. Probably none hits. The Bismarck answers with salvoes aimed by radar. Her crew has had no sleep for days. Lütjens signals: “Ship unmanoeuvrable. We fight to the last shell.”','Kapitän Vian umstellt die Bismarck mit fünf Zerstörern. In schwerer See und Regen laufen sie einzeln an, beleuchten sie mit Leuchtgranaten und schießen sechzehn Torpedos. Wahrscheinlich trifft keiner. Die Bismarck antwortet mit Salven nach Radar. Ihre Besatzung hat seit Tagen nicht geschlafen. Lütjens funkt: „Schiff manövrierunfähig. Wir kämpfen bis zur letzten Granate.“']],
    ['8:47',['Rodney opens fire','Die Rodney eröffnet das Feuer'],['A grey morning with a gale from the north-west. Rodney and King George V come in from the west, straight at the Bismarck. At 08:47 the Rodney fires at 23 kilometres, a minute later the flagship. The Bismarck answers and almost hits the Rodney with her third salvo.','Ein grauer Morgen mit Sturm aus Nordwest. Rodney und King George V laufen von Westen direkt auf die Bismarck zu. Um 8:47 feuert die Rodney auf 23 Kilometer, eine Minute später das Flaggschiff. Die Bismarck antwortet, und schon ihre dritte Salve trifft die Rodney beinahe.']],
    ['9:02',['The guns fall silent','Die Geschütze verstummen'],['A shell destroys the fire control in the foretop. Then both forward turrets fail. The Norfolk and the Dorsetshire join in, so that shells come from three sides. The after turrets fire on alone until 09:31. Now the Bismarck cannot answer any more. Below deck the order is given to sink the ship.','Eine Granate zerstört den Leitstand im Vormars. Dann fallen beide vorderen Türme aus. Norfolk und Dorsetshire greifen ein, und die Granaten kommen nun von drei Seiten. Die achteren Türme feuern bis 9:31 allein weiter. Danach kann die Bismarck nicht mehr antworten. Unter Deck ergeht der Befehl, das Schiff zu versenken.']],
    ['10:00',['At close range','Aus nächster Nähe'],['The Rodney passes up and down at less than 4 kilometres and fires full salvoes into the burning ship. The British fire 2,876 shells in all. The Bismarck burns from end to end, but she does not sink, and her flag still flies. At 10:21 Tovey stops firing. His battleships must leave, or their oil will not last.','Die Rodney fährt in weniger als 4 Kilometern Abstand auf und ab und feuert volle Salven in das brennende Schiff. Insgesamt verschießen die Briten 2876 Granaten. Die Bismarck brennt vom Bug bis zum Heck, doch sie sinkt nicht, und ihre Flagge weht noch. Um 10:21 lässt Tovey das Feuer einstellen. Seine Schlachtschiffe müssen heim, sonst reicht das Öl nicht.']],
    ['10:36',['The Bismarck goes down','Die Bismarck geht unter'],['The Dorsetshire has fired two torpedoes into the starboard side. Now she sends a third into the port side. The Bismarck rolls over to port and sinks by the stern at 10:39. Whether the torpedoes sank her or her own crew’s charges is still disputed. Hundreds of men swim in the cold, oily water.','Die Dorsetshire hat zwei Torpedos in die Steuerbordseite geschossen. Nun folgt ein dritter in die Backbordseite. Die Bismarck kentert nach Backbord und sinkt um 10:39 über das Heck. Ob die Torpedos oder die Sprengladungen der eigenen Besatzung sie versenkten, ist bis heute umstritten. Hunderte Männer schwimmen im kalten, öligen Wasser.']],
    [['27 May 1941 11:00','27. Mai 1941 11:00'],['Outcome','Ausgang'],['The Dorsetshire and the Maori throw ropes to the swimmers. After 111 men a lookout reports a submarine, and both ships leave the others behind. A German submarine and a weather ship find five more. 115 of more than 2,200 are saved. No German battleship ever goes out into the Atlantic again.','Dorsetshire und Maori werfen den Schwimmenden Leinen zu. Nach 111 Mann meldet ein Ausguck ein U-Boot, und beide Schiffe lassen die übrigen zurück. Ein deutsches U-Boot und ein Wetterschiff finden fünf weitere. 115 von mehr als 2200 werden gerettet. Nie wieder läuft ein deutsches Schlachtschiff in den Atlantik aus.']]
  ],
  ships,fates,types:{'Aircraft carrier':'victorious41 ark41',Battleship:'bismarck41 kgv41 rodney41',Battlecruiser:'hood41 renown41','Destroyer or torpedo boat':'cossack41'},
  since:{ARK:'48:00',REN:'48:00',COS:'48:00',MAO:'48:00',ZUL:'48:00',SIK:'48:00',DOR:'74:50'},
  burning:{HOO:[2.6,3.5],BIS:['81:03','83:10']},
  blast:{HOO:3.5},
  sinking:{BIS:[13.24,13.97,-150,-11]},
  gone:{BIS:13.995,PEU:'51:00',SUF:'36:00',POW:'76:00',VIC:'69:00',KGV:13.98,ROD:13.98,NOR:13.98},
  fire:[
    ['5:52.6','6:00.3','HOO-PEU'],['5:53','6:03.4','POW-BIS'],['5:55.4','6:00.3','BIS-HOO PEU-HOO'],['6:00.9','6:08','BIS-POW PEU-POW'],
    ['73:18','73:23','BIS-MAO BIS-COS MAO-BIS'],
    ['80:47.3','81:15','ROD-BIS'],['80:48','81:15','KGV-BIS'],['80:49.3','81:03.5','BIS-ROD'],['80:54','82:10','NOR-BIS'],['81:02.6','82:14','DOR-BIS'],['81:15','82:16','ROD-BIS'],['81:15','82:16','KGV-BIS'],['81:03.5','81:31','BIS-KGV']
  ],
  fights:[
    ['5:52','6:09',[63.75,-31.9],['Battle of the Denmark Strait','Schlacht in der Dänemarkstraße'],'HOO POW BIS PEU'],
    ['23:56','24:20',[57.6,-36.6],['Swordfish of the Victorious','Swordfish der Victorious'],'BIS'],
    ['68:47','69:25',[48.2,-16.1],['Swordfish of the Ark Royal','Swordfish der Ark Royal'],'BIS'],
    ['71:00','77:00',[48.3,-16.2],['Attacks of the destroyers','Angriffe der Zerstörer'],'BIS COS MAO ZUL SIK'],
    ['80:47','82:39',[48.45,-16.1],['The last battle','Das letzte Gefecht'],'BIS ROD KGV NOR DOR']
  ],
  sea:{
    ensigns:['white','german1938'],nations:[0,3],wind:315,swell:315,oil:true,gale:6.9,founder:.48,
    stars:[[9,10,'BIS']],
    planes:[
      [5,6,'swordfish*9','launch','VIC','',{at:14,every:15,deck:-6}],
      [6,7,'swordfish*3','torpedo','','BIS',{at:42,from:75,apart:110,speed:46}],[6,7,'swordfish*3','torpedo','','BIS',{at:64,from:150,apart:110,speed:46}],[6,7,'swordfish*2','torpedo','','BIS',{at:88,from:285,apart:120,speed:46,hits:[0]}],
      [7,8,'swordfish*15','launch','ARK','',{at:12,every:10.5,deck:0}],
      [8,9,'swordfish*3','torpedo','','BIS',{at:30,from:20,apart:110,speed:46,hits:[1]}],[8,9,'swordfish*2','torpedo','','BIS',{at:52,from:200,apart:120,speed:46}],[8,9,'swordfish*2','torpedo','','BIS',{at:74,from:225,apart:120,speed:46,hits:[0],along:-.45}],[8,9,'swordfish*2','torpedo','','BIS',{at:100,from:330,apart:120,speed:46}]
    ],
    sky:[[0,-3.8,22,.5,1.1,.24],[1,-3.2,26,.5,1.1,.22],[4,-2.6,28,.5,1.1,.24],[4.985,-2.4,28,.5,1.1,.24],[5,17,282,.55,1.2,.2],[5.985,17,282,.55,1.2,.2],[6,4.6,302,.55,1.2,.26],[6.985,4.4,302,.55,1.2,.26],[7,34,264,.88,3.2,.5],[7.985,34,264,.88,3.2,.5],[8,15,285,.85,2.4,.5],[8.985,15,285,.85,2.4,.5],[9,-13,335,.9,2.4,.5],[9.985,-13,335,.9,2.4,.5],[10,14,73,.82,2.4,.32],[11,17,76,.82,2.4,.34],[12,26,86,.8,2.3,.36],[13,31,93,.8,2.2,.36],[14,35,97,.78,2.1,.36]],
    shots:[[0,'HOO',420,250,7],[.99,'HOO',400,215,8],[1,'HOO',430,345,7],[1.99,'HOO',410,322,7],[2,'BIS',420,165,7],[2.99,'BIS',400,128,8],[3,'HOO',470,345,7],[3.5,'HOO',560,325,7],[3.75,'HOO',520,315,8],[3.99,'HOO',760,322,9],[4,'POW',430,300,7],[4.99,'POW',430,318,8],[5,'VIC',380,205,9],[5.5,'VIC',360,150,9],[5.99,'VIC',400,110,8],[6,'BIS',600,72,7],[6.5,'BIS',480,100,8],[6.7,'BIS',420,75,8],[6.99,'BIS',470,45,8],[7,'ARK',430,215,8],[7.5,'ARK',380,165,9],[7.99,'ARK',430,105,8],
      [8,'BIS',560,25,7],[8.4,'BIS',470,35,7],[8.62,'BIS',370,20,8],[8.99,'BIS',430,335,8],[9,'BIS',470,215,8],[9.99,'BIS',430,248,8],[10,'ROD',430,168,8],[10.99,'ROD',400,128,8],[11,'BIS',440,300,7],[11.99,'BIS',420,258,8],[12,'BIS',430,240,8],[12.99,'BIS',410,272,9],[13,'BIS',420,228,9],[13.5,'BIS',400,250,10],[13.99,'BIS',430,275,11],[14,'DOR',330,20,9]],
    views:[['BIS'],['HOO'],['POW'],['PEU'],['VIC'],['ARK'],['ROD'],['KGV'],['DOR']]
  },
  strengthNote:['Main guns: 38 cm on Bismarck, Hood and Renown, 40.6 cm on Rodney, 35.6 cm on King George V and Prince of Wales, 20 cm on the heavy cruisers, 12 cm on the destroyers.','Hauptgeschütze: 38 cm auf Bismarck, Hood und Renown, 40,6 cm auf Rodney, 35,6 cm auf King George V und Prince of Wales, 20 cm auf den Schweren Kreuzern, 12 cm auf den Zerstörern.'],
  totals:[[['British','Briten'],['3 battleships, 2 battlecruisers, 2 aircraft carriers, 3 heavy cruisers and 4 destroyers on this map, many more in the hunt','3 Schlachtschiffe, 2 Schlachtkreuzer, 2 Flugzeugträger, 3 Schwere Kreuzer und 4 Zerstörer auf dieser Karte, viele weitere an der Jagd beteiligt'],['Hood sunk, Prince of Wales damaged. More than 1,400 killed','Hood gesunken, Prince of Wales beschädigt. Mehr als 1400 Tote']],
    [['Germans','Deutsche'],['1 battleship and 1 heavy cruiser','1 Schlachtschiff und 1 Schwerer Kreuzer'],['Bismarck sunk with more than 2,100 men','Bismarck mit mehr als 2100 Mann gesunken']]],
  notes:[
    ['Times, courses and ranges follow the despatches of Tovey and Somerville and the reconstructions of kbismarck.com and the H.M.S. Hood Association. Reports differ by a few minutes and up to 30 kilometres. The ways between known positions, the turns of the Bismarck under attack and the ways of the destroyers and planes are reconstructed.','Zeiten, Kurse und Entfernungen folgen den Berichten von Tovey und Somerville und den Rekonstruktionen von kbismarck.com und der H.M.S. Hood Association. Die Berichte weichen um einige Minuten und bis zu 30 Kilometer voneinander ab. Die Wege zwischen bekannten Positionen, die Wendungen der Bismarck unter Angriff und die Wege von Zerstörern und Flugzeugen sind rekonstruiert.'],
    ['In the 3D view each phase is a scene of three minutes at true speed. Ships that fought at 4 to 25 kilometres are brought closer together. The Swordfish attack of 26 May lasted half an hour and is shortened. Planes are drawn 1.4 times their size so that they can be seen. The Hood sinks in half the time it took.','In der 3D-Ansicht ist jede Phase eine Szene von drei Minuten in echter Geschwindigkeit. Schiffe, die auf 4 bis 25 Kilometer kämpften, sind näher zusammengerückt. Der Angriff der Swordfish am 26. Mai dauerte eine halbe Stunde und ist verkürzt. Flugzeuge sind 1,4-mal so groß gezeichnet, damit man sie sieht. Die Hood sinkt in der Hälfte der Zeit, die es dauerte.'],
    ['Not shown are the cruisers Sheffield, Galatea, Aurora, Kenya, Hermione and Edinburgh, the Polish destroyer Piorun, which sighted the Bismarck first that night, the other destroyers and the submarines. The Bismarck and the Prinz Eugen follow plans of their yards, the British models published measures. The striped camouflage of the German ships is left out.','Nicht dargestellt sind die Kreuzer Sheffield, Galatea, Aurora, Kenya, Hermione und Edinburgh, der polnische Zerstörer Piorun, der die Bismarck in jener Nacht zuerst sichtete, die übrigen Zerstörer und die U-Boote. Bismarck und Prinz Eugen folgen Werftplänen, die britischen Modelle veröffentlichten Maßen. Der gestreifte Tarnanstrich der deutschen Schiffe fehlt.']
  ],
  links:[['Admiral Tovey’s despatch','https://www.hmshood.org.uk/reference/official/adm234/adm234-509tovey.htm'],['Vice-Admiral Somerville’s despatch','https://www.kbismarck.com/somerville-dispatch.html'],['KBismarck.com: The last battle','https://www.kbismarck.com/bismarck-last-battle.html'],['H.M.S. Hood Association: Battle of the Denmark Strait','https://www.hmshood.org.uk/history/denmarkstrait/ranges.htm'],['NavWeaps: Analysis of the loss of the Bismarck','https://www.navweaps.com/index_inro/INRO_Bismarck.php']]
})
