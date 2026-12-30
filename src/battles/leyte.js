import {sailing,steamBattle} from './sailing.js'

// Leyte Gulf, 24 and 25 October 1944, local time, nine hours ahead of Greenwich. The clock runs on past midnight: 31:25 is 07:25 on the 25th.
const sail=sailing(14.6,123.9,'39:27'),{line,form,all,beside,near,ways,place}=sail
/** Ships that keep their bearing and kilometres from another one: code, degrees, kilometres. */
const round=(lead,list,from,mix)=>{for(const item of list.split(', ')){const [code,deg,far]=item.split(' ');near(code,lead,+deg,+far,from,mix)}}

// Kurita in the Sibuyan Sea, then through the San Bernardino Strait
line('KUR',0,'8:30 @12.45,121.62; 10:20 @12.9,121.9; 12:30 @13.08,122.25; 14:00 @13.12,122.68; 15:40 290 18; 17:14 110 18; 20:00 @12.844,122.919; 21:10 @12.632,123.294; 22:00 @12.663,123.5; 22:35 @12.79,123.66; 23:50 @12.475,123.963; 24:35 @12.548,124.2; 25:20 @12.693,124.438; 27:00 @12.741,125.013; 28:30 @12.42,125.55; 30:20 @11.95,125.9; 30:49 110 24; 40:00 110 24',place(12.25,121.5))
line('MUS',0,'8:30 @12.45,121.62; 10:20 @12.9,121.9; 12:30 @13.08,122.25; 14:20 @13.1,122.5; 15:15 85 13; 15:36 70 6; 16:30 300 4; 18:00 250 1.5; 19:20 250 .3; 40:00 250 .05',place(12.23,121.5))
round('KUR','YAM 0 0, NAG 200 1.9, NOS 60 6, HAG 20 3.6, MYO 100 3.6, CHO 330 3.8, SHZ 85 6.6, FJN 130 5.4, KON 260 12.5, HAR 252 13.6, KUM 282 11.2, SUZ 238 11.6, CHI 292 14, YAH 270 9, ISK 300 10.6, URA 225 14.8, YUK 210 11.2')
round('MUS','TON 330 2.2, KIY 60 1.5, HMK 200 1.6')
// Close together through the narrow passages at night
round('KUR','NAG 200 1, NOS 60 2, HAG 20 2, CHO 330 2, SHZ 85 3, FJN 130 2, KON 260 4, HAR 252 5, KUM 282 3, SUZ 238 3, CHI 292 4.4, YAH 270 2.4, ISK 300 2.4, URA 225 4.4, YUK 210 3','19:50',60)
round('KUR','NAG 200 1.9, NOS 60 6, HAG 20 3.6, CHO 330 3.8, SHZ 85 6.6, FJN 130 5.4, KON 260 12.5, HAR 252 13.6, KUM 282 11.2, SUZ 238 11.6, CHI 292 14, YAH 270 9, ISK 300 10.6, URA 225 14.8, YUK 210 11.2','29:00',70)
all('MYO','11:20 230 15; 16:00 @-120:150; 24:00 230 .1',30)
all('KIY','19:50 280 14; 24:00 280 .1',20)
all('HMK','19:50 275 14; 24:00 275 .1',20)
near('TON','KUR',310,15.5,'16:40',150)
// Off Samar the ships chase as fast as each of them can
all('YAM','30:49 110 24; 31:20 105 25; 31:54 5L 26; 32:04 100R 26; 32:12 170R 25; 32:36 205 25; 33:14 0 20; 34:40 60 18; 35:30 225 20; 36:36 0 22; 40:00 0 22',2)
near('NAG','YAM',210,1.8,'30:20',25)
all('KON','30:49 100 27; 31:22 80 27; 31:46 150 27; 32:20 185 27; 33:15 350 22; 34:40 60 18; 35:30 225 20; 36:36 0 22',2)
all('HAR','30:49 112 26; 31:24 110 20; 31:50 120 17; 32:30 190 18; 33:17 0 21; 34:40 60 18; 35:30 225 20; 36:36 0 22',2)
form('KUM SUZ',1.3,'30:46 110 28; 31:12 118 31; 31:26 90 14; 31:40 330 12; 34:00 330 12; 37:22 330 .1',8)
form('CHI TON',1.6,'30:44 105 30; 31:14 110 33; 31:36 140 33; 32:08 185 30; 32:32 212 25; 33:06 20L 10; 33:30 20 .1',10)
form('HAG CHO',1.7,'30:46 105 30; 31:16 113 32; 31:38 146 32; 32:10 187 30; 32:34 213 25; 33:16 10L 28; 34:40 60 18; 35:30 225 20; 36:36 0 22',10)
all('TON','32:56 210 26; 33:18 0L 28; 34:40 60 18; 35:30 225 20; 36:36 0 22',3)
all('CHO','32:50 215 24; 33:00 120L 8; 33:20 120 .1',3)
form('YAH ISK URA YUK',1.1,'30:48 115 25; 31:40 160 26; 32:20 195 26; 32:44 215 28; 33:06 250 26; 33:20 330 26; 34:40 60 18; 35:30 225 20; 36:36 0 22',10)
form('NOS SHZ FJN',1.1,'30:48 118 25; 31:40 175 25; 32:30 205 25; 33:15 0 22; 34:40 60 18; 35:30 225 20; 36:36 0 22',10)
// Escort carriers of "Taffy 3" on a circle, their screen around them
line('TAF',0,'8:30 @11.9,126.25; 24:00 @11.75,126.15; 30:35 0 15; 30:55 90 17; 31:19 172 17.5; 31:58 214 17.5; 33:20 @11.28,126.12; 34:20 170 15; 34:56 165 15; 40:00 165 15',place(11.6,126.35))
round('TAF','WPL 200 2.3, KIT 255 2.3, FAN 315 2.3, STL 20 2.3, KAL 75 2.3, GAM 135 2.3, DEN 285 4.4, BUT 230 4.4, RAY 180 4.4, HOE 350 4.4, HEE 40 4.4, JOH 85 4.6, ROB 130 4.4')
all('GAM','32:16 214 15; 32:24 200 11; 32:44 190 5; 32:52 190 1; 33:10 190 .1',5)
all('JOH','31:08 330L 32; 31:20 355 25; 31:28 150R 25; 31:34 170 17; 32:20 200 17; 32:44 60L 17; 33:00 250L 16; 33:16 240 9; 33:34 240 2; 33:50 240 .1',4)
all('HOE','31:34 310 26; 31:46 190L 24; 32:06 212 18; 32:36 212 6; 32:46 215 .1',4)
all('HEE','31:40 310 30; 31:58 160R 33; 32:20 170 28; 32:46 200 26; 33:10 205 26',4)
all('ROB','31:44 320 22; 32:02 130R 23; 32:20 190 23; 32:50 200 18; 33:02 200 2; 33:20 200 .1',4)
near('HEE','TAF',60,4.4,'33:30',40)

