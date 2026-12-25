import {sailing,steamBattle} from './sailing.js'

// Tsushima, 27 and 28 May 1905, Japanese time. The middle of the chart's coordinates is where Suvorov was at 14:08.
const sail=sailing(34.45,130.1,'44:00'),{line,form,all,near,log,ways}=sail
// Russians: the four new battleships in the right column, the others in the left. Suvorov takes the head shortly before the fight.
line('SUV ALX BOR ORL',.5,'13:10 23 11; 13:44 0 11; 14:01 23 10; 16:00 23 0',[0,0],'14:08')
line('OSL SIS NVR NAK NIK APR SEN USH',.5,'13:10 23 9; 16:00 23 0',[-.88,2.1],'14:08')
line('OLG AUR DON MNM',.55,'13:10 23 9; 14:40 70 11; 15:25 160 11; 16:20 200 11; 17:05 275 11; 17:40 345 11; 19:35 200L 15',[1.2,7.5],'14:08')
line('URA KAM',.7,'13:10 23 9; 14:40 70 10; 15:20 150 9; 16:20 200 9; 17:00 300 8; 17:30 0 3',[3.4,7.6],'14:08')
line('ZHE IZM',.6,'13:10 23 9; 14:40 75 12; 15:25 160 12; 16:20 205 12; 17:05 275 11; 17:40 350 11; 19:35 200L 15',[2.8,2],'14:08')
line('SVT',0,'13:10 23 9; 14:40 70 11; 15:25 160 11; 16:20 200 11; 17:05 275 11; 17:40 345 11; 20:00 @37.05,129.62; 35:00 0 0',[5.2,9.5],'14:08')
form('SUV ALX BOR ORL OSL SIS NVR NAK NIK APR SEN USH',.5,'14:16 23 10; 14:30 62 10; 14:46 85 9; 14:54 20 5; 15:10 330 3; 16:30 10 2; 19:22 10 0',10)
form('ALX BOR ORL SIS NVR NAK NIK APR SEN USH',.5,'14:52 85 10; 15:02 10 10; 15:20 60 10; 15:35 120 10; 16:10 200 10; 17:00 265 10; 17:35 340 10; 18:20 20 10; 18:32 60R 4; 18:40 10 5; 19:09 10 0',8)
form('OSL',0,'14:44 78 9; 14:47 120 6; 14:54 170 2; 15:12 180 0')
form('BOR ORL SIS NVR NAK NIK APR SEN USH',.5,'16:00 120 10; 16:10 200 10; 17:00 265 10; 17:35 340 10; 18:20 20 10; 18:45 330 10; 19:18 345 8; 19:24 330 9',4)
form('BOR',0,'19:19 335 8; 19:24 0 1')
form('NIK ORL APR SEN USH NVR SIS NAK',.55,'19:30 330 11; 19:50 @36.94,131.87; 34:25 40 0',45)
form('IZM',0,'19:36 330 14; 20:10 @36.92,131.93; 34:25 60 4; 34:31 85 22')
form('NVR',0,'20:25 @34.88,129.98; 25:40 40 4; 26:01 40 0')
form('SIS',0,'20:45 @35.05,129.9; 35:00 0 0')
form('NAK MNM',.8,'20:20 25 10; 21:20 @34.58,129.6; 34:00 180 0',40)
form('DON',0,'19:40 @37.0,130.8; 41:00 @37.42,131.0; 43:42 0 .4')
form('USH',0,'20:20 @36.6,131.6; 41:00 150 9; 41:58 150 0')
// Japanese: Togo crosses ahead from the east and turns back in front of the Russians, ship after ship at the same point.
line('MIK SHI FUJ ASA KAS NIS IZU AZU TOK YAK ASM IWA',.5,'12:50 265 12; 13:40 245 15; 14:02 215 15; 14:05 67L 15; 14:25 80 15; 14:35 105 15; 14:43 140 15; 15:01 125 15; 16:30 125 15',[-2.3,-6.4],'14:08')
form('ASM',0,'14:27 75 10; 14:33 330 6; 14:50 60 12; 15:20 100 14; 15:50 60 14; 16:20 170 15; 17:28 230 15; 18:00 345 15; 19:28 60 14; 20:30 @37.03,131.7; 34:20 90 8; 35:30 180 5')
form('IZU AZU TOK YAK IWA',.5,'14:50 112 15; 15:04 60L 15; 15:18 290L 16; 15:50 110R 15; 16:35 180 15; 17:28 230 15; 18:00 345 17; 19:28 60 14; 20:00 @37.06,131.98; 34:20 100 9; 35:20 180 5',8)
all('MIK SHI FUJ ASA KAS NIS','15:01 140 15; 15:05 310L 15; 15:47 75R 15; 16:10 110 15; 16:35 180 15; 17:28 340L 15; 18:00 315 14; 18:12 350 12; 18:45 330 12; 19:28 60 14')
form('MIK SHI FUJ ASA KAS NIS',.5,'19:40 60 14; 20:00 @37.03,131.85; 34:20 95 9; 35:20 180 5',60)
form('IWA YAK',.6,'36:00 180 6; 38:00 @36.62,131.53; 41:20 150 10; 42:10 60 6',60)
line('KSG CHT OTW NIT',.45,'12:50 250 13; 13:50 215 15; 14:10 195 17; 14:35 130 17; 15:20 90 16',[-5.6,-6],'14:08')
line('NAN TKC AKA TSM',.45,'12:50 250 13; 13:50 215 15; 14:10 195 17; 14:37 130 17; 15:22 90 16',[-7.4,-4.2],'14:08')
// From three o'clock on the light cruisers keep to the south and west of the Russian ones.
'KSG CHT OTW NIT'.split(' ').forEach((c,i)=>near(c,'OLG',[200,196,192,188][i],6.4+i*.35,'14:55',35))
'NAN TKC AKA TSM'.split(' ').forEach((c,i)=>near(c,'OLG',[236,232,228,224][i],6.2+i*.35,'14:55',35))
form('KSG CHT',.45,'19:45 10 14; 20:20 @36.8,131.75; 34:20 70 9; 35:20 60 3',30)
form('OTW NIT',.6,'19:45 350 14; 20:20 @37.02,129.68; 34:50 330 8; 35:10 60 3',30)
form('NAN TKC AKA TSM',.45,'19:45 10 14; 20:20 @36.75,131.95; 34:20 40 8',30)
'NAN TKC AKA TSM'.split(' ').forEach((c,i)=>near(c,'DON',[238,232,226,220][i],3.6+i*.4,'35:30',300))
// Destroyers keep to the far side of the battleships until they are sent in.
line('SIR MUK YUG KAG',.25,'13:20 265 12; 13:40 245 15; 14:04 90R 15; 14:25 80 15; 14:43 130 15; 15:03 330L 14',[-3.6,-9.2],'14:08')
line('ASI MRS ASO SRK',.25,'13:20 265 12; 13:40 245 15; 14:04 90R 15; 14:25 80 15; 14:43 130 15; 15:03 330L 13',[-5,-10.6],'14:08')
form('SIR MUK YUG KAG',.22,'15:20 @34.571,130.215; 15:42 190 22; 15:50 60 20; 16:20 @34.4,130.45; 17:40 340 15; 18:45 330 13; 19:40 @34.77,130.11; 21:10 @34.905,130.185; 21:40 60 18; 23:00 @36.98,131.6; 34:20 100 8; 36:00 @37.2,131.15; 42:30 @37.415,130.99; 43:44 280 20',4)
form('ASI MRS ASO SRK',.22,'15:20 @34.6,130.32; 16:30 @34.56,130.4; 17:40 340 14; 19:40 @34.8,130.0; 25:50 @34.884,129.965; 26:01 40 16; 26:30 @36.98,131.5; 34:20 100 8; 37:00 @37.1,130.9; 43:00 0 4',4)

