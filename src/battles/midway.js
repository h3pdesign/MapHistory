import {sailing,steamBattle} from './sailing.js'

// Midway, 4 to 7 June 1942, local time, twelve hours behind Greenwich. The clock runs on past midnight: 61:36 is 13:36 on 6 June.
const sail=sailing(30.5,-178.5,'77:20'),{line,form,all,beside,near,ways,place}=sail,rad=Math.PI/180
/** Ships on a circle around another one: code, degrees from the bow, kilometres. */
const ring=(lead,list,from,mix)=>{for(const item of list.split(', ')){const [code,deg,far]=item.split(' ');beside(code,lead,Math.cos(deg*rad)*far,Math.sin(deg*rad)*far,from,mix)}}
// The middle of the Japanese force, later of the ships around the Hiryū
line('KDB',0,'4:00 140 20; 4:50 @30.2,-179.66; 7:00 135 28; 7:16 @29.98,-179.5; 9:00 @30,-179.36; 9:24 40 29; 9:34 @30.36,-179.1; 10:18 30 27; 10:30 @30.85,-178.6; 12:05 @31.05,-178.1; 14:56 @31.45,-178.8; 16:52 120 24; 17:06 300 22; 19:00 @31.46,-179.39; 24:00 300 1',place(31.11,-180.79))
beside('AKA','KDB',0,0)
beside('KAG','KDB',-2.6,.5)
beside('HIR','KDB',.4,-3.2)
beside('SOR','KDB',-2.4,-3)
ring('KDB','HRN 80 5.5, KIR 130 6.5, TON 40 5, CHI -60 6.8, NAG 0 4.6, NOW 175 1.1, ARA 25 1.5, HAG 162 3.9, MAI 175 4.2, ISO -140 5.6, HMK -118 4.9, KZG -88 4.6, YUG -100 2, MAK -30 4.4, URA -10 6.2, TAN 60 7')
// The carriers draw apart as they dodge the attacks of the morning
beside('SOR','KDB',2.2,2.2,'8:20',50);beside('KAG','KDB',-2.6,1.2,'8:20',50);beside('HIR','KDB',7,-1,'8:20',50)
ring('KDB','HMK 62 4.4, ISO 28 3, KZG 8 8.4, YUG -14 6.4, MAK -20 8.6, URA 14 11','8:20',50)
all('SOR','9:26 120R 30; 9:33 40L 30; 9:44 40 29')
all('KAG','10:20.5 100R 27; 10:23.6 20L 20; 10:27 20 6; 10:32 20 1; 11:20 20 0')
all('AKA','10:23.8 330L 29; 10:26 20R 20; 10:34 20 5; 10:42 20 .5; 11:20 20 0')
all('SOR','10:24 80R 29; 10:26.4 20L 18; 10:31 20 4; 10:40 20 .5; 11:20 20 0')
near('NOW','AKA',250,.9,'10:36',30);near('ARA','AKA',60,1.1,'10:36',30);near('HAG','KAG',300,1,'10:40',30);near('MAI','KAG',130,1.1,'10:40',30);near('HMK','SOR',90,.9,'10:36',30);near('ISO','SOR',265,1.1,'10:36',30)
beside('HIR','KDB',0,0,'10:40',60)
ring('KDB','HRN 120 4.2, KIR -120 4.2, TON 60 5, CHI -60 5, NAG 0 5, KZG 25 1.8, YUG -25 1.8, MAK 155 1.8, URA -155 1.8, TAN 180 3','10:40',60)
all('HIR','16:59.4 60L 29; 17:02.6 330L 27; 17:06 300 22; 19:15 300 .5')
// Task Force 16 with Enterprise and Hornet, Task Force 17 with Yorktown
line('T16',0,'4:00 @31.2,-176.9; 6:55 120 26; 8:10 @31,-177.25; 11:30 90 20; 13:00 @31.05,-176.7; 16:00 @31.02,-176.05; 19:00 90 4; 20:00 90 .05',place(31.4,-176.55))
beside('ENT','T16',0,-1.6);beside('HOR','T16',-.4,1.6)
ring('T16','NHP -60 3.4, PEN -100 3.4, VIN 60 3.4, MIN 100 3.4, ATL 180 2.6, BAL -25 4, BEN 25 4, MON -150 3.8, PHE 0 3')
line('YOR',0,'4:00 250 17; 7:00 @31.4,-176.95; 8:34 130 25; 9:10 @31,-176.72; 12:00 225 30; 12:06.8 160L 30; 12:09 230R 29; 12:12 225 18; 12:22 225 0; 13:36 90 6; 14:20 90 17; 14:39.8 60L 19; 14:42.4 90R 18; 14:44.6 90 6; 14:52 90 0; 37:00 @30.62,-176.6; 55:00 90 .3; 77:00 90 0',place(31.56,-176.3))
line('T17',0,'4:00 250 17; 7:00 @31.4,-176.95; 8:34 130 25; 9:10 @31,-176.72; 12:00 225 28; 12:14 225 14; 12:22 225 0; 13:36 90 6; 14:20 90 17; 14:46 90 5; 14:52 90 0; 37:00 @30.62,-176.6; 55:00 90 .3; 77:00 90 0',place(31.56,-176.3))
ring('T17','PRT 60 1.85, AST -60 1.85, MOR -20 2.75, HAM 20 2.75, RUS 120 2.75, AND 180 2.75, HUG -120 2.75')
ring('T17','MOR 22 1.85, AST 60 1.85, HAM 90 1.85, HUG 125 1.85, VIN 158 1.85, AND 187 1.85, RUS 238 1.85, PEN 262 1.85, BEN 290 1.85, PRT 320 1.85, BAL 352 1.85','12:30',80)
beside('HAM','YOR',.01,.0225,'50:00',60)
ring('YOR','HUG 20 1.8, MON 95 2, BEN 170 1.7, BAL 250 1.9','50:00',90)
for(const code of ['KDB','T16','T17'])delete ways[code]
const plan=[
  ['4:28','4:31',.5,3,'AKA','','','','AKA KAG HIR SOR'],
  ['7:02','7:05',.5,3,'ENT','','','','ENT HOR YOR'],
  ['7:09','7:12',.5,3,'AKA','','','','AKA KAG HIR SOR'],
  ['9:26','9:30',.5,3,'SOR','','','','AKA KAG HIR SOR'],
  ['10:20','10:23.4',.5,3,'KAG','','','','AKA KAG HIR SOR'],
  ['10:25','10:26.4',.5,3,'AKA','','','','AKA KAG HIR SOR'],
  ['12:04','12:08',.5,3,'YOR','','','','YOR AST PRT'],
  ['14:37','14:42',.5,3,'YOR','','','','YOR AST PRT'],
  ['16:57','17:01.5',.5,3,'HIR','','','','HIR HRN CHI'],
  ['19:06','19:12',.5,3,'SOR','','','','AKA KAG SOR HIR'],
  ['61:30','61:37',.5,3,'YOR','','','','YOR HUG BAL'],
  ['76:50','77:00',.5,3,'YOR','','','','YOR HUG BAL'],
  ['77:06','77:10',0,3,'BAL','','','','HUG BAL BEN']
]

