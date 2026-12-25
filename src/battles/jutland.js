import {seaBattle} from './build.js'
import {tracks,min,place} from './jutland-tracks.js'
import {through,headingOf} from './sailing.js'

// Times are Greenwich Mean Time. Each phase is a stretch of the map and a scene of a few minutes in the 3D view.
// Start of the phase; then the moment of the scene, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her,
// and small ships left out because their reconstructed way runs through another ship once the fleets are drawn together.
const plan=[
  ['14:20','14:28',.35,3,'GAL','ELB',3000],
  ['15:46','15:50',.4,3,'PRI','DER',2600,'VTN VTS'],
  ['15:58','16:02',.5,3,'IND','VDT',2500],
  ['16:20','16:26',.5,3,'QMA','DER',2500],
  ['16:38','16:43',.5,3.4,'SOU','KON',3000,'TUR FAL YAR BKH GLO GAL PHA ICT COR'],
  ['17:00','17:10',.4,3,'WAR','KON',2600,'DUB NOT'],
  ['17:52','17:58',.5,3,'INV','WIE',2100,'ACA'],
  ['18:15','18:17',.5,3.4,'KGV','KON',8000],
  ['18:19','18:20',.4,2.6,'DEF','LUT',2900,'BPR BRO ARD SOU'],
  ['18:30','18:34',.45,3,'INV','DER',3000,'STU HBG MUN VIV STT CLI ELB'],
  ['19:10','19:15',.5,3.4,'DER','COL',3300,'LUT MUN FRA VIV'],
  ['20:18','20:25',.4,3,'LIO','DER',2700],
  ['22:28','22:34',.5,2.4,'SOU','FRA',900],
  ['23:26','23:31',.5,2.2,'TIP','WES',850],
  ['00:04','00:10',.4,2.2,'BPR','THR',900],
  ['02:04','02:10',.4,2.4,'OST','POM',1500],
  ['03:30','03:30',0,2,'WES','','','SOU BIR NOT DUB']
]
const knots=plan.flatMap(([from,moment,part],k)=>part?[[k,min(from)],[k+part,min(moment)]]:[[k,min(from)]])
const minute=through(knots.map(k=>k[0]),knots.map(k=>k[1])),end=plan.length-1
/** Phase of a time of day. */
const at=clock=>{const want=min(clock);let a=0,b=end;for(let i=0;i<40;i++){const m=(a+b)/2;minute(m)<want?a=m:b=m}return Math.round(b*1e4)/1e4}

const metres=245,corner=place(58.02,3.6),height=1417,ways=tracks(),chart=([x,y])=>[(x-corner[0])*1000/metres,(y-corner[1])*1000/metres]
const paths=Object.fromEntries(Object.entries(ways).map(([code,way])=>[code,Array.from({length:end*25+1},(_,i)=>{const t=i/25,m=minute(t),[x,y]=chart(way(m));return [t,x,y,headingOf(way,m)].map(v=>Math.round(v*1e3)/1e3)})]))

// What the map shows: in every phase the part of the chart round these ships, as centre and width.
const watched=['GAL LIO BAR LUT ELB','LIO IND LUT VDT BAR','LIO IND LUT VDT BAR','LIO NZL LUT VDT BAR MAL','LIO BAR LUT KON SOU','LIO MAL LUT KON OSF','INV LIO KGV MAR BAR KON OSF LUT','KGV AGI INV LUT KON OSF WAR','KGV AGI WAR DEF LUT KON OSF','KGV AGI INV LUT KON FDG','KGV AGI LIO KON WES DER','LIO KGV DER POM IDU','SOU FRA KGV WES SHL MAR','TIP WES SHL BPR AGI','BPR WES SHL ARD AGI','WES SHL FAU POM VDT','WES SHL REG']
const frames=watched.flatMap((codes,k)=>(k===end?[k]:[k+.1,k+.6]).map(t=>{
  const near=codes.split(' ').map(code=>chart(ways[code](minute(t)))),[xs,ys]=[0,1].map(c=>near.map(p=>p[c])),mid=a=>(Math.min(...a)+Math.max(...a))/2,wide=a=>Math.max(...a)-Math.min(...a)
  return [t,mid(xs),mid(ys),Math.max(90,wide(xs)+40,wide(ys)*1.35+45)]
}))