/** Start of the phase, moment of the scene, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her, ships left out, ships the map shows. */
const plan=[
  ['13:45','13:55',.5,3,'MIK','SUV',3600,'','MIK IWA SUV USH OLG'],
  ['14:02','14:08',.5,3.4,'MIK','SUV',3000,'','MIK IWA SUV USH OLG'],
  ['14:20','14:32',.5,3,'SUV','FUJ',2600,'','MIK IWA SUV USH OLG'],
  ['14:47','15:08',.55,3,'OSL','IWA',2800,'SIR MUK YUG KAG ASI MRS ASO SRK','MIK IZU SUV BOR USH OLG'],
  ['15:30','15:42.5',.5,3,'SUV','SIR',480,'','MIK SUV BOR OLG KSG'],
  ['16:20','17:20',.4,3,'OLG','NAN',2400,'','MIK SUV BOR OLG NAN KSG'],
  ['17:50','18:25',.5,3,'BOR','FUJ',2700,'','MIK BOR USH OLG KSG'],
  ['19:00','19:08',.5,3,'ALX','MIK',4200,'','MIK ALX BOR NAK OLG'],
  ['19:15','19:21',.5,3,'BOR','NIS',3600,'','MIK BOR SUV NIK OLG'],
  ['20:15','21:09',.4,2.6,'NAK','SIR',420,'MNM','NIK NAK SIR MIK'],
  ['25:30','26:01',.4,2.6,'NVR','ASI',420,'','NIK NVR ASI NAK SIS'],
  ['34:00','34:31',.45,3,'NIK','MIK',3400,'','NIK MIK IZU KSG NAN'],
  ['41:15','41:50',.5,3,'USH','IWA',2300,'','USH IWA MIK DON'],
  ['43:20','43:40',0,3,'DON','NAN',1700,'','DON NAN SIR']
]