// Nishimura from the Sulu Sea into the Surigao Strait
line('MIC ASA YMG SHI YMS FUS MOG',1.1,'8:30 @8.92,121.95; 9:30 @8.88,123.1; 12:00 @9,123.65; 18:00 @9.28,124.3; 23:10 @9.64,125.3; 25:20 @9.79,125.36; 26:02 0 18; 26:06 20 18; 26:10 315L 20; 26:14 0R 20; 27:17 30R 20; 27:18.5 0L 20; 27:45 20 12; 27:56 20 12; 28:00 260L 12; 28:09 180L 16; 28:30 180 14; 40:00 180 14',place(8.95,121.7))
all('MIC','27:19.6 40R 10; 27:24 180 4; 27:40 180 .1',3)
all('ASA','27:19.8 330L 9; 27:26 180L 7; 28:00 180 6; 31:00 180 .2',3)
all('YMG','27:19.2 0 6; 27:21 0 .3; 27:30 0 .05',2)
all('SHI','27:56 180R 28; 28:20 180 24; 30:15 258 20; 32:20 245 20; 36:00 268 20; 40:00 268 20',4)
all('FUS','27:08.8 60R 13; 27:13 180R 5; 27:26 180 1; 27:44 180 .05',2)
all('MOG','27:52 320L 20; 28:00 190L 14; 28:30 178 9; 32:00 215 9; 37:00 220 .1',4)
// Three of the 39 motor torpedo boats
line('PTA PTB PTC',.35,'8:30 90 .05; 25:50 90 .1; 26:05 78 24; 26:06.5 60 27; 26:08.4 230L 34; 26:12 280 34; 26:20 280 .1',place(9.885,125.326))
// Destroyers come down both sides of the strait
line('REM MCG MEL',.6,'8:30 90 .05; 26:35 180 25; 26:59 130 28; 27:01 20L 33; 27:20 335 33; 27:42 335 .5',place(10.42,125.43))
line('MCD MSN',.5,'8:30 90 .05; 26:35 180 25; 27:03 170 24; 27:10 300R 32; 27:20 355 32; 27:40 355 .5',place(10.42,125.35))
line('KIL BEA',.6,'8:30 90 .05; 27:10 180 24; 27:26 160 20; 27:32 340R 30; 27:46 340 .5',place(10.42,125.33))
line('NEW LEA GRA',.55,'8:30 180 .05; 27:50 180 25; 28:03 270R 25; 28:06 0R 25; 28:12 0 25; 28:24 0 .5',place(10.52,125.41))
all('GRA','28:06.5 0 14; 28:10 0 3; 28:16 0 .1',2)
// Oldendorf's cruisers and battleships close the northern end
line('LOU POR MIN DEV COL',.9,'8:30 90 .05; 27:30 90 15; 28:00 270L 15; 28:20 270 5; 28:40 270 .1',place(10.448,125.36))
line('WVA MDX TEN CAL MIS PEN',.91,'8:30 90 .05; 27:28 90 10; 27:54 120 15; 28:01 270R 15; 28:20 270 6; 28:40 270 .1',place(10.545,125.43))

// Ozawa comes down from Japan and offers his empty carriers as bait
line('OZA',0,'8:30 @19,126.6; 11:45 @18.7,125.9; 20:10 @17.3,125.75; 26:05 @17.1,126; 28:00 30 18; 31:10 @18.92,126.74; 32:59 20 20; 33:40 @19.42,126.42; 35:00 @19.5,126.1; 37:00 300 20; 37:25 330 18; 38:00 330 2; 38:40 10 18; 40:00 10 18',place(19.6,127.2))
round('OZA','ZUI 0 0, ZUH 290 2.2, ISE 340 4.2, OYO 60 3, AKI 125 1.7, HAT 215 1.8, WAK 10 1.9, CTS 95 9, CYD 70 11, HYU 110 11.2, TAM 130 8.4, ISU 60 7.6, SHM 85 6.6')
all('ZUI','32:53 70R 21; 32:56.5 350L 21; 33:01 20 20; 33:40 300 18',2)
near('ZUI','OZA',0,0,'34:00',60)
all('AKI','32:56.6 110 10; 32:59 110 .3; 33:30 110 .05',1.5)
all('CTS','32:36 60 6; 32:44 60 .3; 33:30 60 .05',3)
all('CYD','32:58 40 10; 34:10 350 .3; 40:00 350 .05',4)
all('TAM','34:20 330 11; 40:00 330 11',4)
all('ZUI','37:15 240L 23; 37:18.4 330R 21; 37:24 330 10; 37:40 330 .3; 38:20 330 .05',2)
round('ZUI','HAT 250 1.1, WAK 100 1.2','37:44',14)
all('ZUH','37:40 350 14; 38:40 350 5; 39:10 350 .1',6)
round('ZUH','WAK 120 1.3, HAT 260 1.3','38:30',40)
near('ISE','ZUH',330,1.6,'38:40',30)

// American carriers east of Luzon, and the fast battleships that Halsey takes north
line('SHE',0,'8:30 @15.33,123.47; 9:25 60 21; 9:46 @15.4,123.6; 13:00 @15.38,123.75; 20:24 @16.15,125.9; 30:00 @16.3,126; 33:00 @17.25,126.1; 39:00 0 12; 40:00 0 12',place(15.15,123.35))
round('SHE','ESS 200 1.7, LEX 320 1.7, PRI 70 1.6, LGL 110 2, BIR 20 2.7')
all('PRI','9:40.6 60 18; 9:52 60 8; 10:20 60 1.5; 11:00 60 .1',2)
near('BIR','PRI',340,.35,'11:00',60)
line('IOW NJE',1.4,'8:30 @13.6,125.2; 20:24 @16.25,125.92; 29:00 @16.45,125.95; 29:30 0 20; 32:35 0 25; 35:15 180R 20; 36:20 180 26; 40:00 180 26',place(13.1,125.3))
for(const code of ['KUR','TAF','OZA','SHE'])delete ways[code]

const plan=[
  ['9:35','9:39',.5,3,'PRI','','','','PRI ESS LEX'],
  ['15:22','15:27',.5,3,'MUS','','','','MUS YAM TON'],
  ['19:31','19:36',.5,3,'MUS','','','','MUS KIY HMK'],
  ['26:03','26:07',.5,3,'YMS','','','','YMS FUS PTA'],
  ['27:05','27:08.5',.5,3,'FUS','','','','YMS FUS REM'],
  ['27:17','27:19.5',.5,3,'YMG','','','','YMS YMG KIL'],
  ['27:52','27:55',.5,3,'WVA','','','','WVA YMS LOU'],
  ['28:14','28:18',.5,3,'YMS','','','','YMS LOU NEW'],
  ['30:56','30:59',.5,3,'YAM','FAN',9000,'','YAM KON FAN GAM'],
  ['31:21','31:24.5',.5,3,'JOH','KUM',5200,'KON','KUM JOH FAN YAM'],
  ['32:22','32:26',.5,3,'GAM','CHI',5600,'YAH ISK URA YUK NOS SHZ FJN','GAM CHI YAM'],
  ['32:53','32:56.5',.5,3,'ZUI','','','','ZUI CTS AKI'],
  ['33:12','33:16',.5,3,'JOH','YAH',2600,'','JOH YAH FAN YAM'],
  ['34:50','34:53',.5,3,'STL','','','','STL FAN KAL'],
  ['37:14','37:18',.5,3,'ZUI','','','','ZUI ZUH ISE'],
  ['38:08','38:12.5',.5,3,'ZUI','','','','ZUI HAT WAK'],
  ['39:22','39:27',0,3,'ISE','','','','ISE ZUH OYO']
]