// CODE|army|class|Name~German|commander|main guns|killed|wounded|other|||look|fate
const ships=`
KGV|0|kgv|HMS King George V|Vice-Admiral Jerram · Capt Field|10|||||||scapa
AJX|0|kgv|HMS Ajax|Capt Baird|10|||||||scapa
CEN|0|kgv|HMS Centurion|Capt Culme-Seymour|10|||||||scapa
ERI|0|erin|HMS Erin|Capt Stanley|10|||||||scapa
ORI|0|orion|HMS Orion|Rear-Admiral Leveson · Capt Backhouse|10|||||||scapa
MON|0|orion|HMS Monarch|Capt Borrett|10|||||||scapa
CON|0|orion|HMS Conqueror|Capt Tothill|10|||||||scapa
THU|0|orion|HMS Thunderer|Capt Fergusson|10|||||||scapa
IDU|0|duke|HMS Iron Duke|Admiral Jellicoe · Capt Dreyer|10|||||||scapa
ROK|0|revenge|HMS Royal Oak|Capt Maclachlan|8|||||||scapa
SUP|0|belle|HMS Superb|Rear-Admiral Duff · Capt Hyde-Parker|10|||||||scapa
CAN|0|canada|HMS Canada|Capt Nicholson|10|||||||scapa
BEN|0|duke|HMS Benbow|Vice-Admiral Sturdee · Capt Parker|10|||||||scapa
BEL|0|belle|HMS Bellerophon|Capt Bruen|10|||||||scapa
TEM|0|belle|HMS Temeraire|Capt Underhill|10|||||||scapa
VAN|0|vincent|HMS Vanguard|Capt Dick|10|||||||scapa
COL|0|colossus|HMS Colossus|Rear-Admiral Gaunt · Capt Pound|10|0|5|||||colossus
CWD|0|vincent|HMS Collingwood|Capt Ley|10|||||||collingwood
NEP|0|colossus|HMS Neptune|Capt Bernard|10|||||||scapa
STV|0|vincent|HMS St Vincent|Capt Fisher|10|||||||scapa
MAR|0|duke|HMS Marlborough|Vice-Admiral Burney · Capt Ross|10|2|0|||||marlborough
REV|0|revenge|HMS Revenge|Capt Kiddle|8|||||||scapa
HER|0|colossus|HMS Hercules|Capt Clinton-Baker|10|||||||scapa
AGI|0|agincourt|HMS Agincourt|Capt Doughty|14|||||||scapa
BAR|0|elizabeth|HMS Barham|Rear-Admiral Evan-Thomas · Capt Craig|8|26|37|||||scapa
VAL|0|elizabeth|HMS Valiant|Capt Woollcombe|8|0|1|||||scapa
WAR|0|elizabeth|HMS Warspite|Capt Phillpotts|8|14|16|||||warspite
MAL|0|elizabeth|HMS Malaya|Capt Boyle|8|63|33|||||scapa
LIO|0|lion|HMS Lion|Vice-Admiral Beatty · Capt Chatfield|8|99|44|||||lion
PRI|0|lion|HMS Princess Royal|Rear-Admiral Brock · Capt Cowan|8|22|78|||||rosyth
QMA|0|mary|HMS Queen Mary|Capt Prowse|8|1266|7|||||mary
TIG|0|tiger|HMS Tiger|Capt Pelly|8|24|37|||||rosyth
NZL|0|indefatigable|HMS New Zealand|Rear-Admiral Pakenham · Capt Green|8|||||||rosyth
IND|0|indefatigable|HMS Indefatigable|Capt Sowerby|8|1017|0|||||indefatigable
INV|0|invincible|HMS Invincible|Rear-Admiral Hood · Capt Cay|8|1026|0|||||invincible
IFX|0|invincible|HMS Inflexible|Capt Heaton-Ellis|8|||||||rosyth
IDM|0|invincible|HMS Indomitable|Capt Kennedy|8|||||||rosyth
DEF|0|minotaur|HMS Defence|Rear-Admiral Arbuthnot · Capt Ellis|4|903|0|||||defence
WAO|0|warrior|HMS Warrior|Capt Molteno|6|71|27|||||warrior
DOE|0|edinburgh|HMS Duke of Edinburgh|Capt Blackett|6|||||||scapa
BPR|0|edinburgh|HMS Black Prince|Capt Bonham|6|857|0|||||prince
MIN|0|minotaur|HMS Minotaur|Rear-Admiral Heath · Capt D’Aeth|4|||||||scapa
HAM|0|hampshire|HMS Hampshire|Capt Savill|4|||||||hampshire
COC|0|warrior|HMS Cochrane|Capt Leatham|6|||||||scapa
SHA|0|minotaur|HMS Shannon|Capt Dumaresq|4|||||||scapa
GAL|0|arethusa|HMS Galatea|Commodore Alexander-Sinclair|2|||||||galatea
PHA|0|arethusa|HMS Phaeton|Capt Cameron|2|||||||rosyth
ICT|0|arethusa|HMS Inconstant|Capt Thesiger|2|||||||rosyth
COR|0|caroline|HMS Cordelia|Capt Beamish|2|||||||rosyth
SOU|0|town|HMS Southampton|Commodore Goodenough|8|35|41|||||southampton
BIR|0|town|HMS Birmingham|Capt Duff|9|||||||rosyth
NOT|0|town|HMS Nottingham|Capt Miller|9|||||||rosyth
DUB|0|town|HMS Dublin|Capt Scott|8|3|24|||||rosyth
FAL|0|town|HMS Falmouth|Rear-Admiral Napier · Capt Edwards|8|||||||rosyth
YAR|0|town|HMS Yarmouth|Capt Pratt|8|||||||rosyth
BKH|0|town|HMS Birkenhead|Capt Reeves|10|||||||rosyth
GLO|0|town|HMS Gloucester|Capt Blunt|2|||||||rosyth
CHE|0|town|HMS Chester|Capt Lawson|10|35|42|||||chester
CBY|0|calliope|HMS Canterbury|Capt Royds|2|||||||scapa
CLI|0|calliope|HMS Calliope|Commodore Le Mesurier|2|10|9|||||scapa
CTC|0|calliope|HMS Constance|Capt Townsend|2|||||||scapa
COM|0|caroline|HMS Comus|Capt Hotham|2|||||||scapa
CAR|0|caroline|HMS Caroline|Capt Crooke|2|||||||scapa
ROY|0|arethusa|HMS Royalist|Capt Meade|2|||||||scapa
CST|0|calliope|HMS Castor|Commodore Hawksley|2|13|23|||||scapa
TIP|0|leader|HMS Tipperary|Capt Wintour|6|185|2|||||tipperary
BRO|0|leader|HMS Broke|Commander Allen|6|47|36|||||broke
SPI|0|acasta|HMS Spitfire|Lieutenant-Commander Trelawny|3|6|19|||||spitfire
SPA|0|acasta|HMS Sparrowhawk|Lieutenant-Commander Hopkins|3|6|0|||||sparrowhawk
ARD|0|acasta|HMS Ardent|Lieutenant-Commander Marsden|3|78|2|||||ardent
FOR|0|acasta|HMS Fortune|Lieutenant-Commander Terry|3|67|1|||||fortune
SHK|0|acasta|HMS Shark|Commander Jones|3|86|2|||||shark
ACA|0|acasta|HMS Acasta|Lieutenant-Commander Barron|3|6|1|||||acasta
NTR|0|mclass|HMS Nestor|Commander Bingham|3|6|0|||||nestor
NMD|0|mclass|HMS Nomad|Lieutenant-Commander Whitfield|3|8|0|||||nestor
PET|0|mclass|HMS Petard|Lieutenant-Commander Thomson|3|9|6|||||rosyth
OSW|0|mclass|HMS Onslow|Lieutenant-Commander Tovey|3|2|3|||||onslow
TUR|0|mclass|HMS Turbulent|Lieutenant-Commander Stuart|3|90|0|||||turbulent
FAU|0|leader|HMS Faulknor|Capt Stirling|6|||||||scapa
OBE|0|mclass|HMS Obedient|Commander Campbell|3|||||||scapa
OST|0|mclass|HMS Onslaught|Lieutenant-Commander Onslow|3|5|2|||||onslaught
EGD|0|engadine|HMS Engadine|Lieutenant-Commander Robinson||||||||engadine
LUT|1|derfflinger|SMS Lützow|Vice-Admiral Hipper · Capt Harder|8|111|54|||||lutzow
DER|1|derfflinger|SMS Derfflinger|Capt Hartog|8|154|26|||||derfflinger
SEY|1|seydlitz|SMS Seydlitz|Capt von Egidy|10|98|50|||||seydlitz
MOL|1|moltke|SMS Moltke|Capt von Karpf|10|17|22|||||moltke
VDT|1|tann|SMS Von der Tann|Capt Zenker|8|12|35|||||tann
KON|1|konig|SMS König|Rear-Admiral Behncke · Capt Brüninghaus|10|45|27|||||home
GKF|1|konig|SMS Großer Kurfürst|Capt Goette|10|15|11|||||home
KPZ|1|konig|SMS Kronprinz|Capt Feldt|10|||||||home
MRK|1|konig|SMS Markgraf|Capt Seiferling|10|11|13|||||home
KAI|1|kaiser|SMS Kaiser|Rear-Admiral Nordmann · Capt von Keyserlingk|10|0|1|||||home
KAN|1|kaiser|SMS Kaiserin|Capt Sievers|10|||||||home
PRL|1|kaiser|SMS Prinzregent Luitpold|Capt Heuser|10|||||||home
FDG|1|kaiser|SMS Friedrich der Große|Vice-Admiral Scheer · Capt Fuchs|10|||||||home
OSF|1|helgoland|SMS Ostfriesland|Vice-Admiral Schmidt · Capt von Natzmer|12|1|10|||||ostfriesland
THR|1|helgoland|SMS Thüringen|Capt Küsel|12|||||||home
HLG|1|helgoland|SMS Helgoland|Capt von Kameke|12|||||||home
OLD|1|helgoland|SMS Oldenburg|Capt Höpfner|12|8|14|||||home
POS|1|nassau|SMS Posen|Rear-Admiral Engelhardt · Capt Lange|12|||||||home
RHL|1|nassau|SMS Rheinland|Capt Rohardt|12|10|20|||||home
NAS|1|nassau|SMS Nassau|Capt Klappenbach|12|12|15|||||nassau
WES|1|nassau|SMS Westfalen|Capt Redlich|12|2|8|||||westfalen
DEU|1|deutschland|SMS Deutschland|Rear-Admiral Mauve · Capt Meurer|4|||||||home
HES|1|braunschweig|SMS Hessen|Capt Bartels|4|||||||home
POM|1|deutschland|SMS Pommern|Capt Bölken|4|840|0|||||pommern
HAN|1|deutschland|SMS Hannover|Rear-Admiral von Dalwigk zu Lichtenfels · Capt Heine|4|||||||home
SLN|1|deutschland|SMS Schlesien|Capt Behncke|4|1|1|||||home
SHL|1|deutschland|SMS Schleswig-Holstein|Capt Barrentrapp|4|3|8|||||home
FRF|1|wiesbaden|SMS Frankfurt|Rear-Admiral Boedicker · Capt von Trotha|8|3|21|||||home
PIL|1|pillau|SMS Pillau|Capt Mommsen|8|4|23|||||home
ELB|1|pillau|SMS Elbing|Capt Madlung|8|4|10|||||elbing
WIE|1|wiesbaden|SMS Wiesbaden|Capt Reiß|8|570|0|||||wiesbaden
STT|1|stettin|SMS Stettin|Commodore von Reuter · Capt Rebensburg|10|9|27|||||home
MUN|1|bremen|SMS München|Capt Böcker|10|8|19|||||home
FRA|1|frauenlob|SMS Frauenlob|Capt Hoffmann|10|342|0|||||frauenlob
STU|1|stettin|SMS Stuttgart|Capt Hagedorn|10|||||||home
HBG|1|bremen|SMS Hamburg|Capt von Gaudecker|10|14|25|||||home
ROS|1|rostock|SMS Rostock|Commodore Michelsen · Capt Feldmann|12|14|6|||||rostock
REG|1|regensburg|SMS Regensburg|Commodore Heinrich · Capt Heuberer|7|||||||home
VTN|1|v25|V 27||3|||||||boats
VTS|1|v25|V 29||3|||||||boats
VAE|1|g41|V 48||3|90|0|||||v48
SDF|1|v25|S 35||3|||||||s35
GEV|1|v25|G 39||3|||||||g39
VIV|1|v1|V 4||2|18|4|||||v4`