// CODE|army|class|Name~German|commander|main guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
MIK|0|mikasa|Mikasa|Admiral Tōgō · Capt Ijichi Hikojirō|4|||113||||mikasa
SHI|0|shikishima|Shikishima|Capt Teragaki|4|||||||home
FUJ|0|fuji|Fuji|Capt Matsumoto Kazu|4|||||||fuji
ASA|0|mikasa|Asahi|Capt Nomoto|4|||||||home
KAS|0|kasuga|Kasuga|Capt Katō|3|||||||home
NIS|0|nisshin|Nisshin|Vice-Admiral Misu · Capt Takenouchi|4|||||||nisshin
IZU|0|izumo|Izumo|Vice-Admiral Kamimura · Capt Ijichi Suetaka|4|||||||home
AZU|0|azuma|Azuma|Capt Murakami|4|||||||home
TOK|0|asama|Tokiwa|Capt Yoshimatsu|4|||||||home
YAK|0|yakumo|Yakumo|Capt Matsumoto Arinobu|4|||||||yakumo
ASM|0|asama|Asama|Capt Yashiro|4|||||||asama
IWA|0|izumo|Iwate|Rear-Admiral Shimamura · Capt Kawashima|4|||||||yakumo
KSG|0|chitose|Kasagi|Vice-Admiral Dewa|2|||||||kasagi
CHT|0|chitose|Chitose||2|||||||home
OTW|0|niitaka|Otowa||2|||||||svetlana
NIT|0|niitaka|Niitaka||6|||||||svetlana
NAN|0|naniwa|Naniwa|Rear-Admiral Uryū|2|||||||uryu
TKC|0|naniwa|Takachiho||2|||||||uryu
AKA|0|niitaka|Akashi||2|||||||uryu
TSM|0|niitaka|Tsushima||6|||||||uryu
SIR|0|destroyer|Shiranui||2|||||||boats
MUK|0|destroyer|Murakumo||2|||||||boats
YUG|0|destroyer|Yūgiri||2|||||||boats
KAG|0|destroyer|Kagerō||2|||||||boats
ASI|0|destroyer|Asagiri||2|||||||night
MRS|0|destroyer|Murasame||2|||||||night
ASO|0|destroyer|Asashio||2|||||||night
SRK|0|destroyer|Shirakumo||2|||||||night
SUV|1|borodino|Knyaz Suvorov~Knjas Suworow|Vice-Admiral Rozhestvensky · Capt Ignatius|4|||||||suvorov
ALX|1|borodino|Imperator Aleksandr III~Imperator Alexander III.|Capt Bukhvostov|4|||||||alexander
BOR|1|borodino|Borodino|Capt Serebrennikov|4|||||||borodino
ORL|1|borodino|Oryol~Orjol|Capt Yung|4|||||||given
OSL|1|oslyabya|Oslyabya~Osljabja|Capt Baer|4|||||||oslyabya
SIS|1|sissoi|Sisoi Veliky~Sissoi Weliki|Capt Ozerov|4|||||||sissoi
NVR|1|navarin|Navarin~Nawarin|Capt von Vietinghoff|4|||||||navarin
NAK|1|nakhimov|Admiral Nakhimov~Admiral Nachimow|Capt Rodionov|8|||||||nakhimov
NIK|1|nikolai|Imperator Nikolai I~Imperator Nikolai I.|Rear-Admiral Nebogatov · Capt Smirnov|2|||||||nikolai
APR|1|apraxin|General-Admiral Apraksin~General-Admiral Apraxin|Capt Lishin|3|||||||given
SEN|1|ushakov|Admiral Senyavin~Admiral Senjawin|Capt Grigoryev|4|||||||given
USH|1|ushakov|Admiral Ushakov~Admiral Uschakow|Capt Miklukha|4|||||||ushakov
OLG|1|oleg|Oleg|Rear-Admiral Enkvist|12|18|56|||||manila
AUR|1|aurora|Aurora|Capt Yegoryev|8|||||||aurora
DON|1|donskoi|Dmitri Donskoi|Capt Lebedev|6|||||||donskoi
MNM|1|monomakh|Vladimir Monomakh~Wladimir Monomach|Capt Popov|5|||||||monomakh
SVT|1|svetlana|Svetlana~Swetlana|Capt Shein|6|||||||shein
ZHE|1|izumrud|Zhemchug~Schemtschug||6|||||||manila
IZM|1|izumrud|Izumrud~Isumrud|Capt von Fersen|6|||||||izumrud
URA|1|steamer|Ural|Capt Istomin|2|||||||ural
KAM|1|kamchatka|Kamchatka~Kamtschatka||6|||||||kamchatka
`
const fates={
  home:['Stays in the line to the end','Bleibt bis zuletzt in der Linie'],
  mikasa:['Leads the line and is hit more than 40 times, more than any other Japanese ship','Führt die Linie und wird über 40-mal getroffen, öfter als jedes andere japanische Schiff'],
  fuji:['A hit sets charges in the after barbette on fire. A burst water pipe puts it out. Her shell hits Borodino last','Ein Treffer setzt Kartuschen in der hinteren Barbette in Brand. Ein geplatztes Wasserrohr löscht ihn. Ihre Granate trifft zuletzt die Borodino'],
  nisshin:['Last ship of the division, and the first one after it has turned round','Letztes Schiff der Division und nach deren Kehrtwendung das erste'],
  asama:['A hit at 14:27 damages her rudder. She falls out and joins the line again later','Ein Treffer um 14:27 beschädigt ihr Ruder. Sie schert aus und schließt später wieder auf'],
  yakumo:['Sinks the Admiral Ushakov on 28 May and picks up more than 300 of her men','Versenkt am 28. Mai die Admiral Uschakow und rettet über 300 ihrer Männer'],
  kasagi:['Hit below the waterline by the Russian cruisers and led to Aburaya Bay','Von den russischen Kreuzern unter der Wasserlinie getroffen und in die Aburaya-Bucht gebracht'],
  svetlana:['Sinks the Svetlana off the Korean coast on 28 May','Versenkt am 28. Mai die Swetlana vor der koreanischen Küste'],
  uryu:['Fights the Russian cruisers, and the Dmitri Donskoi on the second evening','Kämpft gegen die russischen Kreuzer und am zweiten Abend gegen die Dmitri Donskoi'],
  boats:['Attacks the Knyaz Suvorov by day and the retreating ships after dark','Greift bei Tag die Knjas Suworow an und nach Einbruch der Dunkelheit die abziehenden Schiffe'],
  night:['Attacks in the afternoon and again at two in the night, when the Navarin sinks','Greift am Nachmittag an und noch einmal nachts um zwei, als die Nawarin sinkt'],
  suvorov:['On fire and without a rudder from half past two. A destroyer takes off the wounded admiral. Sunk by torpedoes at 19:20 with all who stayed on board','Seit halb drei in Flammen und ohne Ruder. Ein Zerstörer holt den verwundeten Admiral ab. Um 19:20 von Torpedos versenkt, mit allen, die an Bord blieben'],
  alexander:['Leads after the flagship drops out. Capsizes at 19:07. Four men are saved','Führt nach dem Ausfall des Flaggschiffs. Kentert um 19:07. Vier Mann werden gerettet'],
  borodino:['Leads the fleet for most of the afternoon. Capsizes at 19:23. One man is saved','Führt die Flotte fast den ganzen Nachmittag. Kentert um 19:23. Ein Mann wird gerettet'],
  given:['Surrenders south of Takeshima on 28 May and serves in the Japanese navy','Ergibt sich am 28. Mai südlich von Takeshima und dient danach in der japanischen Marine'],
  oslyabya:['Hit at the bow on the waterline and sunk at 15:10','Am Bug in der Wasserlinie getroffen und um 15:10 gesunken'],
  sissoi:['Torpedoed in the night, sinks on the morning of 28 May north-east of Tsushima','Nachts torpediert, sinkt am Morgen des 28. Mai nordöstlich von Tsushima'],
  navarin:['Hit by torpedoes at about 02:00 and sunk. Three men are saved','Gegen 02:00 von Torpedos getroffen und gesunken. Drei Mann werden gerettet'],
  nakhimov:['Torpedoed in the bow after dark, sinks off the east coast of Tsushima in the morning','Nach Einbruch der Dunkelheit am Bug torpediert, sinkt am Morgen vor der Ostküste von Tsushima'],
  nikolai:['Rear-Admiral Nebogatov hauls down his flag to spare 2,000 men a hopeless fight. A Russian court sentences him to death, and the Tsar commutes it to prison','Konteradmiral Nebogatow streicht die Flagge, um 2.000 Mann einen aussichtslosen Kampf zu ersparen. Ein russisches Gericht verurteilt ihn zum Tode, der Zar wandelt das Urteil in Haft um'],
  ushakov:['Called upon to surrender, opens fire. Sunk after six in the evening of 28 May. Captain Miklukha is lost with her','Zur Übergabe aufgefordert, eröffnet sie das Feuer. Am 28. Mai nach sechs Uhr abends versenkt. Kapitän Miklucha geht mit ihr unter'],
  manila:['Breaks away to the south-west at night and reaches Manila, where the Americans disarm her','Bricht nachts nach Südwesten durch und erreicht Manila, wo die Amerikaner sie entwaffnen'],
  aurora:['Her captain is killed. Reaches Manila. In 1917 she gives the signal shot of the October Revolution, and is a museum in Saint Petersburg today','Ihr Kommandant fällt. Erreicht Manila. 1917 gibt sie den Signalschuss zur Oktoberrevolution, heute ist sie ein Museum in Sankt Petersburg'],
  donskoi:['Takes in men of the Oslyabya, fights six cruisers on the evening of 28 May and is sunk off Ulleungdo by her own crew the next morning','Nimmt Männer der Osljabja auf, kämpft am Abend des 28. Mai gegen sechs Kreuzer und wird am nächsten Morgen vor Ulleungdo von der eigenen Besatzung versenkt'],
  monomakh:['Torpedoed in the night, sinks off Tsushima on the morning of 28 May','Nachts torpediert, sinkt am Morgen des 28. Mai vor Tsushima'],
  shein:['Fights two cruisers with her last shells and sinks on 28 May. Captain Shein goes down with her','Kämpft mit den letzten Granaten gegen zwei Kreuzer und sinkt am 28. Mai. Kapitän Schein geht mit ihr unter'],
  izumrud:['Runs through the ring at full speed. Strands on the Siberian coast and is blown up by her crew','Bricht mit voller Fahrt durch den Ring. Strandet an der sibirischen Küste und wird von der Besatzung gesprengt'],
  ural:['Armed liner. Given up by her crew and sunk by the Japanese battleships at 17:40','Bewaffneter Passagierdampfer. Von der Besatzung aufgegeben und um 17:40 von den japanischen Linienschiffen versenkt'],
  kamchatka:['Repair ship. Stays beside the burning flagship and sinks at 19:10','Werkstattschiff. Bleibt neben dem brennenden Flaggschiff und sinkt um 19:10']
}

export default steamBattle({
  id:'tsushima',title:['Battle of Tsushima','Seeschlacht bei Tsushima'],colours:['#a81f2d','#2b3a4d'],commands:['Admiral Tōgō','Vice-Admiral Rozhestvensky'],
  plan,chart:{metres:290,height:1420,west:128.9,north:37.7,near:70},sail,
  armies:[['Japanese','Japaner'],['Russians','Russen']],
  phases:[
    [['27 May 13:45','27. Mai 13:45'],['After 18,000 miles','Nach 18.000 Seemeilen'],['The Russian Baltic Fleet has sailed for seven months, round Africa and through the Indian Ocean, to reach Vladivostok. Since before dawn Japanese scouts have reported every move by wireless. At 13:55 Mikasa hoists a signal: the fate of the Empire depends on this battle, let every man do his utmost.','Die russische Ostseeflotte war sieben Monate unterwegs, um Afrika herum und durch den Indischen Ozean, um Wladiwostok zu erreichen. Seit vor Tagesanbruch melden japanische Aufklärer jede Bewegung über Funk. Um 13:55 setzt die Mikasa ein Signal: Das Schicksal des Reiches hängt von dieser Schlacht ab, jeder Mann tue sein Äußerstes.']],
    ['14:02',['Tōgō’s turn','Tōgōs Wendung'],['Tōgō is on the wrong side and runs towards the enemy. At 14:05, eight kilometres away, he turns back to the east. Every ship turns at the same point, and for a quarter of an hour the Russians could aim at that point. They open fire at 14:08. But the Japanese get round and now steam faster ahead of the Russian line.','Tōgō steht auf der falschen Seite und läuft dem Feind entgegen. Um 14:05, acht Kilometer entfernt, dreht er zurück nach Osten. Jedes Schiff wendet am selben Punkt, und eine Viertelstunde lang könnten die Russen auf diesen Punkt zielen. Um 14:08 eröffnen sie das Feuer. Doch die Japaner kommen herum und laufen nun schneller vor die Spitze der russischen Linie.']],
    ['14:20',['Fire on the leading ships','Feuer auf die Spitze'],['The Japanese aim at the two flagships, Knyaz Suvorov and Oslyabya. Their thin-walled shells burst on touching anything and set paint, boats and coal on fire. “It seemed impossible even to count the number of projectiles striking us”, writes Captain Semenov on board Suvorov. Of the Japanese ships only Asama falls out.','Die Japaner zielen auf die beiden Flaggschiffe Knjas Suworow und Osljabja. Ihre dünnwandigen Granaten bersten bei jeder Berührung und setzen Farbe, Boote und Kohle in Brand. Es schien unmöglich, die einschlagenden Geschosse auch nur zu zählen, schreibt Kapitän Semjonow an Bord der Suworow. Von den Japanern schert nur die Asama aus.']],
    ['14:47',['Oslyabya goes down','Die Osljabja sinkt'],['By a quarter to three the battle is decided, says Tōgō’s report. Suvorov has lost her rudder. Oslyabya, torn open at the bow, lies over and sinks at 15:10. The others turn north to slip past behind the Japanese. Tōgō’s ships turn about together, and Nisshin, last in the line, now leads.','Um Viertel vor drei ist die Schlacht entschieden, sagt Tōgōs Bericht. Die Suworow hat ihr Ruder verloren. Die Osljabja, am Bug aufgerissen, legt sich über und sinkt um 15:10. Die übrigen drehen nach Norden, um hinter den Japanern durchzuschlüpfen. Tōgōs Schiffe machen gemeinsam kehrt, und die Nisshin, eben noch letzte, führt.']],
    ['15:30',['The burning flagship','Das brennende Flaggschiff'],['Suvorov drifts between the fleets without masts and funnels, a cloud of smoke over her, and still fires a few guns. Destroyers attack her twice. A Russian destroyer comes alongside and takes off Rozhestvensky, who is badly wounded and hardly conscious. His officers stay on board.','Die Suworow treibt ohne Masten und Schornsteine zwischen den Flotten, eine Rauchwolke über sich, und feuert noch aus einzelnen Geschützen. Zerstörer greifen sie zweimal an. Ein russischer Zerstörer kommt längsseits und holt Roschestwenski, der schwer verwundet und kaum bei Bewusstsein ist. Seine Offiziere bleiben an Bord.']],
    ['16:20',['The cruisers','Die Kreuzer'],['Fog and smoke hide the battleships from each other. In the south Dewa and Uryū have gone round the Russian rear and fight the cruisers that protect the transports. Oleg and Aurora hold them off. Kasagi and Naniwa are hit. The transports crowd together, and the armed liner Ural is given up.','Nebel und Rauch verbergen die Linienschiffe voreinander. Im Süden haben Dewa und Uryū das russische Ende umgangen und kämpfen mit den Kreuzern, die die Transporter schützen. Oleg und Aurora halten sie auf Abstand. Kasagi und Naniwa werden getroffen. Die Transporter drängen sich zusammen, der bewaffnete Passagierdampfer Ural wird aufgegeben.']],
    ['17:50',['The second meeting','Das zweite Treffen'],['At about six Tōgō finds the Russian battleships again, heading north in the low sun. Borodino leads. Nobody aboard the fleet knows for certain who commands. For over an hour both lines fire at each other on parallel courses at six kilometres.','Gegen sechs findet Tōgō die russischen Linienschiffe wieder, auf Nordkurs in der tiefen Sonne. Die Borodino führt. Niemand in der Flotte weiß sicher, wer befiehlt. Über eine Stunde feuern beide Linien auf parallelen Kursen und sechs Kilometern Abstand.']],
    ['19:00',['Imperator Aleksandr III','Imperator Alexander III.'],['Aleksandr III has been burning for hours and falls out of the line once more. At 19:07 she rolls over close to Nakhimov and lies keel up for a while. Of more than 800 men four are saved. A few minutes later the repair ship Kamchatka sinks beside the flagship.','Die Alexander III. brennt seit Stunden und schert noch einmal aus. Um 19:07 rollt sie dicht bei der Nachimow über und treibt eine Weile kieloben. Von mehr als 800 Mann werden vier gerettet. Wenige Minuten später sinkt neben dem Flaggschiff das Werkstattschiff Kamtschatka.']],
    ['19:15',['Suvorov and Borodino','Suworow und Borodino'],['The sun is setting. At 19:20 torpedo boats sink Suvorov. At 19:23 one of the last shells from Fuji sets off ammunition in Borodino. She capsizes and sinks. One sailor lives. Tōgō breaks off and leaves the night to his destroyers and torpedo boats.','Die Sonne geht unter. Um 19:20 versenken Torpedoboote die Suworow. Um 19:23 bringt eine der letzten Granaten der Fuji Munition in der Borodino zur Explosion. Sie kentert und sinkt. Ein Matrose überlebt. Tōgō bricht ab und überlässt die Nacht seinen Zerstörern und Torpedobooten.']],
    ['20:15',['Torpedoes in the dark','Torpedos im Dunkeln'],['The sea is still rough when more than fifty destroyers and torpedo boats come from all sides, some as close as a few hundred metres. Ships that switch on their searchlights show themselves. Nakhimov, Sisoi Veliky and Monomakh are hit. Three Japanese torpedo boats are lost. Enkvist turns south-west with three cruisers.','Die See geht noch hoch, als über fünfzig Zerstörer und Torpedoboote von allen Seiten kommen, manche bis auf wenige hundert Meter. Wer seine Scheinwerfer einschaltet, verrät sich. Nachimow, Sissoi Weliki und Monomach werden getroffen. Drei japanische Torpedoboote gehen verloren. Enkwist dreht mit drei Kreuzern nach Südwesten ab.']],
    [['28 May 01:30','28. Mai 01:30'],['Navarin','Nawarin'],['The old Navarin has fallen behind, low in the water. At about two o’clock Suzuki’s destroyers find her off Tsushima. Two torpedoes hit on each side, says Tōgō’s report, and she sinks at once. Of more than 600 men three are found alive.','Die alte Nawarin ist zurückgefallen und liegt tief im Wasser. Gegen zwei Uhr finden Suzukis Zerstörer sie vor Tsushima. Auf jeder Seite treffen zwei Torpedos, sagt Tōgōs Bericht, und sie sinkt sofort. Von über 600 Mann werden drei lebend gefunden.']],
    ['10:00',['Nebogatov surrenders','Nebogatow ergibt sich'],['In the morning Nebogatov has five ships left. South of Takeshima 27 Japanese ships close in from all sides, out of range of his old guns. At about half past ten he hoists the signal of surrender. Only Izumrud runs through the gap at full speed.','Am Morgen hat Nebogatow noch fünf Schiffe. Südlich von Takeshima schließen ihn 27 japanische Schiffe von allen Seiten ein, außer Reichweite seiner alten Geschütze. Gegen halb elf setzt er das Zeichen der Übergabe. Nur die Isumrud bricht mit voller Fahrt durch die Lücke.']],
    ['17:15',['Ushakov refuses','Die Uschakow lehnt ab'],['The small coast defence ship Admiral Ushakov could not keep up. In the afternoon she runs into Tōgō’s fleet. Iwate and Yakumo signal that Nebogatov has surrendered. Captain Miklukha answers with his guns, which do not reach. Half an hour later his crew opens the valves.','Das kleine Küstenpanzerschiff Admiral Uschakow konnte nicht mithalten. Am Nachmittag läuft es Tōgōs Flotte in die Arme. Iwate und Yakumo signalisieren, dass Nebogatow sich ergeben hat. Kapitän Miklucha antwortet mit seinen Geschützen, die nicht weit genug reichen. Eine halbe Stunde später öffnet die Besatzung die Ventile.']],
    ['19:20',['The last fight','Das letzte Gefecht'],['Dmitri Donskoi, a cruiser of 1883, has survivors of Oslyabya on board. In the evening Uryū’s cruisers and destroyers catch her off Ulleungdo. She fights until dark, and at dawn her crew lands and sinks her. Of 38 Russian ships three reach Vladivostok. Peace follows in September, and for the first time in modern history an Asian power has beaten a European one at sea.','Die Dmitri Donskoi, ein Kreuzer von 1883, hat Überlebende der Osljabja an Bord. Am Abend stellen Uryūs Kreuzer und Zerstörer sie vor Ulleungdo. Sie kämpft, bis es dunkel ist, am Morgen geht die Besatzung an Land und versenkt sie. Von 38 russischen Schiffen erreichen drei Wladiwostok. Im September folgt der Frieden. Zum ersten Mal in der Neuzeit hat eine asiatische Macht eine europäische zur See besiegt.']]
  ],
  ships,fates,types:{Battleship:'mikasa shikishima fuji borodino oslyabya sissoi navarin nikolai','Destroyer or torpedo boat':'destroyer'},
  burning:{SUV:['14:24','19:22'],OSL:['14:30','15:11'],ALX:['14:55','19:08'],BOR:['18:32','19:24'],URA:['17:24','17:45'],KAM:['18:20','19:12'],ORL:['18:10','20:30'],SIS:['15:20','18:00'],USH:['41:42','42:10'],DON:['43:25','44:00']},
  sinking:{OSL:[3.45,3.95,-150,-12],ALX:[7.35,7.9,165,-4],BOR:[8.4,8.93,150,-8],SUV:[8.3,8.8,120,8],URA:[5.65,5.95,60,6],KAM:[7.45,7.95,70,-8],NVR:[10.42,10.95,100,-14],USH:[12.55,12.96,140,6]},
  gone:{OSL:3.95,ALX:7.9,BOR:8.93,SUV:8.8,URA:5.95,KAM:7.95,NVR:10.95,USH:12.96,SIS:'35:06',NAK:'34:00',MNM:'34:30',SVT:'35:06',OLG:'21:36',AUR:'21:36',ZHE:'21:36',IZM:'35:30'},
  fire:[
    ['14:08','14:47','SUV-MIK ALX-MIK BOR-MIK ORL-SHI OSL-MIK NIK-NIS SIS-KAS APR-NIS SEN-NIS'],
    ['14:10.5','14:47','MIK-SUV SHI-OSL FUJ-OSL ASA-SUV KAS-OSL NIS-SUV'],['14:14','14:47','IZU-OSL AZU-OSL TOK-SIS YAK-SUV IWA-NIK'],['14:16','14:27','ASM-NIK NIK-ASM'],
    ['14:47','15:10','IZU-OSL IWA-OSL YAK-SIS TOK-ORL MIK-ALX FUJ-ALX NIS-BOR ALX-MIK BOR-MIK ORL-FUJ NIK-IWA SIS-IWA'],
    ['15:12','15:30','NIS-BOR MIK-ALX IZU-BOR IWA-ORL BOR-NIS ORL-IZU'],['15:36','15:50','SUV-SIR SUV-MUK SIR-SUV'],['15:32','16:20','MIK-SUV SHI-SUV'],
    ['16:00','17:34','KSG-OLG CHT-AUR OTW-DON NIT-MNM OLG-NAN AUR-TKC DON-AKA MNM-KSG'],['15:10','17:34','NAN-OLG TKC-AUR AKA-URA TSM-KAM OLG-KSG'],['17:35','17:42','MIK-URA'],
    ['18:06','19:06','MIK-BOR SHI-BOR FUJ-BOR ASA-ORL KAS-ALX NIS-ORL BOR-MIK ORL-NIS ALX-FUJ NIK-KAS APR-NIS'],['18:50','19:18','IZU-NAK IWA-SEN SEN-IZU'],
    ['19:07','19:24','MIK-BOR FUJ-BOR NIS-ORL SHI-BOR ORL-MIK BOR-SHI NIK-NIS'],
    ['20:55','21:20','NAK-SIR NAK-MUK MNM-YUG'],['25:55','26:01','NVR-ASI NVR-MRS'],['34:27','34:31','MIK-NIK KAS-NIK'],['33:50','35:04','OTW-SVT NIT-SVT SVT-OTW'],
    ['41:30','41:58','IWA-USH YAK-USH USH-IWA'],['42:50','44:00','NAN-DON TKC-DON AKA-DON TSM-DON DON-NAN']
  ],
  fights:[
    ['14:02','14:47',[34.48,130.1],['Tōgō’s turn','Tōgōs Wendung'],'MIK SHI FUJ ASA KAS NIS IZU AZU TOK YAK ASM IWA SUV ALX BOR ORL OSL SIS NVR NAK NIK APR SEN USH'],
    ['14:47','16:20',[34.55,130.22],['Fight in the mist','Kampf im Nebel'],'MIK SHI FUJ ASA KAS NIS IZU AZU TOK YAK IWA SUV ALX BOR ORL OSL SIS NVR NAK NIK SIR MUK YUG KAG'],
    ['15:10','17:50',[34.35,130.3],['Cruiser action','Kreuzergefecht'],'KSG CHT OTW NIT NAN TKC AKA TSM OLG AUR DON MNM SVT URA KAM ZHE IZM'],
    ['17:50','19:28',[34.6,130.2],['Parallel fight at dusk','Parallelgefecht in der Dämmerung'],'MIK SHI FUJ ASA KAS NIS IZU AZU TOK YAK IWA ALX BOR ORL NIK APR SEN SIS NVR NAK'],
    ['20:15','26:10',[34.88,130.05],['Torpedo attacks','Torpedoangriffe'],'SIR MUK YUG KAG ASI MRS ASO SRK NVR NAK SIS MNM'],
    ['34:00','35:00',[36.94,131.87],['Surrender','Übergabe'],'MIK SHI FUJ ASA KAS NIS IZU AZU TOK YAK ASM IWA NAN TKC AKA TSM KSG CHT NIK ORL APR SEN IZM'],
    ['41:15','42:10',[36.5,131.65],['Admiral Ushakov','Admiral Uschakow'],'IWA YAK USH'],
    ['42:30','44:00',[37.4,130.98],['Off Ulleungdo','Vor Ulleungdo'],'NAN TKC AKA TSM SIR MUK YUG KAG DON']
  ],
  sea:{
    ensigns:['japan','russian'],nations:[0,3],wind:225,swell:235,touch:[],
    beams:[['21:03','21:20','NAK-SIR']],
    sky:[[0,64,232,.6,1.5,.3],[1,62,238,.62,1.6,.32],[3,55,254,.68,1.5,.42],[4,46,264,.72,1.4,.5],[5,28,277,.72,1.3,.5],[6,17,284,.6,1.1,.4],[6.99,10,290,.58,1,.4],[7,5,295,.55,.95,.4],[7.99,3,297,.55,.9,.4],[8,1.5,298,.55,.9,.42],[8.99,-1,300,.6,.9,.45],[9,-13,320,.7,.8,.45],[10.99,-14,10,.7,.6,.45],[11,64,115,.35,.4,.2],[11.99,66,125,.35,.4,.2],[12,20,282,.4,.4,.25],[12.99,14,286,.4,.4,.25],[13,.5,298,.5,.35,.3]],
    shots:[[0,'MIK',260,35,8],[.99,'MIK',330,75,9],[1,'MIK',330,130,8],[1.5,'SHI',420,175,10],[1.99,'FUJ',360,215,9],[2,'SUV',300,120,8],[2.5,'SUV',330,150,9],[2.99,'OSL',340,150,8],[3,'OSL',330,160,8],[3.94,'OSL',300,175,8],[3.99,'BOR',420,190,9],[4,'SUV',330,60,8],[4.99,'SUV',300,110,9],
      [5,'OLG',300,300,8],[5.6,'AUR',300,320,8],[5.99,'OLG',420,340,10],[6,'BOR',340,130,8],[6.5,'ORL',340,150,8],[6.99,'NIK',420,160,10],[7,'ALX',330,150,8],[7.89,'ALX',280,175,8],[7.99,'NAK',400,180,9],[8,'BOR',340,130,8],[8.92,'BOR',330,155,9],[8.99,'ORL',400,155,9],[9,'NAK',300,210,8],[9.99,'NAK',250,240,9],[10,'NVR',280,130,8],[10.9,'NVR',250,150,8],[10.99,'ASI',240,170,9],
      [11,'NIK',360,150,8],[11.5,'ORL',420,190,10],[11.99,'NIK',620,230,14],[12,'USH',260,100,8],[12.95,'USH',280,135,9],[12.99,'IWA',420,140,9],[13,'DON',300,200,8]],
    views:[['MIK'],['SHI'],['IZU'],['NIS'],['AZU'],['SUV'],['ALX'],['BOR'],['OSL'],['NVR'],['NAK'],['NIK'],['AUR'],['DON'],['IZM'],['SIR']]
  },
  strengthNote:['Heavy guns, or the main guns of smaller ships.','Schwere Geschütze, bei kleineren Schiffen die Hauptgeschütze.'],
  totals:[[['Japanese','Japaner'],['4 battleships, 8 armoured cruisers, 15 further cruisers, 21 destroyers and over 40 torpedo boats','4 Linienschiffe, 8 Panzerkreuzer, 15 weitere Kreuzer, 21 Zerstörer und über 40 Torpedoboote'],['116 killed and 538 wounded in Tōgō’s report. 3 torpedo boats lost','116 Tote und 538 Verwundete in Tōgōs Bericht. 3 Torpedoboote verloren']],
    [['Russians','Russen'],['8 battleships, 3 coast defence ships, 9 cruisers, 9 destroyers and 9 auxiliaries','8 Linienschiffe, 3 Küstenpanzerschiffe, 9 Kreuzer, 9 Zerstörer und 9 Hilfsschiffe'],['About 5,000 killed and 6,000 captured. Every battleship sunk or taken','Etwa 5.000 Tote und 6.000 Gefangene. Alle Linienschiffe versenkt oder erbeutet']]],
  notes:[
    ['Times are Japanese and follow the detailed report of Admiral Tōgō. Russian clocks were about eighteen minutes slow by comparison, and accounts of the sinkings differ by up to twenty minutes.','Die Zeiten sind japanische und folgen dem ausführlichen Bericht des Admirals Tōgō. Russische Uhren gingen im Vergleich rund achtzehn Minuten nach, und die Angaben zu den Untergängen weichen um bis zu zwanzig Minuten voneinander ab.'],
    ['The map shows 47 of about 130 ships. Known are the turns, some distances and the places of the sinkings. The ways between them are reconstructed, above all in the afternoon mist and at night.','Die Karte zeigt 47 von rund 130 Schiffen. Bekannt sind die Wendungen, einige Entfernungen und die Orte der Untergänge. Die Wege dazwischen sind rekonstruiert, vor allem im Nebel des Nachmittags und in der Nacht.'],
    ['In the 3D view each phase is a scene of about three minutes. Speeds and distances within a fleet are true. The two fleets, five to eight kilometres apart, are brought closer together.','In der 3D-Ansicht ist jede Phase eine Szene von etwa drei Minuten. Geschwindigkeiten und Abstände innerhalb einer Flotte sind echt. Die beiden Flotten, fünf bis acht Kilometer voneinander entfernt, sind näher zusammengerückt.'],
    ['Models follow published lengths, beams and the layout of guns, funnels and masts. Small fittings are typical forms. Similar cruisers and destroyers share a model. The Russians were painted black with yellow funnels, the Japanese dark grey.','Die Modelle folgen veröffentlichten Längen, Breiten und der Anordnung von Geschützen, Schornsteinen und Masten. Kleine Teile sind typische Formen. Ähnliche Kreuzer und Zerstörer teilen sich ein Modell. Die Russen waren schwarz gestrichen mit gelben Schornsteinen, die Japaner dunkelgrau.']
  ],
  links:[['The naval battles of the Russo-Japanese War: Admiral Tōgō’s reports (1905)','https://archive.org/details/navalbattlesofru00togorich'],['Semenov, The Battle of Tsu-shima (1906)','https://archive.org/details/battleoftsushima027406mbp']]
})