// CODE|army|class|Name~German|commander|main guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
AKA|0|akagi|Akagi|Vice Admiral Nagumo · Captain Aoki Taijirō|6|267||||||akagi
KAG|0|kaga|Kaga|Captain Okada Jisaku|10|811||||||kaga
SOR|0|soryu|Sōryū|Captain Yanagimoto Ryūsaku||711||||||soryu
HIR|0|hiryu|Hiryū|Rear Admiral Yamaguchi · Captain Kaku Tomeo||392||||||hiryu
HRN|0|kirishima|Haruna||8|||||||
KIR|0|kirishima|Kirishima||8|||||||
TON|0|tone|Tone|Rear Admiral Abe Hiroaki|8|||||||tone
CHI|0|tone|Chikuma||8|||||||
NAG|0|nagara|Nagara|Rear Admiral Kimura Susumu|7|||||||nagara
NOW|0|kagero|Nowaki|||||||||
ARA|0|kagero|Arashi|||||||||arashi
HAG|0|kagero|Hagikaze|||||||||
MAI|0|kagero|Maikaze|||||||||
KZG|0|kagero|Kazagumo|||||||||
YUG|0|kagero|Yūgumo|||||||||
MAK|0|kagero|Makigumo|||||||||makigumo
URA|0|kagero|Urakaze|||||||||
ISO|0|kagero|Isokaze|||||||||
TAN|0|kagero|Tanikaze|||||||||
HMK|0|kagero|Hamakaze|||||||||
YOR|1|yorktown|Yorktown|Rear Admiral Fletcher · Capt E. Buckmaster||||||||yorktown
ENT|1|yorktown|Enterprise|Rear Admiral Spruance · Capt G. D. Murray||||||||enterprise
HOR|1|yorktown|Hornet|Capt M. A. Mitscher||||||||hornet
AST|1|astoria|Astoria||9|||||||astoria
PRT|1|portland|Portland||9|||||||
NHP|1|northampton|Northampton||9|||||||
PEN|1|pensacola|Pensacola||10|||||||
VIN|1|astoria|Vincennes||9|||||||
MIN|1|astoria|Minneapolis||9|||||||
ATL|1|atlanta|Atlanta|||||||||
HAM|1|sims|Hammann|Cdr A. E. True||81||||||hammann
AND|1|sims|Anderson|||||||||
HUG|1|sims|Hughes|||||||||hughes
MOR|1|sims|Morris|||||||||
RUS|1|sims|Russell|||||||||
BAL|1|benham|Balch|||||||||
BEN|1|benham|Benham|||||||||
MON|1|benham|Monaghan|||||||||
PHE|1|porter|Phelps|||||||||
`
const fates={
  akagi:['Nagumo’s flagship. One bomb among the armed and fuelled planes is enough. Her own destroyers sink her at 05:00 on 5 June','Nagumos Flaggschiff. Eine einzige Bombe zwischen den bewaffneten und betankten Flugzeugen genügt. Die eigenen Zerstörer versenken sie am 5. Juni um 5:00'],
  kaga:['Hit by at least four bombs. One kills almost everybody on the bridge. She sinks at about 19:25','Von mindestens vier Bomben getroffen. Eine tötet fast alle auf der Brücke. Sie sinkt gegen 19:25'],
  soryu:['Three hits along the flight deck, abandoned within half an hour. Captain Yanagimoto stays on board. She sinks at about 19:15','Drei Treffer entlang des Flugdecks, nach einer halben Stunde aufgegeben. Kapitän Yanagimoto bleibt an Bord. Sie sinkt gegen 19:15'],
  hiryu:['The last of the four. Her planes put the Yorktown out of action, then four bombs hit her. Yamaguchi and Kaku go down with her on the morning of 5 June','Der letzte der vier Träger. Seine Flugzeuge setzen die Yorktown außer Gefecht, dann treffen ihn vier Bomben. Yamaguchi und Kaku gehen am Morgen des 5. Juni mit ihm unter'],
  tone:['Her seaplane No. 4 finds the American ships, half an hour late off the catapult','Ihr Wasserflugzeug Nr. 4 entdeckt die amerikanischen Schiffe, es war eine halbe Stunde zu spät gestartet'],
  nagara:['Takes Nagumo on board after the Akagi is lost','Nimmt Nagumo auf, nachdem die Akagi verloren ist'],
  arashi:['Stays behind to hunt the submarine Nautilus. Her wake shows the Enterprise’s dive bombers the way','Bleibt zurück, um das U-Boot Nautilus zu jagen. Ihr Kielwasser weist den Sturzkampfbombern der Enterprise den Weg'],
  makigumo:['Torpedoes the burning Hiryū on 5 June','Torpediert am 5. Juni die brennende Hiryū'],
  yorktown:['Repaired in three days at Pearl Harbor after the Coral Sea. Hit by three bombs and four torpedoes, she sinks on 7 June','Nach der Schlacht im Korallenmeer in Pearl Harbor in drei Tagen geflickt. Von drei Bomben und vier Torpedos getroffen, sinkt sie am 7. Juni'],
  enterprise:['Spruance’s flagship. Her dive bombers hit Kaga, Akagi and Hiryū','Spruances Flaggschiff. Ihre Sturzkampfbomber treffen Kaga, Akagi und Hiryū'],
  hornet:['Loses all fifteen planes of Torpedo Squadron 8. Her dive bombers do not find the enemy in the morning','Verliert alle fünfzehn Flugzeuge der Torpedostaffel 8. Ihre Sturzkampfbomber finden den Gegner am Vormittag nicht'],
  astoria:['Fletcher shifts his flag to her when the Yorktown stops','Fletcher setzt seine Flagge auf ihr, als die Yorktown liegen bleibt'],
  hammann:['Lies alongside the Yorktown to give her power when a torpedo breaks her back. She sinks in four minutes','Liegt längsseits der Yorktown und versorgt sie mit Strom, als ein Torpedo ihr den Kiel bricht. Sie sinkt in vier Minuten'],
  hughes:['Guards the empty Yorktown through the night of 4 June','Bewacht die verlassene Yorktown in der Nacht zum 5. Juni']
}

export default steamBattle({
  id:'midway',title:['Battle of Midway','Schlacht um Midway'],colours:['#a33a2c','#2d5f8f'],commands:['Vice Admiral Nagumo','Rear Admirals Fletcher and Spruance'],
  plan,chart:{metres:420,height:1060,west:-180.95,north:31.95,near:34},sail,
  armies:[['Japanese','Japaner'],['Americans','Amerikaner']],
  phases:[
    [['4 June 1942 04:30','4. Juni 1942 4:30'],['Take-off against Midway','Start gegen Midway'],['Nagumo’s four carriers are 240 miles north-west of the American islands of Midway. In the dark 108 planes take off to prepare the landing. The Japanese do not know that their code has been read. Three American carriers lie in wait north-east of Midway.','Nagumos vier Träger stehen 240 Seemeilen nordwestlich der amerikanischen Midwayinseln. Im Dunkeln starten 108 Flugzeuge, um die Landung vorzubereiten. Die Japaner wissen nicht, dass ihr Funkschlüssel gelesen wird. Drei amerikanische Träger liegen nordöstlich von Midway auf der Lauer.']],
    ['7:02',['The Americans launch','Die Amerikaner starten'],['A flying boat has found the Japanese carriers at 05:34. Spruance does not wait to come closer. From 07:00 Enterprise and Hornet turn into the light wind and launch everything they have. It takes over an hour, and the squadrons lose touch with one another on the way.','Um 5:34 hat ein Flugboot die japanischen Träger entdeckt. Spruance wartet nicht, bis er näher heran ist. Ab 7:00 drehen Enterprise und Hornet in den schwachen Wind und starten alles, was sie haben. Es dauert mehr als eine Stunde, und die Staffeln verlieren sich unterwegs aus den Augen.']],
    ['7:09',['Torpedo planes from Midway','Torpedoflugzeuge von Midway'],['Six Avengers and four B-26 bombers from Midway attack without fighters. Seven of the ten are shot down, no torpedo hits. The attack convinces Nagumo that Midway must be bombed again. At 07:15 he orders his reserve planes to change from torpedoes to bombs. At 07:28 a seaplane reports American ships, and the work is turned round once more.','Sechs Avenger und vier B-26-Bomber von Midway greifen ohne Jäger an. Sieben der zehn werden abgeschossen, kein Torpedo trifft. Der Angriff überzeugt Nagumo, dass Midway noch einmal bombardiert werden muss. Um 7:15 lässt er seine Reserveflugzeuge von Torpedos auf Bomben umrüsten. Um 7:28 meldet ein Wasserflugzeug amerikanische Schiffe, und die Arbeit beginnt von vorn.']],
    ['9:26',['Torpedo Squadron 8','Torpedostaffel 8'],['The fifteen old Devastators of the Hornet arrive first, alone and without fighters. The Zeros shoot down all of them. Of thirty men only Ensign George Gay lives. He watches the battle from the water, hidden under a seat cushion. The planes of the Enterprise follow and lose ten of fourteen. No torpedo hits.','Die fünfzehn veralteten Devastator der Hornet kommen zuerst, allein und ohne Jagdschutz. Die Zeros schießen alle ab. Von dreißig Männern überlebt nur Fähnrich George Gay. Er sieht die Schlacht vom Wasser aus, unter einem Sitzkissen versteckt. Die Flugzeuge der Enterprise folgen und verlieren zehn von vierzehn. Kein Torpedo trifft.']],
    ['10:20',['The dive bombers','Die Sturzkampfbomber'],['The Zeros are still low, chasing the torpedo planes of the Yorktown. Nobody sees the Dauntless dive bombers of the Enterprise high above. At 10:22 they dive on the Kaga. Four bombs hit. In her hangars stand fuelled planes, with bombs and torpedoes lying beside them.','Die Zeros fliegen noch tief und jagen die Torpedoflugzeuge der Yorktown. Niemand sieht die Dauntless-Sturzkampfbomber der Enterprise hoch oben. Um 10:22 stürzen sie sich auf die Kaga. Vier Bomben treffen. In ihren Hangars stehen betankte Flugzeuge, Bomben und Torpedos liegen daneben.']],
    ['10:25',['Akagi and Sōryū','Akagi und Sōryū'],['Lieutenant Best sees that everyone is diving on the Kaga and takes two other planes to the Akagi. One of their three bombs hits, and her own weapons do the rest. In the same minutes the Yorktown’s squadron puts three bombs into the Sōryū. In about five minutes Japan loses three of its best carriers.','Oberleutnant Best sieht, dass alle auf die Kaga stürzen, und fliegt mit zwei weiteren Maschinen zur Akagi. Eine ihrer drei Bomben trifft, den Rest tun die eigenen Waffen an Bord. In denselben Minuten trifft die Staffel der Yorktown die Sōryū mit drei Bomben. In etwa fünf Minuten verliert Japan drei seiner besten Träger.']],
    ['12:04',['Hiryū strikes back','Die Hiryū schlägt zurück'],['Eighteen dive bombers of the Hiryū follow the returning Americans to the Yorktown. Fighters and guns bring down thirteen of them, but three bombs hit. Smoke pours from her funnel and she stops. Her crew works so fast that she makes 19 knots again two hours later.','Achtzehn Sturzkampfbomber der Hiryū folgen den heimkehrenden Amerikanern zur Yorktown. Jäger und Geschütze holen dreizehn von ihnen herunter, doch drei Bomben treffen. Rauch quillt aus dem Schornstein, und sie bleibt liegen. Die Besatzung arbeitet so schnell, dass sie zwei Stunden später wieder 19 Knoten läuft.']],
    ['14:37',['Two torpedoes','Zwei Torpedos'],['Ten torpedo planes find a carrier without a fire on board and take her for another one. It is the Yorktown again. They come in low from several sides. Two torpedoes tear open her port side. She loses all power and leans over by 23 degrees. At 15:00 Captain Buckmaster gives the order to leave the ship.','Zehn Torpedoflugzeuge finden einen Träger, auf dem es nicht brennt, und halten ihn für einen anderen. Es ist wieder die Yorktown. Sie greifen im Tiefflug von mehreren Seiten an. Zwei Torpedos reißen die Backbordseite auf. Der Strom fällt aus, das Schiff neigt sich um 23 Grad. Um 15:00 gibt Kapitän Buckmaster den Befehl, das Schiff zu verlassen.']],
    ['16:57',['The fourth carrier','Der vierte Träger'],['A scout has found the Hiryū. Twenty-four dive bombers from the Enterprise, some of them left over from the Yorktown, come out of the sun. Four bombs hit the forward flight deck and throw the elevator against the island. The last Japanese carrier burns too.','Ein Aufklärer hat die Hiryū entdeckt. Vierundzwanzig Sturzkampfbomber der Enterprise, darunter Maschinen der Yorktown, kommen aus der Sonne. Vier Bomben treffen das vordere Flugdeck und schleudern den Aufzug gegen die Insel. Auch der letzte japanische Träger brennt.']],
    ['19:06',['Sōryū and Kaga sink','Sōryū und Kaga sinken'],['After sunset the Sōryū goes down, then the Kaga. Destroyers have taken off the survivors. The Akagi and the Hiryū burn through the night and are sunk by their own destroyers in the morning. Yamamoto calls off the landing on Midway at 02:55.','Nach Sonnenuntergang versinkt die Sōryū, dann die Kaga. Zerstörer haben die Überlebenden aufgenommen. Akagi und Hiryū brennen die Nacht hindurch und werden am Morgen von eigenen Zerstörern versenkt. Um 2:55 bläst Yamamoto die Landung auf Midway ab.']],
    [['6 June 1942 13:30','6. Juni 1942 13:30'],['The submarine','Das U-Boot'],['The Yorktown still floats. A salvage party is on board and a tug pulls her slowly home. The destroyer Hammann lies alongside. At 13:36 the submarine I-168 fires four torpedoes through the screen. One breaks the Hammann in two, two hit the Yorktown. Far to the west American planes sink the heavy cruiser Mikuma on the same day.','Die Yorktown schwimmt noch. Ein Bergungstrupp ist an Bord, ein Schlepper zieht sie langsam heimwärts. Der Zerstörer Hammann liegt längsseits. Um 13:36 schießt das U-Boot I-168 vier Torpedos durch die Sicherung. Einer bricht die Hammann entzwei, zwei treffen die Yorktown. Weit im Westen versenken amerikanische Flugzeuge am selben Tag den Schweren Kreuzer Mikuma.']],
    [['7 June 1942 04:50','7. Juni 1942 4:50'],['The Yorktown goes down','Die Yorktown sinkt'],['At dawn the men on the destroyers see that the list is growing. They stand with bared heads as the Yorktown rolls over to port and sinks at about 05:00 in water more than 5,000 metres deep. In 1998 Robert Ballard finds her upright on the sea floor.','In der Morgendämmerung sehen die Männer auf den Zerstörern, dass die Schlagseite wächst. Sie stehen mit entblößtem Kopf, als die Yorktown gegen 5:00 nach Backbord kentert und in mehr als 5000 Metern Tiefe versinkt. 1998 findet Robert Ballard sie aufrecht auf dem Meeresgrund.']],
    [['7 June 1942 05:06','7. Juni 1942 5:06'],['Outcome','Ausgang'],['Japan has lost four fleet carriers, a heavy cruiser, 248 carrier planes and more than 3,000 men, the United States one carrier, one destroyer, about 150 planes and 307 men. Japan can no longer choose where to attack. Two months later the Americans land on Guadalcanal.','Japan hat vier Flottenträger, einen Schweren Kreuzer, 248 Trägerflugzeuge und mehr als 3000 Männer verloren, die Vereinigten Staaten einen Träger, einen Zerstörer, rund 150 Flugzeuge und 307 Männer. Japan kann nicht länger bestimmen, wo angegriffen wird. Zwei Monate später landen die Amerikaner auf Guadalcanal.']]
  ],
  ships,fates,
  types:{'Aircraft carrier':'akagi kaga soryu hiryu yorktown',Battleship:'kirishima',Cruiser:'tone nagara astoria portland northampton pensacola atlanta','Destroyer or torpedo boat':'kagero sims benham porter'},
  burning:{KAG:[4.33,10],SOR:[5.3,9.7],AKA:[5.52,10],HIR:[8.3,10],YOR:[6.36,6.99],HAM:[10.5,10.8]},
  sinking:{SOR:[9.4,9.95,12,-24],HAM:[10.5,10.95,14,14],YOR:[11.2,11.95,-88,3]},
  gone:{SOR:9.99,...Object.fromEntries('HRN KIR TON CHI NAG NOW ARA HAG MAI KZG YUG MAK URA ISO TAN HMK'.split(' ').map(code=>[code,9.98])),KAG:'19:25',AKA:'29:00',HIR:'33:10',HAM:10.99,YOR:11.99,ENT:9.98,HOR:9.98,NHP:9.98,MIN:9.98,ATL:9.98,PHE:9.98,AST:9.98,PRT:9.98,VIN:9.98,PEN:9.98},
  fire:[],
  fights:[
    ['7:05','7:15',[30.16,-179.6],['Attack from Midway','Angriff von Midway'],'AKA HIR'],
    ['9:26','10:15',[30.05,-179.3],['The torpedo squadrons are shot down','Die Torpedostaffeln werden abgeschossen'],'SOR KAG'],
    ['10:20','10:30',[30.4,-179.05],['Dive bombers hit three carriers','Sturzkampfbomber treffen drei Träger'],'KAG AKA SOR'],
    ['12:04','12:14',[30.95,-176.75],['Hiryū’s dive bombers','Sturzkampfbomber der Hiryū'],'YOR'],
    ['14:37','14:46',[30.85,-176.75],['Hiryū’s torpedo planes','Torpedoflugzeuge der Hiryū'],'YOR'],
    ['16:57','17:08',[31.45,-178.8],['Attack on the Hiryū','Angriff auf die Hiryū'],'HIR'],
    ['61:34','61:42',[30.62,-176.6],['I-168 fires four torpedoes','I-168 schießt vier Torpedos'],'YOR HAM']
  ],
  sea:{
    ensigns:['japan','usa48'],nations:[0,3],wind:135,swell:90,oil:true,touch:['YOR-HAM'],
    planes:[
      [0,1,'zero*9','launch','AKA','',{at:14,every:9,deck:52}],[0,1,'val*14','parked','AKA','',{deck:-16}],
      [0,1,'zero*9','launch','KAG','',{at:20,every:9,deck:48}],[0,1,'val*12','parked','KAG','',{deck:-18}],
      [0,1,'kate*14','launch','SOR','',{at:10,every:11,deck:40}],[0,1,'kate*14','launch','HIR','',{at:16,every:11,deck:40}],
      [1,2,'sbd*14','launch','ENT','',{at:12,every:11,deck:34}],[1,2,'tbd*8','parked','ENT','',{deck:-66}],
      [1,2,'sbd*14','launch','HOR','',{at:18,every:11,deck:34}],[1,2,'tbd*8','parked','HOR','',{deck:-66}],[1,2,'f4f*6','patrol','ENT','',{high:420,wide:900}],
      [2,3,'b26*4','torpedo','','AKA',{at:62,from:150,apart:120,speed:92,down:[[1,9],[3,16]]}],[2,3,'zero*4','chase','','',{at:55}],
      [2,3,'tbf*6','torpedo','','HIR',{at:84,from:120,down:[[0,22],[1,9],[2,30],[4,14],[5,4]]}],[2,3,'zero*6','chase','','',{at:80}],
      [3,4,'tbd*15','torpedo','','SOR',{at:76,from:100,apart:80,down:[[0,20],[1,12],[2,16],[3,9],[4,24],[5,6],[6,3],[7,5],[8,-8],[9,2],[10,11],[11,14],[12,18],[13,7],[14,22]]}],[3,4,'zero*12','chase','','',{at:74}],
      [4,5,'sbd*22','dive','','KAG',{at:62,every:4.6,from:225,hits:[2,5,8,11]}],[4,5,'zero*6','patrol','AKA','',{high:90,wide:1500}],
      [5,6,'sbd*13','dive','','SOR',{at:24,every:6.5,from:140,hits:[1,4,7]}],[5,6,'sbd*3','dive','','AKA',{at:82,every:4.5,from:230,hits:[1]}],[5,6,'zero*6','patrol','AKA','',{high:120,wide:1300}],
      [6,7,'val*18','dive','','YOR',{at:48,every:4.8,from:270,hits:[3,7,11],down:[[0,20],[1,12],[2,30],[4,16],[6,24],[8,10],[9,34],[12,20],[13,28],[15,14],[16,24]]}],[6,7,'f4f*8','chase','','',{at:44}],
      [7,8,'kate*5','torpedo','','YOR',{at:66,from:5,apart:130,hits:[2,3],down:[[0,11],[4,-6]]}],[7,8,'kate*5','torpedo','','YOR',{at:78,from:250,apart:130,down:[[1,14],[2,24],[3,6]]}],[7,8,'f4f*5','chase','','',{at:74}],
      [8,9,'sbd*24','dive','','HIR',{at:46,every:4.8,from:255,hits:[5,8,10,13],down:[[2,14],[17,-3],[21,18]]}],[8,9,'zero*6','chase','','',{at:42}]
    ],
    sky:[[0,-4.5,60,.45,.7,.24],[1,26,74,.4,.9,.14],[2,27,75,.45,.9,.14],[3,56,90,.45,.9,.12],[4,67,102,.4,.9,.12],[5,68,104,.4,.9,.12],[6,83,190,.35,.9,.12],[7,51,271,.35,.9,.12],[8,22,287,.4,.9,.14],[9,-4,301,.45,.6,.2],[10,65,258,.3,.9,.1],[11,-.5,63,.4,.6,.16],[12,1.5,65,.4,.6,.16]],
    shots:[[0,'AKA',300,250,11],[.5,'AKA',290,205,10],[.99,'AKA',310,170,11],[1,'ENT',330,60,12],[1.99,'ENT',330,20,11],[2,'AKA',420,130,7],[2.4,'AKA',400,115,6],[2.99,'AKA',480,80,8],[3,'SOR',2300,287,1.6],[3.34,'SOR',2050,284,1.8],[3.5,'SOR',1100,275,4],[3.68,'SOR',600,262,6],[3.99,'SOR',560,235,7],[4,'KAG',470,10,6],[4.5,'KAG',450,340,7],[4.99,'KAG',520,310,9],[5,'SOR',430,200,7],[5.42,'SOR',480,225,8],[5.62,'AKA',430,250,7],[5.99,'AKA',460,300,9],
      [6,'YOR',430,300,6],[6.5,'YOR',420,330,7],[6.99,'YOR',470,360,9],[7,'YOR',980,195,5],[7.42,'YOR',760,200,5],[7.7,'YOR',470,190,6],[7.99,'YOR',430,215,8],[8,'HIR',460,250,6],[8.5,'HIR',450,220,7],[8.99,'HIR',520,190,9],[9,'SOR',400,290,7],[9.99,'SOR',430,320,9],[10,'YOR',360,340,10],[10.99,'YOR',380,315,11],[11,'YOR',400,60,8],[11.99,'YOR',430,30,9],[12,'BAL',330,300,9]],
    views:[['AKA'],['KAG'],['SOR'],['HIR'],['YOR'],['ENT']]
  },
  strengthNote:['Main guns are given for ships of 14 cm and more.','Hauptgeschütze ab 14 cm sind angegeben.'],
  totals:[[['Japanese','Japaner'],['4 aircraft carriers with 234 planes, 2 battleships, 2 heavy cruisers, 1 light cruiser, 12 destroyers in the carrier force','4 Flugzeugträger mit 234 Flugzeugen, 2 Schlachtschiffe, 2 Schwere Kreuzer, 1 Leichter Kreuzer, 12 Zerstörer im Trägerverband'],['4 aircraft carriers and 1 heavy cruiser sunk, 248 planes lost, more than 3,000 killed','4 Flugzeugträger und 1 Schwerer Kreuzer versenkt, 248 Flugzeuge verloren, mehr als 3000 Tote']],
    [['Americans','Amerikaner'],['3 aircraft carriers with 227 planes, 7 heavy cruisers, 1 light cruiser, 14 destroyers, and 110 planes on Midway','3 Flugzeugträger mit 227 Flugzeugen, 7 Schwere Kreuzer, 1 Leichter Kreuzer, 14 Zerstörer, dazu 110 Flugzeuge auf Midway'],['1 aircraft carrier and 1 destroyer sunk, about 150 planes lost, 307 killed','1 Flugzeugträger und 1 Zerstörer versenkt, rund 150 Flugzeuge verloren, 307 Tote']]],
  notes:[
    ['Times, courses and the rings of escorts around the Yorktown follow the analysis of the U.S. Naval War College of 1948, which used the reports of both sides. Positions differ by up to 40 kilometres between reports. The places of the escorts of the Japanese carriers and the ways between known positions are approximate.','Zeiten, Kurse und die Geleitringe um die Yorktown folgen der Untersuchung des U.S. Naval War College von 1948, die Berichte beider Seiten nutzte. Positionen weichen je nach Bericht bis zu 40 Kilometer voneinander ab. Die Plätze der Begleitschiffe der japanischen Träger und die Wege zwischen bekannten Positionen sind ungefähr.'],
    ['In the 3D view each phase is a scene of three minutes at true speed and true distances. Planes are drawn 1.4 times their size so that they can be seen. Their numbers follow the reports where the scene has room, their ways are reconstructed. That the Avengers aimed at the Hiryū, the B-26s at the Akagi and Torpedo Squadron 8 at the Sōryū is the most likely reading.','In der 3D-Ansicht ist jede Phase eine Szene von drei Minuten in echter Geschwindigkeit und mit echten Abständen. Flugzeuge sind 1,4-mal so groß gezeichnet, damit man sie sieht. Ihre Zahl folgt den Berichten, soweit die Szene Platz hat, ihre Wege sind rekonstruiert. Dass die Avenger die Hiryū, die B-26 die Akagi und die Torpedostaffel 8 die Sōryū angriffen, ist die wahrscheinlichste Deutung.'],
    ['Not shown are the Japanese main fleet and landing force, six cruisers and destroyers of Task Force 16, the tug Vireo, the destroyer Gwin and the submarines. Ships that leave towards the west or east disappear after 4 June. Models follow published measures, small fittings are typical forms.','Nicht dargestellt sind die japanische Hauptflotte und die Landungsflotte, sechs Kreuzer und Zerstörer der Task Force 16, der Schlepper Vireo, der Zerstörer Gwin und die U-Boote. Schiffe, die nach Westen oder Osten ablaufen, verschwinden nach dem 4. Juni. Die Modelle folgen veröffentlichten Maßen, kleine Teile sind typische Formen.']
  ],
  links:[['U.S. Naval War College: The Battle of Midway, 1948','https://archive.org/details/battleofmidwayin00bate'],['Naval History and Heritage Command: Midway Overview','https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-006/h-006-1.html'],['Kido Butai: casualties by ship','https://lkn-law.com/world-war-ii/special-units/kido-butai-first-air-fleet-midway-record/']]
})