const fates={
  scapa:['Returns to her base in Scotland','Kehrt in ihren schottischen Hafen zurück'],
  rosyth:['Returns to Rosyth','Kehrt nach Rosyth zurück'],
  home:['Reaches the Jade on 1 June','Erreicht am 1. Juni die Jade'],
  colossus:['The only ship of Jellicoe’s own line that shells hit','Das einzige Schiff aus Jellicoes eigener Linie, das Granaten treffen'],
  collingwood:['Prince Albert, later King George VI, serves in her fore turret','Prinz Albert, der spätere König Georg VI., dient in ihrem vorderen Turm'],
  marlborough:['Hit by a torpedo at 18:54, keeps her place until the night and returns to the Humber','Um 18:54 von einem Torpedo getroffen, hält bis in die Nacht ihren Platz und kehrt in den Humber zurück'],
  warspite:['Her rudder jams at 18:19 and she turns two circles in front of the German line. Returns to Rosyth','Um 18:19 klemmt ihr Ruder, sie dreht zwei Kreise vor der deutschen Linie. Kehrt nach Rosyth zurück'],
  lion:['A shell bursts in the midships turret at 16:00. The magazine is flooded in time','Um 16:00 explodiert eine Granate im mittleren Turm. Die Munitionskammer wird rechtzeitig geflutet'],
  mary:['Blows up at 16:26 under the fire of Derfflinger and Seydlitz. 20 men are saved','Explodiert um 16:26 im Feuer von Derfflinger und Seydlitz. 20 Mann werden gerettet'],
  indefatigable:['Blows up at 16:02 under the fire of Von der Tann. Two men are saved','Explodiert um 16:02 im Feuer der Von der Tann. Zwei Mann werden gerettet'],
  invincible:['Blows up at 18:34 and breaks in two. Bow and stern stand upright on the bottom of the sea. Six men are saved','Explodiert um 18:34 und bricht entzwei. Bug und Heck stehen aufrecht auf dem Meeresgrund. Sechs Mann werden gerettet'],
  defence:['Blows up at 18:20. Nobody is saved','Explodiert um 18:20. Niemand wird gerettet'],
  warrior:['Badly hit, towed by the seaplane carrier Engadine, sinks the next morning','Schwer getroffen, von dem Flugzeugmutterschiff Engadine geschleppt, sinkt am nächsten Morgen'],
  prince:['Loses the fleet and meets the German line at night. Blows up at 00:10. Nobody is saved','Verliert die Flotte und trifft nachts auf die deutsche Linie. Explodiert um 00:10. Niemand wird gerettet'],
  hampshire:['Sinks on a mine five days later with Lord Kitchener on board','Sinkt fünf Tage später mit Lord Kitchener an Bord auf einer Mine'],
  galatea:['Reports the enemy at 14:20 and fires the first shots of the battle','Meldet um 14:20 den Feind und gibt die ersten Schüsse der Schlacht ab'],
  southampton:['Finds the High Seas Fleet at 16:38. Her torpedo sinks Frauenlob at night','Entdeckt um 16:38 die Hochseeflotte. Ihr Torpedo versenkt nachts die Frauenlob'],
  chester:['Meets four German cruisers alone. Jack Cornwell, 16 years old, stays at his gun and dies of his wounds','Trifft allein auf vier deutsche Kreuzer. Der sechzehnjährige Jack Cornwell bleibt an seinem Geschütz und stirbt an seinen Wunden'],
  tipperary:['Set on fire by Westfalen and sinks in the night','Von der Westfalen in Brand geschossen, sinkt in der Nacht'],
  broke:['Rams Sparrowhawk with a damaged rudder. Reaches the Tyne two days later','Rammt mit beschädigtem Ruder die Sparrowhawk. Erreicht zwei Tage später den Tyne'],
  spitfire:['Collides with the battleship Nassau and comes home with 20 feet of her plating','Stößt mit dem Linienschiff Nassau zusammen und bringt sechs Meter von dessen Bordwand mit nach Hause'],
  sparrowhawk:['Rammed by Broke and Contest, sunk by the British in the morning','Von Broke und Contest gerammt, am Morgen von den Briten versenkt'],
  ardent:['Sunk by Westfalen shortly after midnight','Kurz nach Mitternacht von der Westfalen versenkt'],
  fortune:['Sunk shortly after midnight','Kurz nach Mitternacht versenkt'],
  shark:['Disabled about 18:00, sunk by a torpedo an hour later. Commander Jones receives the Victoria Cross after his death','Gegen 18:00 lahmgeschossen, eine Stunde später von einem Torpedo versenkt. Commander Jones erhält nach seinem Tod das Victoria Cross'],
  acasta:['Disabled and towed to Aberdeen','Lahmgeschossen und nach Aberdeen geschleppt'],
  nestor:['Disabled between the fleets and sunk by German battleships. Most of the crew are taken prisoner','Zwischen den Flotten lahmgeschossen und von deutschen Linienschiffen versenkt. Fast die ganze Besatzung gerät in Gefangenschaft'],
  onslow:['Attacks alone and limps home, towed by Defender','Greift allein an und kommt im Schlepp der Defender nach Hause'],
  turbulent:['Cut in two by Westfalen at 00:25','Um 00:25 von der Westfalen überrannt'],
  onslaught:['Her torpedoes sink Pommern. Her captain is killed on the bridge','Ihre Torpedos versenken die Pommern. Ihr Kommandant fällt auf der Brücke'],
  engadine:['Sends up a seaplane at 15:07, the first used in a fleet action. Tows Warrior and saves her crew','Startet um 15:07 ein Wasserflugzeug, das erste in einer Flottenschlacht. Schleppt die Warrior und rettet deren Besatzung'],
  lutzow:['Hit about 24 times, leaves the line at 18:37 and is sunk by her own side at 01:45','Etwa 24-mal getroffen, verlässt um 18:37 die Linie und wird um 01:45 von den eigenen Leuten versenkt'],
  derfflinger:['Leads the battlecruisers after Lützow drops out. Both after turrets are burnt out','Führt nach dem Ausfall der Lützow die Schlachtkreuzer. Beide hinteren Türme brennen aus'],
  seydlitz:['Torpedoed, hit more than 20 times and full of water, reaches the Jade stern first','Torpediert, über 20-mal getroffen und voll Wasser, erreicht sie mit dem Heck voraus die Jade'],
  moltke:['Hipper’s flagship in the evening. Slips through the British fleet at night','Am Abend Hippers Flaggschiff. Schlüpft nachts durch die britische Flotte'],
  tann:['Stays in line although none of her heavy guns can fire for a time','Bleibt in der Linie, obwohl zeitweise keines ihrer schweren Geschütze feuern kann'],
  ostfriesland:['Strikes a mine on the way home at about 05:00 and reaches port','Läuft auf dem Heimweg gegen 05:00 auf eine Mine und erreicht den Hafen'],
  nassau:['Runs into the destroyer Spitfire at night. Reaches the Jade','Stößt nachts mit dem Zerstörer Spitfire zusammen. Erreicht die Jade'],
  westfalen:['Leads the fleet through the night and beats off the destroyers. Reaches the Jade','Führt die Flotte durch die Nacht und wehrt die Zerstörer ab. Erreicht die Jade'],
  pommern:['Hit by torpedoes at 02:10 and blows up. Nobody is saved','Um 02:10 von Torpedos getroffen und explodiert. Niemand wird gerettet'],
  elbing:['Scores the first hit of the battle. Rammed by Posen at night and given up','Erzielt den ersten Treffer der Schlacht. Nachts von der Posen gerammt und aufgegeben'],
  wiesbaden:['Lies disabled between the fleets and sinks in the night. One man is saved','Liegt lahmgeschossen zwischen den Flotten und sinkt in der Nacht. Ein Mann wird gerettet'],
  frauenlob:['Hit by a torpedo from Southampton at about 22:35 and sinks. Nine men are saved','Gegen 22:35 von einem Torpedo der Southampton getroffen und gesunken. Neun Mann werden gerettet'],
  rostock:['Torpedoed at night and sunk by her own side in the morning','Nachts torpediert und am Morgen von den eigenen Leuten versenkt'],
  boats:['Sunk in the fight between the lines','Im Gefecht zwischen den Linien gesunken'],
  v48:['Lies disabled and sinks in the evening','Bleibt lahmgeschossen liegen und sinkt am Abend'],
  s35:['Sunk with the torpedo attack at 19:30. Nobody is saved','Beim Torpedoangriff um 19:30 gesunken. Niemand wird gerettet'],
  g39:['Takes Hipper off the sinking Lützow. Reaches the Jade','Nimmt Hipper von der sinkenden Lützow. Erreicht die Jade'],
  v4:['Loses her bow in an explosion and sinks at about 02:15','Verliert bei einer Explosion den Bug und sinkt gegen 02:15']
}