// CODE|army|class|Name~German|commander|main guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
YAM|0|yamato|Yamato|Vice Admiral Kurita · Vice Admiral Ugaki|9|||||||yamato
MUS|0|musashi|Musashi|Rear Admiral Inoguchi Toshihira|9|1023||||||musashi
NAG|0|nagato|Nagato||8|||||||
KON|0|kirishima|Kongō|Vice Admiral Suzuki Yoshio|8|||||||
HAR|0|kirishima|Haruna||8|||||||
MYO|0|myoko|Myōkō|Vice Admiral Hashimoto Shintarō|10|||||||myoko
HAG|0|myoko|Haguro||10|||||||
CHO|0|takao|Chōkai|Captain Tanaka Jō|10|||||||chokai
KUM|0|mogami|Kumano|Vice Admiral Shiraishi Kazutaka|10|||||||kumano
SUZ|0|mogami|Suzuya||10|||||||suzuya
CHI|0|tone|Chikuma||8|||||||chikuma
TON|0|tone|Tone||8|||||||
NOS|0|agano|Noshiro|Rear Admiral Hayakawa Mikio|6|||||||
YAH|0|agano|Yahagi|Rear Admiral Kimura Susumu|6|||||||
SHZ|0|kagero|Shimakaze|||||||||
FJN|0|kagero|Fujinami|||||||||
ISK|0|kagero|Isokaze|||||||||
URA|0|kagero|Urakaze|||||||||
YUK|0|kagero|Yukikaze|||||||||
KIY|0|kagero|Kiyoshimo|||||||||rescue
HMK|0|kagero|Hamakaze|||||||||rescue
YMS|0|yamashiro|Yamashiro|Vice Admiral Nishimura Shōji|12|||||||yamashiro
FUS|0|fuso|Fusō|Rear Admiral Ban Masami|12|||||||fuso
MOG|0|mogami44|Mogami|Captain Tōma Ryō|6|||||||mogami
MIC|0|kagero|Michishio|||||||||
ASA|0|kagero|Asagumo|||||||||asagumo
YMG|0|kagero|Yamagumo|||||||||yamagumo
SHI|0|fubuki|Shigure|Commander Nishino Shigeru||||||||shigure
ZUI|0|zuikaku|Zuikaku|Vice Admiral Ozawa · Rear Admiral Kaizuka Takeo||||||||zuikaku
ZUH|0|zuiho|Zuihō|||||||||zuiho
CTS|0|chitose2|Chitose|||||||||chitose
CYD|0|chitose2|Chiyoda|||||||||chiyoda
ISE|0|ise|Ise||8|||||||ise
HYU|0|ise|Hyūga|Rear Admiral Matsuda Chiaki|8|||||||ise
OYO|0|agano|Ōyodo||6|||||||oyodo
TAM|0|nagara|Tama|||||||||tama
ISU|0|nagara|Isuzu|||||||||
AKI|0|akizuki|Akizuki|||||||||akizuki
HAT|0|akizuki|Hatsuzuki|||||||||hatsuzuki
WAK|0|akizuki|Wakatsuki|||||||||
SHM|0|akizuki|Shimotsuki|||||||||
ESS|1|essex|Essex|Rear Admiral F. C. Sherman||||||||essex
LEX|1|essex|Lexington|Vice Admiral M. A. Mitscher||||||||
LGL|1|independence|Langley|||||||||
PRI|1|independence|Princeton|Captain W. H. Buracker||108||||||princeton
BIR|1|cleveland|Birmingham|Captain T. B. Inglis|12|233|426|||||birmingham
NJE|1|iowa|New Jersey|Admiral W. F. Halsey|9|||||||newjersey
IOW|1|iowa|Iowa||9|||||||
WVA|1|westvirginia|West Virginia||8|||||||westvirginia
MDX|1|maryland|Maryland||8|||||||
TEN|1|tennessee|Tennessee||12|||||||
CAL|1|tennessee|California||12|||||||
MIS|1|mississippi|Mississippi|Rear Admiral G. L. Weyler|12|||||||mississippi
PEN|1|pennsylvania|Pennsylvania||12|||||||pennsylvania
LOU|1|northampton|Louisville|Rear Admiral J. B. Oldendorf|9|||||||louisville
POR|1|portland|Portland||9|||||||
MIN|1|astoria|Minneapolis||9|||||||
DEV|1|cleveland|Denver||12|||||||
COL|1|cleveland|Columbia||12|||||||
REM|1|fletcher|Remey|Captain J. G. Coward||||||||
MCG|1|fletcher|McGowan|||||||||
MEL|1|fletcher|Melvin|||||||||melvin
MCD|1|fletcher|McDermut|||||||||mcdermut
MSN|1|fletcher|Monssen|||||||||
KIL|1|fletcher|Killen|||||||||
BEA|1|fletcher|Beale|||||||||
NEW|1|fletcher|Newcomb|Captain R. N. Smoot||||||||
LEA|1|fletcher|Richard P. Leary|||||||||
GRA|1|fletcher|Albert W. Grant|||||||||grant
PTC|1|ptboat|PT-490|||||||||
PTA|1|ptboat|PT-491|||||||||
PTB|1|ptboat|PT-493|||||||||pt493
FAN|1|casablanca|Fanshaw Bay|Rear Admiral C. A. F. Sprague||||||||fanshaw
STL|1|casablanca|St. Lo|Captain F. J. McKenna||114||||||stlo
WPL|1|casablanca|White Plains|||||||||
KAL|1|casablanca|Kalinin Bay|||||||||kalinin
KIT|1|casablanca|Kitkun Bay|||||||||
GAM|1|casablanca|Gambier Bay|Captain W. V. R. Vieweg||133||||||gambier
JOH|1|fletcher|Johnston|Commander E. E. Evans||184||||||johnston
HOE|1|fletcher|Hoel|Commander L. S. Kintberger||253||||||hoel
HEE|1|fletcher|Heermann|||||||||
ROB|1|butler|Samuel B. Roberts|Lieutenant Commander R. W. Copeland||89||||||roberts
DEN|1|butler|Dennis|||||||||
BUT|1|butler|John C. Butler|||||||||
RAY|1|butler|Raymond|||||||||
`
const fates={
  yamato:['Kurita’s flagship since the submarines sank the Atago on 23 October. Turning away from torpedoes at Samar, she steams ten minutes in the wrong direction','Kuritas Flaggschiff, seit U-Boote am 23. Oktober die Atago versenkten. Vor Samar weicht sie Torpedos aus und läuft zehn Minuten in die falsche Richtung'],
  musashi:['Sister of the Yamato. Her crew’s report counts 19 torpedo and 17 bomb hits. Destroyers save 1,376 of 2,399 men','Schwesterschiff der Yamato. Der Bericht der Besatzung zählt 19 Torpedo- und 17 Bombentreffer. Zerstörer retten 1376 von 2399 Männern'],
  myoko:['Hit by a torpedo in the first attack of 24 October and sent back to Brunei','Beim ersten Angriff am 24. Oktober von einem Torpedo getroffen und nach Brunei zurückgeschickt'],
  chokai:['Hit by shells and a bomb off Samar. The Fujinami takes off her crew and sinks her in the evening','Vor Samar von Granaten und einer Bombe getroffen. Die Fujinami nimmt die Besatzung auf und versenkt sie am Abend'],
  kumano:['A torpedo of the Johnston tears off her bow. She turns back to the San Bernardino Strait','Ein Torpedo der Johnston reißt ihr den Bug ab. Sie kehrt zur San-Bernardino-Straße um'],
  suzuya:['Damaged by near misses in the morning. New attacks set off her torpedoes, and she sinks in the early afternoon','Am Morgen durch Nahtreffer beschädigt. Neue Angriffe lassen ihre Torpedos explodieren, am frühen Nachmittag sinkt sie'],
  chikuma:['Loses her steering to an aircraft torpedo soon after 09:00 and is lost later that day','Verliert kurz nach 9:00 durch einen Lufttorpedo die Steuerung und geht am selben Tag verloren'],
  rescue:['Takes survivors of the Musashi on board','Nimmt Überlebende der Musashi auf'],
  yamashiro:['Nishimura’s flagship fights on alone after several torpedo hits and disappears from the radar screens at 04:19','Nishimuras Flaggschiff kämpft nach mehreren Torpedotreffern allein weiter und verschwindet um 4:19 von den Radarschirmen'],
  fuso:['Torpedoed at 03:08, probably by the Melvin. Nobody tells Nishimura that she has fallen out. How she sank is disputed. The wreck, found in 2017, lies in one piece','Um 3:08 torpediert, wahrscheinlich von der Melvin. Niemand meldet Nishimura, dass sie ausgefallen ist. Wie sie sank, ist umstritten. Das 2017 gefundene Wrack liegt in einem Stück'],
  mogami:['Rebuilt with a deck for seaplanes instead of the after turrets. Burning, she collides with the Nachi of Shima’s force and is sunk by her own side at 13:07','Umgebaut, mit einem Deck für Wasserflugzeuge statt der achteren Türme. Brennend stößt sie mit der Nachi aus Shimas Verband zusammen und wird um 13:07 von eigenen Schiffen versenkt'],
  asagumo:['Loses her bow to a torpedo. American cruisers and destroyers sink her at 07:22','Verliert durch einen Torpedo den Bug. Amerikanische Kreuzer und Zerstörer versenken sie um 7:22'],
  yamagumo:['Blows up at 03:19','Fliegt um 3:19 in die Luft'],
  shigure:['The only ship of Nishimura’s force that comes home','Das einzige Schiff aus Nishimuras Verband, das heimkehrt'],
  zuikaku:['Last of the six carriers that attacked Pearl Harbor. The crew salutes on the sloping deck as the flag is lowered','Der letzte der sechs Träger, die Pearl Harbor angriffen. Die Besatzung salutiert auf dem schrägen Deck, als die Flagge eingeholt wird'],
  zuiho:['Hit in every attack of the day, she sinks at 15:27','Bei jedem Angriff des Tages getroffen, sinkt sie um 15:27'],
  chitose:['Sinks at 09:37 after the first attack','Sinkt nach dem ersten Angriff um 9:37'],
  chiyoda:['Left dead in the water. American cruisers sink her in the late afternoon','Bleibt manövrierunfähig zurück. Amerikanische Kreuzer versenken sie am späten Nachmittag'],
  ise:['A battleship with a flight deck aft, but without planes. She escapes','Ein Schlachtschiff mit Flugdeck am Heck, aber ohne Flugzeuge. Es entkommt'],
  oyodo:['Ozawa moves to her at 11:00, when the radio of the Zuikaku has failed','Ozawa steigt um 11:00 auf sie um, als der Funk der Zuikaku ausgefallen ist'],
  tama:['Hit by a torpedo and sent home alone. The submarine Jallao sinks her in the evening','Von einem Torpedo getroffen und allein heimgeschickt. Am Abend versenkt sie das U-Boot Jallao'],
  akizuki:['Explodes and sinks at 08:57','Explodiert und sinkt um 8:57'],
  hatsuzuki:['Holds up American cruisers after dark so that the ships with the survivors can escape, and is sunk','Hält nach Einbruch der Dunkelheit amerikanische Kreuzer auf, damit die Schiffe mit den Überlebenden entkommen, und wird versenkt'],
  essex:['Commander David McCampbell of the Essex directs the first attack on Ozawa’s carriers','Commander David McCampbell von der Essex leitet den ersten Angriff auf Ozawas Träger'],
  princeton:['One bomb sets off fuel and torpedoes in the hangar. She sinks at 17:50','Eine einzige Bombe entzündet Treibstoff und Torpedos im Hangar. Sie sinkt um 17:50'],
  birmingham:['Lies alongside to fight the fire when the Princeton’s after magazine explodes','Liegt zum Löschen längsseits, als das achtere Magazin der Princeton explodiert'],
  newjersey:['Halsey’s flagship. When he turns back at 11:15, both battles are out of his reach','Halseys Flaggschiff. Als er um 11:15 umkehrt, sind beide Schlachten für ihn außer Reichweite'],
  westvirginia:['Sunk at Pearl Harbor, raised and rebuilt. Her new radar finds the enemy first. She fires 93 heavy shells','In Pearl Harbor versenkt, gehoben und umgebaut. Ihr neues Radar findet den Gegner zuerst. Sie verschießt 93 schwere Granaten'],
  mississippi:['Flagship of the battle line. Her single salvo at 04:08 is the last that a battleship fires at another','Flaggschiff der Schlachtlinie. Ihre einzige Salve um 4:08 ist die letzte, die ein Schlachtschiff auf ein anderes feuert'],
  pennsylvania:['Finds no target on her old radar and does not fire','Findet mit ihrem alten Radar kein Ziel und feuert nicht'],
  louisville:['Oldendorf’s flagship','Oldendorfs Flaggschiff'],
  melvin:['Her torpedoes probably hit the Fusō','Ihre Torpedos treffen wahrscheinlich die Fusō'],
  mcdermut:['Her torpedoes hit three of the four Japanese destroyers','Ihre Torpedos treffen drei der vier japanischen Zerstörer'],
  grant:['Caught between both sides and hit by shells of her own cruisers too. The Newcomb tows her clear','Gerät zwischen beide Seiten und wird auch von Granaten der eigenen Kreuzer getroffen. Die Newcomb schleppt sie heraus'],
  pt493:['Hit three times, she runs onto the rocks of Panaon and is lost','Dreimal getroffen, läuft es auf die Felsen von Panaon und geht verloren'],
  fanshaw:['Flagship of the six escort carriers known by their radio name Taffy 3','Flaggschiff der sechs Geleitträger, die unter dem Funknamen Taffy 3 bekannt sind'],
  stlo:['The first ship sunk by an organised kamikaze attack. She goes down at 11:25','Das erste Schiff, das ein organisierter Kamikazeangriff versenkt. Es sinkt um 11:25'],
  kalinin:['Survives many shell hits and two suicide planes','Übersteht zahlreiche Granattreffer und zwei Selbstmordflugzeuge'],
  gambier:['The only American carrier of the war sunk by gunfire. She capsizes at 09:07','Der einzige amerikanische Träger, den in diesem Krieg Geschützfeuer versenkt. Er kentert um 9:07'],
  johnston:['Evans attacks without waiting for orders. The ship sinks at 10:10. He is not found and receives the Medal of Honor','Evans greift an, ohne auf Befehle zu warten. Das Schiff sinkt um 10:10. Er wird nicht gefunden und erhält die Medal of Honor'],
  hoel:['Attacks battleships and cruisers with torpedoes, takes more than 40 hits and sinks at 08:55','Greift Schlachtschiffe und Kreuzer mit Torpedos an, erhält mehr als 40 Treffer und sinkt um 8:55'],
  roberts:['A small escort built against submarines. She fights heavy cruisers for an hour and sinks at 10:05','Ein kleines Geleitschiff gegen U-Boote. Es kämpft eine Stunde lang gegen Schwere Kreuzer und sinkt um 10:05']
}

export default steamBattle({
  id:'leyte',title:['Battle of Leyte Gulf','See- und Luftschlacht im Golf von Leyte'],colours:['#a33a2c','#2d5f8f'],commands:['Vice Admirals Kurita, Nishimura and Ozawa','Admiral Halsey and Vice Admiral Kinkaid'],
  plan,chart:{metres:1010,height:1290,west:118.7,north:20.05,near:26},sail,
  armies:[['Japanese','Japaner'],['Americans','Amerikaner']],
  phases:[
    [['24 October 1944 09:35','24. Oktober 1944 9:35'],['The Princeton is hit','Die Princeton wird getroffen'],['The Americans have landed on Leyte. The Japanese fleet stakes everything to destroy the landing. Kurita and Nishimura come from the west with battleships, Ozawa lures from the north with almost empty carriers. East of Luzon a single dive bomber drops out of the clouds and hits the light carrier Princeton. She burns until evening and sinks.','Die Amerikaner sind auf Leyte gelandet. Die japanische Flotte setzt alles ein, um die Landung zu zerschlagen. Kurita und Nishimura kommen mit Schlachtschiffen von Westen, Ozawa lockt im Norden mit fast leeren Trägern. Östlich von Luzon stößt ein einzelner Sturzkampfbomber aus den Wolken und trifft den Leichten Träger Princeton. Er brennt bis zum Abend und sinkt.']],
    ['15:22',['Attacks on the Musashi','Angriffe auf die Musashi'],['In the Sibuyan Sea Kurita has no fighters above him. Since 10:26 wave after wave of carrier planes has come in, and most go for the Musashi, one of the two largest battleships in the world. She has fallen behind, her bow deep in the water. The last great attack finishes her.','In der Sibuyansee hat Kurita keine Jäger über sich. Seit 10:26 greift Welle auf Welle von Trägerflugzeugen an, die meisten nehmen sich die Musashi vor, eines der beiden größten Schlachtschiffe der Welt. Sie ist zurückgefallen, der Bug liegt tief im Wasser. Der letzte große Angriff gibt ihr den Rest.']],
    ['19:31',['The Musashi capsizes','Die Musashi kentert'],['At 19:36 the Musashi rolls over to port and sinks bow first. Kurita had turned west in the afternoon, and American pilots reported him beaten. In the dark he turns east again. Halsey has sighted Ozawa’s carriers. At 20:24 he orders his whole fleet north and leaves the San Bernardino Strait unguarded.','Um 19:36 rollt die Musashi nach Backbord und sinkt über den Bug. Kurita hatte am Nachmittag nach Westen gedreht, und amerikanische Piloten meldeten ihn als geschlagen. Im Dunkeln läuft er wieder nach Osten. Halsey hat Ozawas Träger entdeckt. Um 20:24 schickt er seine ganze Flotte nach Norden und lässt die San-Bernardino-Straße unbewacht.']],
    [['25 October 1944 02:03','25. Oktober 1944 2:03'],['Torpedo boats in the strait','Torpedoboote in der Meerenge'],['Far to the south Nishimura enters the Surigao Strait with two old battleships, a heavy cruiser and four destroyers. Thirty-nine small motor torpedo boats wait in the dark. They hit nothing, but they report every step. PT-493 comes too close and is shot to pieces in the searchlights.','Weit im Süden läuft Nishimura mit zwei alten Schlachtschiffen, einem Schweren Kreuzer und vier Zerstörern in die Surigao-Straße ein. Neununddreißig kleine Torpedoboote warten im Dunkeln. Sie treffen nichts, melden aber jeden Schritt. PT-493 kommt zu nah heran und wird im Scheinwerferlicht zusammengeschossen.']],
    ['27:05',['The Fusō is torpedoed','Die Fusō wird torpediert'],['Five destroyers under Captain Coward come down both shores and fire 47 torpedoes without using their guns. At 03:08 one or more hit the Fusō. She slows down and turns out of the line. Nishimura does not notice and steams on.','Fünf Zerstörer unter Kapitän Coward kommen an beiden Ufern herab und schießen 47 Torpedos, ohne ihre Geschütze zu benutzen. Um 3:08 trifft mindestens einer die Fusō. Sie wird langsamer und dreht aus der Linie. Nishimura bemerkt es nicht und läuft weiter.']],
    ['27:17',['Three destroyers in one minute','Drei Zerstörer in einer Minute'],['The torpedoes from the western shore arrive at 03:19. The Yamagumo blows up, the Michishio lies helpless, the Asagumo loses her bow. A torpedo also hits the Yamashiro. The flash can be seen from the American battleships, 40 kilometres away.','Um 3:19 kommen die Torpedos vom westlichen Ufer an. Die Yamagumo fliegt in die Luft, die Michishio bleibt hilflos liegen, der Asagumo wird der Bug abgerissen. Auch die Yamashiro erhält einen Treffer. Den Blitz sieht man noch auf den amerikanischen Schlachtschiffen, 40 Kilometer entfernt.']],
    ['27:52',['The battle line opens fire','Die Schlachtlinie eröffnet das Feuer'],['Oldendorf has laid six old battleships and his cruisers across the northern end of the strait. Five of the six were damaged or sunk at Pearl Harbor. Guided by radar, the West Virginia fires at 03:53 over 21 kilometres. Her first salvo hits.','Oldendorf hat sechs alte Schlachtschiffe und seine Kreuzer quer vor das Nordende der Meerenge gelegt. Fünf der sechs wurden in Pearl Harbor beschädigt oder versenkt. Vom Radar geleitet, feuert die West Virginia um 3:53 über 21 Kilometer. Schon die erste Salve trifft.']],
    ['28:14',['End of the Yamashiro','Das Ende der Yamashiro'],['The Yamashiro has steamed alone into the fire of a whole fleet and still shoots at what she can see. Two more torpedoes hit. At 04:19 she capsizes and takes Nishimura with her. It is the last fight between battleships in history. Shima, who follows with a second force, looks at the burning ships and turns back.','Die Yamashiro ist allein in das Feuer einer ganzen Flotte gelaufen und schießt noch immer auf alles, was sie sieht. Zwei weitere Torpedos treffen. Um 4:19 kentert sie und nimmt Nishimura mit sich. Es ist das letzte Gefecht zwischen Schlachtschiffen in der Geschichte. Shima, der mit einem zweiten Verband folgt, sieht die brennenden Schiffe und kehrt um.']],
    ['30:56',['Surprise off Samar','Überraschung vor Samar'],['Kurita has passed the San Bernardino Strait unseen. At 06:58 the Yamato opens fire on six small escort carriers under Clifton Sprague, which nobody has warned. Kurita takes them for fleet carriers. They launch what planes they have, make smoke and run at 17 knots from ships that can do 27.','Kurita ist ungesehen durch die San-Bernardino-Straße gekommen. Um 6:58 eröffnet die Yamato das Feuer auf sechs kleine Geleitträger unter Clifton Sprague, die niemand gewarnt hat. Kurita hält sie für Flottenträger. Sie starten, was sie an Flugzeugen haben, nebeln sich ein und fliehen mit 17 Knoten vor Schiffen, die 27 laufen.']],
    ['31:21',['The Johnston attacks','Die Johnston greift an'],['Commander Evans turns his destroyer towards the enemy without waiting for orders. He fires ten torpedoes at the heavy cruiser Kumano. One tears off her bow. Then three battleship shells hit the Johnston. The Hoel, the Heermann and the little Samuel B. Roberts follow. Even the Yamato turns away from their torpedoes.','Commander Evans dreht seinen Zerstörer auf den Gegner zu, ohne auf Befehle zu warten. Er schießt zehn Torpedos auf den Schweren Kreuzer Kumano. Einer reißt ihm den Bug ab. Dann treffen drei Schlachtschiffgranaten die Johnston. Hoel, Heermann und die kleine Samuel B. Roberts folgen. Selbst die Yamato dreht vor ihren Torpedos ab.']],
    ['32:22',['Gambier Bay under fire','Die Gambier Bay unter Feuer'],['Heavy cruisers have caught up on the eastern side. The Gambier Bay is hit from 08:10 and falls behind. At 08:50 she lies still, at 09:07 she capsizes. Planes from all the escort carriers attack without a pause. When their bombs are gone, the pilots fly in with empty racks to draw the fire.','Schwere Kreuzer haben auf der Ostseite aufgeholt. Die Gambier Bay wird ab 8:10 getroffen und fällt zurück. Um 8:50 bleibt sie liegen, um 9:07 kentert sie. Flugzeuge aller Geleitträger greifen ohne Pause an. Als die Bomben verbraucht sind, fliegen die Piloten Scheinangriffe, um das Feuer auf sich zu ziehen.']],
    ['32:53',['First strike on Ozawa','Erster Angriff auf Ozawa'],['Four hundred kilometres north of the fight Halsey’s planes have found the Japanese carriers off Cape Engaño. Barely fifteen fighters defend them. The Chitose is sinking, a torpedo damages the steering gear of the Zuikaku, and at 08:57 the destroyer Akizuki explodes. The bait has done its work.','Weit nördlich des Gefechts haben Halseys Flugzeuge vor Kap Engaño die japanischen Träger gefunden. Kaum fünfzehn Jäger verteidigen sie. Die Chitose sinkt, ein Torpedo beschädigt die Ruderanlage der Zuikaku, und um 8:57 explodiert der Zerstörer Akizuki. Der Köder hat seinen Zweck erfüllt.']],
    ['33:12',['Kurita breaks off','Kurita bricht ab'],['The crippled Johnston throws herself between the carriers and the Japanese destroyers, which fire their torpedoes too early. They surround her and shoot until she stops. At the same moment, at 09:11, Kurita orders his scattered ships to gather in the north. “They are getting away,” shouts a signalman on the Fanshaw Bay.','Die angeschlagene Johnston wirft sich zwischen die Träger und die japanischen Zerstörer, die ihre Torpedos zu früh schießen. Sie umringen sie und feuern, bis sie liegen bleibt. Im selben Augenblick, um 9:11, befiehlt Kurita seinen verstreuten Schiffen, sich im Norden zu sammeln. „Sie entkommen uns“, ruft ein Signalgast auf der Fanshaw Bay.']],
    ['34:50',['Kamikaze','Kamikaze'],['The carriers believe they are safe. At 10:50 Japanese planes come in low over the water, climb and dive on them. Their pilots mean to die. One crashes through the flight deck of the St. Lo and sets off the bombs and torpedoes below. She sinks within half an hour. It is the first organised attack of this kind.','Die Träger glauben sich gerettet. Um 10:50 kommen japanische Flugzeuge dicht über dem Wasser heran, steigen und stürzen sich auf sie. Ihre Piloten wollen sterben. Einer durchschlägt das Flugdeck der St. Lo und entzündet Bomben und Torpedos darunter. In einer halben Stunde ist sie gesunken. Es ist der erste organisierte Angriff dieser Art.']],
    ['37:14',['Third strike on the Zuikaku','Dritter Angriff auf die Zuikaku'],['Halsey has turned south with his battleships at 11:15, but his carriers go on. About 150 planes attack soon after one o’clock. The Zuikaku, the last survivor of the attack on Pearl Harbor, is hit by several torpedoes and bombs at once. Ozawa has already moved to the cruiser Ōyodo.','Halsey ist um 11:15 mit seinen Schlachtschiffen nach Süden umgekehrt, seine Träger machen weiter. Kurz nach ein Uhr greifen rund 150 Flugzeuge an. Die Zuikaku, der letzte Träger, der vom Angriff auf Pearl Harbor übrig ist, wird von mehreren Torpedos und Bomben zugleich getroffen. Ozawa ist schon auf den Kreuzer Ōyodo umgestiegen.']],
    ['38:08',['The Zuikaku sinks','Die Zuikaku sinkt'],['The crew gathers on the sloping flight deck, salutes as the flag comes down and shouts banzai. At 14:14 the Zuikaku rolls over to port and sinks. Meanwhile Kurita circles off Samar. At 12:36 he has given up the attack on Leyte Gulf, an hour or two from his goal.','Die Besatzung versammelt sich auf dem schrägen Flugdeck, salutiert, als die Flagge eingeholt wird, und ruft Banzai. Um 14:14 rollt die Zuikaku nach Backbord und sinkt. Kurita kreist inzwischen vor Samar. Um 12:36 hat er den Angriff auf den Golf von Leyte aufgegeben, ein bis zwei Stunden vor dem Ziel.']],
    ['39:22',['Outcome','Ausgang'],['The Zuihō sinks at 15:27, the Chiyoda in the late afternoon. Japan has lost four carriers, three battleships and most of its heavy cruisers. Without fuel and planes its fleet never fights as a whole again. From now on Japan sends its pilots to their death. The Americans keep their hold on the Philippines.','Um 15:27 sinkt die Zuihō, am späten Nachmittag die Chiyoda. Japan hat vier Träger, drei Schlachtschiffe und die meisten seiner Schweren Kreuzer verloren. Ohne Treibstoff und Flugzeuge kämpft seine Flotte nie wieder als Ganzes. Von nun an schickt Japan seine Piloten in den Tod. Die Amerikaner behaupten sich auf den Philippinen.']]
  ],
  ships,fates,
  types:{'Aircraft carrier':'zuikaku zuiho chitose2 essex independence casablanca',Battleship:'yamato musashi nagato kirishima fuso yamashiro ise iowa westvirginia maryland tennessee mississippi pennsylvania',Cruiser:'myoko takao mogami mogami44 tone agano nagara cleveland northampton portland astoria','Destroyer or torpedo boat':'kagero fubuki akizuki fletcher butler ptboat'},
  burning:{PRI:[.53,'17:50'],MUS:[1.35,2.6],PTB:['26:07',3.99],FUS:[4.5,'27:50'],YMS:['27:56','28:19'],MOG:['28:02','37:00'],ASA:['27:20','31:20'],MIC:['27:20','27:58'],KUM:[9.55,'34:00'],GAM:['32:12','33:07'],HOE:['31:55','32:55'],JOH:[9.75,12.99],ROB:['32:52',12.99],CTS:['32:38','33:37'],CYD:['33:00',16],AKI:[11.4,11.55],ZUH:['33:05','34:20'],CHO:['32:58',16],CHI:['33:08',16],STL:[13.52,13.99],KAL:[13.75,13.99],ZUI:[14.5,'38:14'],SUZ:['36:00','37:22']},
  sinking:{MUS:[2.42,2.95,-85,9],YMS:[7.45,7.96,-88,3],ZUI:[15.42,15.95,-80,-8],AKI:[11.52,11.9,14,-16]},
  blast:{YMG:5.5},
  gone:{PRI:'17:50',MUS:2.99,FUS:'27:50',MIC:'27:58',YMS:7.99,PTB:3.99,ASA:'31:22',HOE:'32:55',GAM:'33:08',ROB:12.99,JOH:12.99,AKI:11.995,CTS:'33:37',STL:13.99,KUM:15.98,SUZ:'37:22',MOG:'37:07',MYO:'26:00',KIY:'26:00',HMK:'26:00',ZUI:15.99},
  fire:[
    ['26:05','26:10','YMS-PTA MOG-PTB SHI-PTB YMG-PTA'],
    ['27:02','27:12','YMS-REM MOG-MCG SHI-MEL YMG-REM'],['27:12','27:17','YMS-MCD MOG-MSN'],
    ['27:52','28:08','WVA-YMS TEN-YMS CAL-YMS LOU-YMS POR-YMS MIN-YMS DEV-YMS COL-YMS MDX-YMS'],['27:53','28:18','YMS-LOU MOG-POR'],['28:10','28:18','LOU-YMS DEV-YMS COL-YMS NEW-YMS LEA-YMS'],
    ['30:57','31:20','YAM-WPL NAG-STL KON-FAN HAR-GAM'],['31:08','31:40','JOH-KUM KUM-JOH SUZ-JOH'],['31:26','31:40','YAM-JOH NAG-HOE'],
    ['31:36','32:50','HOE-KON KON-HOE CHI-HEE HEE-CHI NAG-HOE ROB-CHO CHO-ROB'],['32:00','32:50','CHI-GAM TON-GAM HAG-KAL CHO-KAL GAM-CHI DEN-TON'],
    ['32:46','33:30','YAH-JOH ISK-JOH URA-JOH YUK-JOH JOH-YAH'],['33:00','33:14','HAG-WPL TON-STL']
  ],
  fights:[
    ['9:38','9:50',[15.62,123.75],['One bomb hits the Princeton','Eine Bombe trifft die Princeton'],'PRI'],
    ['10:26','17:30',[12.95,122.35],['Six waves against Kurita','Sechs Wellen gegen Kurita'],'MUS YAM'],
    ['26:02','26:14',[9.75,125.15],['Motor torpedo boats','Torpedoboote'],'YMS PTA'],
    ['27:00','27:32',[10,125.47],['Destroyers attack from both shores','Zerstörer greifen von beiden Ufern an'],'YMS FUS REM'],
    ['27:51','28:19',[10.72,125.45],['Battle line across the strait','Schlachtlinie quer vor der Meerenge'],'WVA YMS'],
    ['30:58','33:25',[11.6,126.5],['Battle off Samar','Schlacht vor Samar'],'GAM YAM JOH'],
    ['32:40','33:30',[19.3,127],['First strike','Erster Angriff'],'ZUI CTS'],
    ['34:50','35:20',[11.25,126.8],['Suicide planes','Selbstmordflugzeuge'],'STL KAL'],
    ['37:10','37:40',[19.75,126.2],['Third strike','Dritter Angriff'],'ZUI ZUH']
  ],
  sea:{
    ensigns:['japan','usa48'],nations:[0,3],wind:60,swell:70,oil:true,
    beams:[['26:06','26:10','YMS-PTA MOG-PTB SHI-PTB'],['27:07','27:12','YMS-MCD SHI-MEL']],
    planes:[
      [0,1,'judy*1','dive','','PRI',{at:86,from:80,hits:[0]}],[0,1,'f6f*8','patrol','ESS','',{high:380,wide:1100}],[0,1,'f6f*8','parked','ESS','',{deck:-30}],
      [1,2,'sb2c*14','dive','','MUS',{at:44,every:7,from:60,hits:[2,5,7,10],down:[[8,12]]}],[1,2,'tbf*6','torpedo','','MUS',{at:78,from:0,apart:120,hits:[1,2,4],down:[[5,6]]}],[1,2,'tbf*6','torpedo','','MUS',{at:112,from:180,apart:120,hits:[2,3]}],[1,2,'f6f*8','over','MUS','',{at:60,from:45,high:300,speed:110,aside:300}],
      [8,9,'tbf*6','launch','FAN','',{at:96,every:11,deck:26}],[8,9,'f4f*6','launch','GAM','',{at:92,every:10,deck:24}],
      [9,10,'f4f*5','over','KUM','',{at:70,from:150,high:140,speed:95,aside:120}],[9,10,'tbf*4','over','JOH','',{at:112,from:140,high:220,speed:80,aside:200}],
      [10,11,'tbf*6','over','GAM','',{at:66,from:230,high:200,speed:80,aside:-180}],[10,11,'tbf*4','torpedo','','CHI',{at:104,from:240,apart:130}],[10,11,'f4f*4','over','CHI','',{at:92,from:215,high:110,speed:95,aside:60}],
      [11,12,'sb2c*14','dive','','ZUI',{at:40,every:7,from:190,hits:[6],down:[[9,10]]}],[11,12,'sb2c*4','dive','','AKI',{at:80,every:3.5,from:200,hits:[1,3]}],[11,12,'tbf*7','torpedo','','ZUI',{at:84,from:120,apart:120,hits:[3],down:[[0,14],[6,5]]}],[11,12,'f6f*8','over','ZUI','',{at:50,from:200,high:420,speed:110,aside:-350}],[11,12,'zero44*3','patrol','ZUI','',{high:260,wide:1200}],
      [12,13,'f4f*4','over','JOH','',{at:80,from:200,high:180,speed:95,aside:220}],
      [13,14,'zero44*1','crash','','KIT',{at:46,from:350}],[13,14,'zero44*1','crash','','STL',{at:86,from:20,hits:[0]}],[13,14,'zero44*2','crash','','KAL',{at:120,every:14,from:30,hits:[0,1]}],[13,14,'f4f*4','patrol','FAN','',{high:420,wide:1500}],[13,14,'tbf*5','parked','STL','',{deck:-22}],[13,14,'f4f*5','parked','FAN','',{deck:-22}],
      [14,15,'sb2c*18','dive','','ZUI',{at:46,every:5.5,from:170,hits:[3,6,8,12,15],down:[[10,14]]}],[14,15,'tbf*8','torpedo','','ZUI',{at:80,from:150,apart:120,hits:[2,3,5],down:[[7,8]]}],[14,15,'tbf*6','torpedo','','ZUI',{at:100,from:320,apart:120,hits:[2,4]}],[14,15,'f6f*8','over','ZUI','',{at:60,from:180,high:420,speed:110,aside:300}]
    ],
    sky:[[0,40,120,.5,.9,.14],[1,41,242,.45,.9,.14],[1.985,41,242,.45,.9,.14],[2,-13,262,.4,.4,.2],[3,-14,90,.5,.4,.24],[4,-14,90,.5,.4,.22],[5,-14,90,.45,.4,.2],[6,-14,90,.45,.4,.2],[7,-14,90,.45,.4,.2],[7.985,-14,90,.45,.4,.2],[8,7,104,.6,.75,.26],[9,13,105,.6,.75,.28],[10,27,110,.5,.85,.2],[11,31,118,.25,.95,.1],[12,39,116,.45,.85,.18],[13,58,136,.4,.9,.14],[14,55,206,.25,.95,.1],[15,48,223,.25,.95,.1],[16,36,238,.3,.9,.12]],
    shots:[[0,'PRI',380,250,9],[.5,'PRI',360,215,9],[.99,'PRI',390,180,10],[1,'MUS',760,40,5],[1.5,'MUS',640,15,6],[1.99,'MUS',560,340,8],[2,'MUS',430,330,8],[2.99,'MUS',430,295,9],
      [3,'PTA',150,110,6],[3.45,'PTA',170,85,6],[3.7,'YMS',420,280,6],[3.99,'YMS',430,260,7],[4,'YMS',430,25,7],[4.36,'YMS',430,10,7],[4.42,'FUS',430,330,7],[4.99,'FUS',440,300,8],[5,'YMG',330,300,7],[5.5,'YMG',340,325,7],[5.99,'YMG',430,350,9],
      [6,'WVA',430,215,6],[6.5,'WVA',430,240,6],[6.99,'WVA',560,275,8],[7,'YMS',430,330,6],[7.5,'YMS',420,0,7],[7.99,'YMS',430,30,8],
      [8,'YAM',430,80,6],[8.42,'YAM',430,105,6],[8.5,'FAN',330,280,8],[8.99,'FAN',340,310,8],[9,'JOH',300,330,6],[9.5,'JOH',300,350,6],[9.56,'KUM',360,60,7],[9.74,'KUM',360,75,7],[9.8,'JOH',280,300,7],[9.99,'JOH',300,280,8],
      [10,'GAM',330,75,7],[10.5,'GAM',330,100,8],[10.99,'GAM',360,130,9],[11,'ZUI',640,330,6],[11.4,'ZUI',560,300,6],[11.48,'AKI',330,310,7],[11.99,'AKI',350,340,8],[12,'JOH',290,40,7],[12.5,'JOH',280,65,7],[12.99,'JOH',300,90,9],
      [13,'STL',340,60,8],[13.5,'STL',330,85,8],[13.99,'STL',360,110,9],[14,'ZUI',700,330,5],[14.5,'ZUI',560,350,6],[14.99,'ZUI',500,20,8],[15,'ZUI',430,60,8],[15.99,'ZUI',430,95,9],[16,'ISE',420,320,8]],
    views:[['YAM'],['MUS'],['YMS'],['WVA'],['GAM'],['JOH'],['ZUI']]
  },
  strengthNote:['Main guns are given for ships of 14 cm and more. The dead include the missing.','Hauptgeschütze ab 14 cm sind angegeben. Zu den Toten zählen auch Vermisste.'],
  totals:[[['Japanese','Japaner'],['4 aircraft carriers with about 110 planes, 9 battleships, 14 heavy and 6 light cruisers, more than 30 destroyers, and planes from bases on land','4 Flugzeugträger mit rund 110 Flugzeugen, 9 Schlachtschiffe, 14 Schwere und 6 Leichte Kreuzer, mehr als 30 Zerstörer, dazu Flugzeuge von Stützpunkten an Land'],['4 aircraft carriers and 3 battleships sunk, 26 warships in all, about 10,000 killed','4 Flugzeugträger und 3 Schlachtschiffe versenkt, insgesamt 26 Kriegsschiffe, rund 10.000 Tote']],
    [['Americans and Australians','Amerikaner und Australier'],['17 fast and 18 escort carriers, 12 battleships, and hundreds of cruisers, destroyers and landing ships','17 schnelle und 18 Geleitträger, 12 Schlachtschiffe, dazu Hunderte Kreuzer, Zerstörer und Landungsschiffe'],['1 light carrier, 2 escort carriers, 2 destroyers and 1 destroyer escort sunk, about 3,000 killed and wounded','1 Leichter Träger, 2 Geleitträger, 2 Zerstörer und 1 Geleitzerstörer versenkt, rund 3000 Tote und Verwundete']]],
  notes:[
    ['Times and positions follow the British Naval Staff history of 1956 and, for the Surigao Strait, the analysis of the U.S. Naval War College. Four battles up to 1,000 kilometres apart share one map. Ways between known positions are reconstructed. At Samar smoke, rain and evasive turns make every track uncertain.','Zeiten und Positionen folgen der Darstellung des britischen Marinestabs von 1956, in der Surigao-Straße der Untersuchung des U.S. Naval War College. Vier Schlachten, bis zu 1000 Kilometer voneinander entfernt, teilen sich eine Karte. Wege zwischen bekannten Positionen sind rekonstruiert. Vor Samar machen Nebel, Regen und Ausweichmanöver jeden Kurs unsicher.'],
    ['In the 3D view each phase is a scene of three minutes at true speed. Off Samar the enemy is moved closer so that both sides can be seen. Kurita opened fire at more than 30 kilometres. Everywhere else distances are true. Planes are drawn 1.4 times their size, their ways are reconstructed. Moments that lay some minutes apart may share a scene.','In der 3D-Ansicht ist jede Phase eine Szene von drei Minuten in echter Geschwindigkeit. Vor Samar ist der Gegner näher herangerückt, damit man beide Seiten sieht. Kurita eröffnete das Feuer auf mehr als 30 Kilometer. Überall sonst sind die Abstände echt. Flugzeuge sind 1,4-mal so groß gezeichnet, ihre Wege sind rekonstruiert. Augenblicke, die einige Minuten auseinanderlagen, können sich eine Szene teilen.'],
    ['85 of several hundred ships are shown. Missing are the submarines and the cruisers they sank on 23 October, Shima’s force, two American and one Australian cruiser on the right flank, the Australian destroyer Arunta, most torpedo boats, destroyers and carriers, and the landing fleet. The Ōyodo has the model of the Agano class, the Mississippi that of the Tennessee, older destroyers that of a similar class.','Dargestellt sind 85 von mehreren Hundert Schiffen. Es fehlen die U-Boote und die von ihnen am 23. Oktober versenkten Kreuzer, Shimas Verband, zwei amerikanische und ein australischer Kreuzer an der rechten Flanke, der australische Zerstörer Arunta, die meisten Torpedoboote, Zerstörer und Träger sowie die Landungsflotte. Die Ōyodo trägt das Modell der Agano-Klasse, die Mississippi das der Tennessee, ältere Zerstörer das einer ähnlichen Klasse.']
  ],
  links:[['Royal Navy: Battle Summary No. 40, Battle for Leyte Gulf, 1956','https://archive.org/details/battlesummaryno40royalnavy'],['U.S. Naval War College: The Battle for Leyte Gulf, vol. V','https://archive.org/details/battleforleytegu05bate'],['Combined Fleet: Musashi, record of movement','https://www.combinedfleet.com/musashi.htm'],['Naval History and Heritage Command: Leyte Gulf in Detail','https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-038/h-038-2.html'],['National WWII Museum: The Battle of Leyte Gulf','https://www.nationalww2museum.org/war/articles/battle-leyte-gulf']]
})