// Time of day from and to, who fires at whom.
const fire=(from,to,pairs)=>pairs.split(' ').map(p=>[at(from),at(to),...p.split('-')].join(' ')).join(';')
const guns=[
  fire('14:28','15:20','GAL-ELB ELB-GAL PHA-ELB'),
  fire('15:48','16:01','LUT-LIO LIO-LUT DER-PRI PRI-LUT SEY-QMA QMA-SEY MOL-TIG TIG-MOL VDT-IND IND-VDT NZL-MOL'),
  fire('16:02','16:25','LUT-LIO LIO-LUT DER-QMA PRI-DER SEY-QMA QMA-SEY MOL-TIG TIG-MOL VDT-NZL NZL-MOL'),
  fire('16:09','16:44','BAR-VDT VAL-MOL WAR-MOL MAL-VDT'),
  fire('16:26','16:44','LUT-LIO LIO-LUT DER-PRI PRI-DER SEY-TIG TIG-SEY MOL-NZL NZL-MOL'),
  fire('16:20','16:33','NTR-VTN PET-VTS REG-NTR'),
  fire('16:42','16:58','KON-SOU GKF-SOU MRK-BIR KAI-NOT'),
  fire('16:50','17:38','KON-BAR GKF-VAL KPZ-WAR MRK-MAL BAR-DER VAL-SEY WAR-KON MAL-MRK DER-BAR SEY-VAL'),
  fire('16:50','17:25','LUT-LIO LIO-LUT PRI-LUT MOL-TIG TIG-MOL VDT-NZL'),
  fire('17:36','17:52','CHE-FRF FRF-CHE PIL-CHE'),
  fire('17:40','18:10','LIO-LUT PRI-DER TIG-SEY LUT-LIO DER-PRI BAR-KON KON-BAR'),
  fire('17:54','18:14','INV-WIE IFX-PIL IDM-FRF REG-SHK'),
  fire('18:06','18:19.5','DEF-WIE WAO-WIE LUT-DEF KAI-WAO'),
  fire('18:16','18:26','KON-WAR GKF-WAR HLG-WAR WAR-KON'),
  fire('18:18','18:33.5','INV-LUT IFX-LUT IDM-DER LIO-LUT LUT-INV DER-INV'),
  fire('18:24','18:36','IDU-KON ROK-MRK MON-KON CON-KON BEN-GKF COL-WIE BEL-MRK THU-KON ORI-MRK KON-IDU'),
  fire('18:34','18:38','IFX-LUT IDM-DER LIO-DER'),
  fire('18:48','18:58','SOU-WIE'),
  fire('19:11','19:24','COL-DER CWD-DER NEP-DER STV-MOL REV-VDT HER-SEY AGI-SEY MAR-GKF IDU-KON BEN-KON KGV-DER ORI-KON MON-KON BAR-KAI VAL-GKF MAL-MRK ROK-DER'),
  fire('19:11','19:22','DER-COL SEY-COL VDT-REV KON-MAL'),
  fire('19:21','19:32','CLI-SDF CTC-GEV IDU-SDF'),
  fire('20:20','20:38','LIO-DER PRI-SEY TIG-SEY NZL-SEY IDM-SEY IFX-MOL DER-LIO SEY-PRI SLN-LIO POM-TIG'),
  fire('22:31','22:36','SOU-FRA FRA-SOU DUB-MUN MUN-DUB STT-SOU STU-DUB HBG-SOU'),
  fire('23:29','23:38','WES-TIP NAS-SPI RHL-BRO POS-FOR WES-BRO TIP-WES SPI-NAS ROS-BRO'),
  fire('00:06','00:09.5','THR-BPR OSF-BPR NAS-BPR FDG-BPR BPR-THR'),
  fire('00:12','00:18','WES-FOR WES-ARD'),
  fire('02:07','02:14','DEU-OST SLN-OBE HAN-FAU')
].join(';').replace(/;;/g,';')

export default seaBattle({
  id:'jutland',title:['Battle of Jutland','Skagerrakschlacht'],colours:['#a81f2d','#2b3a4d'],
  commands:['Admiral Jellicoe','Vice-Admiral Scheer'],
  plan:{height,drawn:true,chart:true,alt:['Chart of the eastern North Sea, drawn for this map','Karte der östlichen Nordsee, für diese Karte gezeichnet']},
  armies:[['British','Briten'],['Germans','Deutsche']],
  phases:[
    [['31 May 14:20','31. Mai 14:20'],['Enemy in sight','Feind in Sicht'],['Hipper’s battlecruisers steam north to draw out part of the British fleet, and Scheer follows with the High Seas Fleet. London has read the German radio messages, and both British fleets are already at sea. A Danish steamer brings the scouts together: Galatea and Elbing both turn to look at her. “Enemy in sight.”','Hippers Schlachtkreuzer laufen nach Norden, um einen Teil der britischen Flotte herauszulocken, Scheer folgt mit der Hochseeflotte. London hat den deutschen Funk mitgelesen, beide britischen Flotten sind schon auf See. Ein dänischer Dampfer bringt die Aufklärer zusammen: Galatea und Elbing wollen ihn beide untersuchen. „Feind in Sicht.“']],
    ['15:46',['The battlecruisers open fire','Die Schlachtkreuzer eröffnen das Feuer'],['Hipper has turned south-east to lead Beatty towards Scheer. At 15:48 both sides open fire at about fifteen kilometres, six British against five German ships. The sun stands behind the British, and the German gunners find the range first.','Hipper ist nach Südosten umgekehrt, um Beatty auf Scheer zu ziehen. Um 15:48 eröffnen beide Seiten auf rund fünfzehn Kilometer das Feuer, sechs britische gegen fünf deutsche Schiffe. Die Briten stehen vor der hellen Sonne, die deutschen Artilleristen schießen sich zuerst ein.']],
    ['15:58',['Indefatigable is lost','Die Indefatigable geht unter'],['Lion loses her midships turret and is saved only because the magazine is flooded. At 16:02 Von der Tann hits Indefatigable, last in the line, and she blows up. Of 1,019 men two survive.','Die Lion verliert ihren mittleren Turm und wird nur gerettet, weil die Munitionskammer geflutet wird. Um 16:02 trifft die Von der Tann die Indefatigable, das letzte Schiff der Linie, und sie explodiert. Von 1.019 Mann überleben zwei.']],
    ['16:20',['Queen Mary','Queen Mary'],['Four fast battleships of the Queen Elizabeth class come into range and hit the last German ships. But Derfflinger and Seydlitz both fire at Queen Mary, and at 16:26 she is gone. “There seems to be something wrong with our bloody ships today”, says Beatty. Between the lines the destroyers attack.','Vier schnelle Linienschiffe der Queen-Elizabeth-Klasse kommen in Schussweite und treffen die letzten deutschen Schiffe. Doch Derfflinger und Seydlitz feuern beide auf die Queen Mary, und um 16:26 ist sie verschwunden. „Mit unseren verdammten Schiffen scheint heute etwas nicht zu stimmen“, sagt Beatty. Zwischen den Linien greifen die Zerstörer an.']],
    ['16:38',['The High Seas Fleet','Die Hochseeflotte'],['Commodore Goodenough in Southampton sees masts to the south-east: Scheer with 22 battleships. Goodenough goes on until he has counted them. Now Beatty has the bait’s part. He turns north to lead the Germans to Jellicoe, whom they do not expect.','Kommodore Goodenough auf der Southampton sieht im Südosten Masten: Scheer mit 22 Linienschiffen. Goodenough läuft weiter, bis er sie gezählt hat. Nun ist Beatty der Köder. Er dreht nach Norden, um die Deutschen zu Jellicoe zu führen, mit dem sie nicht rechnen.']],
    ['17:00',['The run to the north','Der Lauf nach Norden'],['The four fast battleships turned late and cover the rear. For an hour Barham, Valiant, Warspite and Malaya fight Hipper and the head of Scheer’s line alone. They are hit again and again, but their 15-inch guns do heavy damage too.','Die vier schnellen Linienschiffe haben spät gedreht und decken den Rückzug. Eine Stunde lang kämpfen Barham, Valiant, Warspite und Malaya allein gegen Hipper und die Spitze von Scheers Linie. Sie werden immer wieder getroffen, doch auch ihre 38-cm-Geschütze richten schwere Schäden an.']],
    ['17:52',['Hood arrives from the east','Hood kommt von Osten'],['Hood’s three battlecruisers have hurried ahead of Jellicoe and appear out of the mist on the other side. Wiesbaden is shot to a standstill. Hipper believes the main British fleet is there and turns back. The small destroyer Shark fights until she sinks.','Hoods drei Schlachtkreuzer sind Jellicoe vorausgeeilt und tauchen auf der anderen Seite aus dem Dunst auf. Die Wiesbaden wird zusammengeschossen und bleibt liegen. Hipper hält sie für die Spitze der britischen Hauptflotte und dreht zurück. Der kleine Zerstörer Shark kämpft, bis er sinkt.']],
    ['18:15',['Jellicoe forms his line','Jellicoe bildet die Linie'],['The Grand Fleet comes down from the north-west in six columns. Nobody has told Jellicoe exactly where Scheer is. He hears gunfire, thinks for about twenty seconds and lets the port column lead. 24 battleships swing into one line, right across the course of the Germans.','Die Grand Fleet kommt in sechs Kolonnen von Nordwesten. Niemand hat Jellicoe genau gemeldet, wo Scheer steht. Er hört Geschützfeuer, überlegt etwa zwanzig Sekunden und lässt die linke Kolonne führen. 24 Linienschiffe schwenken in eine Linie, quer vor den Kurs der Deutschen.']],
    ['18:19',['Windy Corner','Windy Corner'],['Rear-Admiral Arbuthnot chases the crippled Wiesbaden with his old armoured cruisers and comes too close to the German battleships. Defence blows up at 18:20. Close by, Warspite’s rudder jams, and she turns two circles under the fire of the whole German van. Warrior escapes behind her.','Konteradmiral Arbuthnot jagt mit seinen alten Panzerkreuzern die lahme Wiesbaden und gerät zu nah an die deutschen Linienschiffe. Um 18:20 explodiert die Defence. Ganz in der Nähe klemmt das Ruder der Warspite, und sie dreht zwei Kreise im Feuer der ganzen deutschen Spitze. Hinter ihr entkommt die Warrior.']],
    ['18:30',['Invincible and the battle turn','Invincible und die Gefechtskehrtwendung'],['For a moment the mist lifts, and Lützow and Derfflinger see Invincible clearly. At 18:34 she breaks in two, and bow and stern stand out of the water. But Scheer now sees gun flashes from north to east. All his ships turn round at once, and within minutes the mist hides them.','Für einen Augenblick reißt der Dunst auf, Lützow und Derfflinger sehen die Invincible deutlich vor sich. Um 18:34 bricht sie entzwei, Bug und Heck ragen aus dem Wasser. Doch Scheer sieht nun Mündungsfeuer von Norden bis Osten. Alle seine Schiffe wenden auf der Stelle, und nach wenigen Minuten verbirgt sie der Dunst.']],
    ['19:10',['Into the arc of fire','In den Feuerbogen'],['Scheer turns back to the east and runs into the middle of the British line a second time. To get his battleships out he sends the battered battlecruisers against the enemy, Derfflinger in front. A third battle turn and a torpedo attack save the fleet. Jellicoe turns away from the torpedoes and loses contact.','Scheer dreht wieder nach Osten und läuft ein zweites Mal mitten in die britische Linie. Um seine Linienschiffe zu retten, schickt er die zerschossenen Schlachtkreuzer gegen den Feind, die Derfflinger voran. Eine dritte Gefechtskehrtwendung und ein Torpedoangriff retten die Flotte. Jellicoe dreht vor den Torpedos ab und verliert die Fühlung.']],
    ['20:18',['Last shots at sunset','Letzte Schüsse bei Sonnenuntergang'],['Beatty finds the German battlecruisers once more, dark against the red sky in the west. The six old battleships of the Deutschland class cover them. It is the last time in the war that battleships of the two fleets fire at each other.','Beatty stößt noch einmal auf die deutschen Schlachtkreuzer. Die sechs alten Linienschiffe der Deutschland-Klasse und der Hessen decken sie. Zum letzten Mal in diesem Krieg schießen Großkampfschiffe der beiden Flotten aufeinander.']],
    ['22:28',['Searchlights','Scheinwerfer'],['Jellicoe does not want a night battle. He steers south to cut the Germans off in the morning. Scheer turns south-east, straight for Horns Reef, and crosses behind him. Cruisers meet at 800 metres. Southampton burns, but her torpedo hits the old Frauenlob.','Jellicoe will keine Nachtschlacht. Er steuert nach Süden, um die Deutschen am Morgen abzufangen. Scheer läuft nach Südosten, geradewegs auf Horns Riff zu, und kreuzt hinter ihm. Kreuzer treffen auf 800 Meter aufeinander. Die Southampton brennt, doch ihr Torpedo trifft die alte Frauenlob.']],
    ['23:26',['The destroyers in the way','Zerstörer im Weg'],['The German line runs into the 4th Flotilla. Searchlights go on, Tipperary burns at once, Spitfire scrapes along the side of Nassau, Broke rams Sparrowhawk. Elbing is rammed by Posen, Rostock torpedoed. Ships in Jellicoe’s rear see the fight, and nobody reports it to him.','Die deutsche Linie stößt auf die 4. Flottille. Scheinwerfer flammen auf, die Tipperary brennt sofort, die Spitfire schrammt an der Nassau entlang, die Broke rammt die Sparrowhawk. Die Elbing wird von der Posen gerammt, die Rostock torpediert. Schiffe am Ende von Jellicoes Flotte sehen das Gefecht, und niemand meldet es ihm.']],
    [['1 June 00:04','1. Juni 00:04'],['Black Prince','Black Prince'],['The armoured cruiser Black Prince has lost the fleet and takes a dark line of ships for her own. At less than a thousand metres the searchlights of Thüringen catch her. After a few minutes she blows up with 857 men.','Der Panzerkreuzer Black Prince hat die Flotte verloren und hält eine dunkle Reihe von Schiffen für die eigene. Auf weniger als tausend Meter erfassen ihn die Scheinwerfer der Thüringen. Nach wenigen Minuten explodiert er mit 857 Mann.']],
    ['02:04',['Pommern','Pommern'],['It is getting light. The 12th Flotilla sees the German line and attacks. Torpedoes from Onslaught hit the old battleship Pommern, which breaks up with her whole crew. Lützow, too full of water to go on, was sunk by a German torpedo shortly before.','Es wird hell. Die 12. Flottille sieht die deutsche Linie und greift an. Torpedos der Onslaught treffen das alte Linienschiff Pommern, das mit der ganzen Besatzung auseinanderbricht. Die Lützow, die zu viel Wasser im Schiff hatte, ist kurz vorher von einem deutschen Torpedo versenkt worden.']],
    ['03:30',['Horns Reef','Horns Riff'],['Scheer has reached the gap in the minefields and goes home. Jellicoe turns back to the north and finds only wreckage. The Germans have sunk more ships and lost fewer men. But the blockade goes on, the High Seas Fleet hardly ever risks such a meeting again, and Germany turns to the submarines.','Scheer hat die Lücke in den Minenfeldern erreicht und läuft heim. Jellicoe kehrt nach Norden um und findet nur Trümmer. Die Deutschen haben mehr Schiffe versenkt und weniger Männer verloren. Doch die Blockade bleibt, die Hochseeflotte wagt kaum noch einmal eine solche Begegnung, und Deutschland setzt auf die U-Boote.']]
  ],
  ships,fates,paths,grapples:[],
  fire:{TIP:[at('23:31'),end],LUT:[at('18:28'),at('19:10')],SOU:[at('22:32'),at('22:38')],BPR:[at('00:07'),at('00:10')],WIE:[at('17:59'),at('20:00')],SEY:[at('19:14'),at('20:45')],DER:[at('19:14'),at('19:40')],WAO:[at('18:18'),at('19:30')],ACA:[at('18:02'),at('18:40')]},
  blast:{IND:at('16:02'),QMA:at('16:26'),DEF:at('18:20'),INV:at('18:34'),BPR:at('00:10'),POM:at('02:10')},
  stands:['INV'],
  // When the other ships that were lost have gone down
  gone:{NMD:at('17:28'),NTR:at('17:35'),SHK:at('19:02'),TIP:at('01:45'),ARD:at('00:22'),FOR:at('00:18'),TUR:at('00:28'),LUT:at('01:47'),WIE:at('01:50'),FRA:at('22:42'),VTN:at('16:45'),VTS:at('16:50'),VAE:at('18:50'),SDF:at('19:32'),VIV:at('02:15'),ELB:at('03:00'),WAR:at('23:58')},
  types:{kgv:'Battleship',erin:'Battleship',orion:'Battleship',duke:'Battleship',belle:'Battleship',vincent:'Battleship',colossus:'Battleship',revenge:'Battleship',canada:'Battleship',agincourt:'Battleship',elizabeth:'Battleship',konig:'Battleship',kaiser:'Battleship',helgoland:'Battleship',nassau:'Battleship',deutschland:'Battleship',braunschweig:'Battleship',
    lion:'Battlecruiser',mary:'Battlecruiser',tiger:'Battlecruiser',indefatigable:'Battlecruiser',invincible:'Battlecruiser',derfflinger:'Battlecruiser',seydlitz:'Battlecruiser',moltke:'Battlecruiser',tann:'Battlecruiser',
    acasta:'Destroyer or torpedo boat',mclass:'Destroyer or torpedo boat',leader:'Destroyer or torpedo boat',v25:'Destroyer or torpedo boat',v1:'Destroyer or torpedo boat',g41:'Destroyer or torpedo boat'},
  guns,
  strengthNote:['Main guns only','Nur die Hauptgeschütze'],
  fights:[
    [at('15:48'),at('16:44'),...chart(place(56.80,5.72)),['Battle of the battlecruisers','Kampf der Schlachtkreuzer'],'LIO PRI QMA TIG NZL IND LUT DER SEY MOL VDT'],
    [at('16:50'),at('17:40'),...chart(place(56.76,5.94)),['Run to the north','Lauf nach Norden'],'BAR VAL WAR MAL KON GKF MRK LUT DER'],
    [at('18:05'),at('18:38'),...chart(place(57.03,5.94)),['Windy Corner','Windy Corner'],'DEF WAO WAR INV WIE LUT DER KON'],
    [at('19:11'),at('19:30'),...chart(place(56.955,6.08)),['Second clash of the fleets','Zweiter Zusammenstoß der Flotten'],'COL CWD REV AGI IDU DER SEY VDT KON'],
    [at('20:18'),at('20:40'),...chart(place(56.735,5.84)),['Last fight of the big ships','Letztes Gefecht der großen Schiffe'],'LIO PRI TIG DER SEY POM SLN'],
    [at('22:30'),at('22:38'),...chart(place(56.31,5.80)),['Night fight of the cruisers','Nachtgefecht der Kreuzer'],'SOU DUB FRA MUN STT'],
    [at('23:28'),at('00:28'),...chart(place(56.17,6.09)),['Night fight with the 4th Flotilla','Nachtgefecht mit der 4. Flottille'],'TIP SPI BRO SPA ARD FOR WES NAS POS ELB ROS BPR THR'],
    [at('02:06'),at('02:16'),...chart(place(55.74,6.70)),['Attack of the 12th Flotilla','Angriff der 12. Flottille'],'FAU OBE OST POM DEU']
  ],
  sea:{
    printed:-99,keep:[[0,0,1200,height]],metres,anchored:true,moon:false,ensigns:['white','germanWar'],nations:[0,3],ink:.55,pace:30000,
    wind:225,swell:240,scenes:plan.map(([,moment,part,span,...rest])=>[min(moment),part,span,...rest]),ways,heading:headingOf,
    beams:[[at('22:30'),at('22:36'),'STT','SOU'],[at('22:30'),at('22:36'),'SOU','FRA'],[at('22:30'),at('22:36'),'MUN','DUB'],[at('23:28'),at('23:36'),'WES','TIP'],[at('23:28'),at('23:36'),'NAS','SPI'],[at('23:28'),at('23:36'),'RHL','BRO'],[at('00:05'),at('00:10'),'THR','BPR'],[at('00:05'),at('00:10'),'OSF','BPR']],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,46,232,.55,.4,.35],[1,37,254,.5,.35,.25],[3,32,261,.55,.35,.28],[5,26,269,.62,.35,.36],[6,19,280,.72,.35,.5],[7.9,16,284,.78,.35,.52],[9.9,14,287,.78,.35,.52],[10,9,296,.82,.35,.6],[10.99,8,298,.78,.35,.55],[11,2.2,311,.62,.3,.45],[11.99,1,313,.6,.3,.5],[12,-12,338,.8,.3,.5],[14.99,-13,5,.8,.3,.5],[15,-6,34,.72,.3,.5],[15.99,-5,38,.7,.3,.5],[16,4,50,.6,.3,.45]],
    shots:[[0,'GAL',230,48,8],[.99,'GAL',300,70,9],[1,'LIO',330,38,8],[1.5,'PRI',300,50,7],[1.99,'QMA',330,68,8],[2,'IND',360,48,7],[2.45,'IND',320,62,8],[2.62,'IND',420,68,9],[2.99,'NZL',420,75,9],[3,'QMA',340,40,7],[3.45,'QMA',350,58,8],[3.99,'TIG',560,330,12],
      [4,'SOU',230,205,9],[4.99,'SOU',330,165,11],[5,'WAR',330,125,8],[5.99,'WAR',380,105,9],[6,'INV',330,215,9],[6.99,'INV',420,240,11],[7,'THU',1300,85,17],[7.45,'KGV',620,150,12],[7.99,'KGV',400,175,8],
      [8,'DEF',330,160,8],[8.36,'DEF',330,175,8],[8.6,'DEF',420,185,9],[8.99,'WAR',420,190,9],[9,'INV',330,165,8],[9.42,'INV',340,180,7],[9.99,'INV',340,205,8],[10,'DER',360,75,8],[10.6,'DER',330,100,8],[10.99,'SEY',420,120,10],[11,'LIO',360,265,8],[11.99,'PRI',360,285,8],
      [12,'SOU',270,220,8],[12.6,'SOU',260,232,8],[12.99,'SOU',420,280,10],[13,'TIP',210,300,9],[13.99,'TIP',360,270,12],[14,'BPR',300,335,8],[14.6,'BPR',380,345,9],[14.99,'THR',420,350,9],[15,'POM',300,225,8],[15.6,'POM',400,240,9],[15.99,'HAN',420,250,9],[16,'WES',420,330,8]],
    views:[['IDU'],['LIO'],['WAR'],['TIG'],['AGI'],['QMA'],['INV'],['DEF'],['SOU'],['LUT'],['DER'],['SEY'],['KON'],['FDG'],['WES'],['POM'],['WIE'],['TIP']],
    frames
  },
  totals:[[['British','Briten'],['28 battleships, 9 battlecruisers, 8 armoured cruisers, 26 light cruisers, 78 destroyers and a seaplane carrier','28 Linienschiffe, 9 Schlachtkreuzer, 8 Panzerkreuzer, 26 Kleine Kreuzer, 78 Zerstörer und ein Flugzeugmutterschiff'],['6,097 killed, 510 wounded and 177 taken prisoner. 3 battlecruisers, 3 armoured cruisers and 8 destroyers lost','6.097 Tote, 510 Verwundete und 177 Gefangene. 3 Schlachtkreuzer, 3 Panzerkreuzer und 8 Zerstörer verloren']],
    [['Germans','Deutsche'],['22 battleships, 5 battlecruisers, 11 light cruisers and 61 torpedo boats','22 Linienschiffe, 5 Schlachtkreuzer, 11 Kleine Kreuzer und 61 Torpedoboote'],['2,545 killed and 494 wounded. 1 old battleship, 1 battlecruiser, 4 light cruisers and 5 torpedo boats lost','2.545 Tote und 494 Verwundete. 1 altes Linienschiff, 1 Schlachtkreuzer, 4 Kleine Kreuzer und 5 Torpedoboote verloren']]],
  notes:[
    ['Times are Greenwich Mean Time; German accounts are one or two hours ahead. Positions, courses and losses follow the official British record that Captain Harper drew up in 1919, and the Admiralty’s Narrative of 1924. They were worked out from many logs that do not agree. The wrecks lie about six kilometres on average from Harper’s positions.','Die Zeiten sind Greenwich-Zeit; deutsche Berichte liegen eine oder zwei Stunden davor. Positionen, Kurse und Verluste folgen dem amtlichen britischen Bericht, den Kapitän Harper 1919 zusammenstellte, und dem Narrative der Admiralität von 1924. Sie wurden aus vielen Logbüchern errechnet, die einander widersprechen. Die Wracks liegen im Mittel rund sechs Kilometer von Harpers Positionen entfernt.'],
    ['The map shows 126 of about 250 ships in their true places. Leading ships follow the known positions; what lies between them, the ways of the light forces and most of the night are reconstructed.','Die Karte zeigt 126 von rund 250 Schiffen an ihren wirklichen Orten. Die führenden Schiffe folgen den bekannten Positionen; was dazwischen liegt, die Wege der leichten Streitkräfte und der größte Teil der Nacht sind rekonstruiert.'],
    ['In the 3D view each phase is a scene of two to three minutes. Speeds and distances within a fleet are true. The fleets themselves fought ten to eighteen kilometres apart, hardly able to see each other. The view brings them closer together.','In der 3D-Ansicht ist jede Phase eine Szene von zwei bis drei Minuten. Geschwindigkeiten und Abstände innerhalb einer Flotte sind echt. Die Flotten selbst kämpften auf zehn bis achtzehn Kilometer und konnten einander kaum sehen. Die Ansicht rückt sie näher zusammen.'],
    ['Every class has its own model, built from published lengths, beams and layouts of turrets, funnels and masts. Smaller fittings such as boats, bridges and ventilators are typical forms, not surveys. Similar cruisers share a model. The flag of the German navy is the historical one of 1916.','Jede Klasse hat ein eigenes Modell nach veröffentlichten Längen, Breiten und der Anordnung von Türmen, Schornsteinen und Masten. Kleinere Teile wie Boote, Brücken und Lüfter sind typische Formen, keine Aufmaße. Ähnliche Kreuzer teilen sich ein Modell. Die Flagge der deutschen Marine ist die historische von 1916.']
  ],
  links:[['Reproduction of the Record of the Battle of Jutland (Harper, 1927)','https://archive.org/details/reprorecordbatjutland'],['Narrative of the Battle of Jutland (Admiralty, 1924)','https://archive.org/details/narrativebattlejutland'],['The Fighting at Jutland (1921)','https://archive.org/details/fightingatjutlan00fawcuoft'],['Hase, Kiel and Jutland','https://archive.org/details/kieljutland00geor'],['Order of battle, NavWeaps','https://navweaps.com/index_oob/OOB_WWI/OOB_WWI_Jutland.php'],['Bournemouth University, the wrecks','https://staffprofiles.bournemouth.ac.uk/display/journal-article/290682']]
})
