import {seaBattle} from './build.js'
import {fleets} from './lines.js'
import ground from './armada-ground.js'

// Every ship is a real one with her own name: a good third of both fleets. The squadrons are described in lines.js.
const f=fleets({end:9,metres:20,drift:[6,-4]})
// name;kind;men;captain;fate;look, one after the other
const list=(text,...more)=>Object.fromEntries(text.trim().split('\n').map((line,i)=>{const [name,kind,count,leader='',fate,look]=line.trim().split(';');return [i,{name:[name,name],kind,count:+count||'',leader,...fate&&{fate},...look&&{look},...more[0]?.[i]}]}))
const england={army:0,look:'tudor',kind:'racebuilt'},spain={army:1,look:'armada',kind:'galleon'}

const HOW=f.squadron('H',{...england,n:8,name:['',''],fate:'howard',
  way:[[0,54,566,30,9],[2.4,54,566,40,9],[3,120,548,62,9],[3.55,205,530,70,8],[4.04,236,518,70,8],[4.62,306,480,58,9],[5.45,404,422,58,9],[6.15,492,360,58,10],[6.75,565,310,55,10,{melee:2}],[7.24,614,274,58,10,{melee:2}],[8.02,691,222,62,11],[9,754,166,45,12]],
  own:list(`Ark;greatship;400;Lord Howard of Effingham;ark;tudorRed
    White Bear;greatship;500;Lord Sheffield;;tudorRed
    Elizabeth Bonaventure;racebuilt;250;Earl of Cumberland;cumberland
    Golden Lion;racebuilt;250;Lord Thomas Howard
    Elizabeth Jonas;greatship;500;Sir Robert Southwell;;tudorRed
    White Lion;merchant;50;Charles Howard
    Griffin;merchant;100;William Hawkins
    Disdain;pinnace;45;Jonas Bradbury`)})
const DRA=f.squadron('D',{...england,n:8,name:['',''],fate:'drake',
  way:[[0,66,514,30,9],[2.4,66,514,45,9],[3.11,130,480,60,9],[3.99,258,427,60,10],[4.61,344,380,60,10,{melee:1}],[5.26,439,338,62,11,{melee:1}],[5.78,516,310,66,11,{melee:2}],[6.35,583,271,75,11,{melee:3}],[7.14,655,229,70,11,{melee:3}],[8.02,730,178,62,12],[9,786,136,45,12]],
  own:list(`Revenge;racebuilt;250;Sir Francis Drake;revenge
    Nonpareil;racebuilt;250;Thomas Fenner
    Swiftsure;racebuilt;200;Edward Fenner
    Galleon Leicester;merchant;160;George Fenner;;merchant
    Merchant Royal;merchant;160;Robert Flick;;merchant
    Edward Bonaventure;merchant;120;James Lancaster;;merchant
    Roebuck;merchant;120;Jacob Whiddon;;merchant
    Hopewell;merchant;100;John Marchant;;merchant`)})
const HAW=f.squadron('W',{...england,n:7,name:['',''],fate:'hawkins',
  way:[[0,34,618,30,9],[2.5,34,618,45,9],[3.22,110,560,55,9],[4.21,242,476,60,10],[4.89,335,423,60,10],[5.52,425,380,62,10,{melee:1}],[6.05,502,347,62,10,{melee:2}],[6.65,576,310,64,10,{melee:2}],[7.24,628,273,60,10,{melee:2}],[8.02,705,206,60,11],[9,775,152,45,12]],
  own:list(`Victory;greatship;400;Sir John Hawkins;;tudorRed
    Mary Rose;racebuilt;250;Edward Fenton
    Dreadnought;racebuilt;200;Sir George Beeston;beeston
    Swallow;racebuilt;160;Richard Hawkins
    Hope;racebuilt;250;Robert Crosse;hope
    Golden Noble;merchant;110;Adam Seager;;merchant
    Minion;merchant;80;William Wynter;;merchant`)})
const FRO=f.squadron('B',{...england,n:4,name:['',''],fate:'frobisher',
  way:[[0,26,548,30,9],[2.5,26,548,45,9],[3.34,112,508,58,9],[4.27,244,444,60,10],[4.83,327,411,58,10],[5.45,412,372,58,10,{melee:1}],[6.25,508,312,62,10,{melee:2}],[7.04,596,273,62,10,{melee:2}],[8.02,684,190,60,11],[9,740,144,45,12]],
  own:list(`Triumph;greatship;500;Sir Martin Frobisher;;tudorRed
    Foresight;racebuilt;160;Christopher Baker
    Aid;racebuilt;120;William Fenner
    Centurion;merchant;100;Samuel Foxcraft;;merchant`)})
const SEY=f.squadron('S',{...england,n:8,name:['',''],fate:'seymour',
  way:[[0,52,474,30,9],[2.5,52,474,45,9],[3.45,150,482,68,9],[4.28,278,475,62,10],[4.94,369,440,62,10],[5.45,447,418,60,10,{melee:1}],[6.05,524,393,56,10,{melee:2}],[6.65,580,361,56,10,{melee:2}],[7.24,628,327,58,10,{melee:2}],[8.02,705,274,64,11],[9,764,216,300,12]],
  own:list(`Rainbow;racebuilt;250;Lord Henry Seymour
    Vanguard;racebuilt;250;Sir William Wynter;wynter
    Antelope;racebuilt;160;Sir Henry Palmer
    Bull;racebuilt;100;Jeremy Turner
    Tiger;racebuilt;100;John Bostock
    Tramontana;pinnace;70;Luke Ward
    Scout;pinnace;70;Henry Ashley
    Achates;pinnace;60;Gregory Riggs`)})
// Eight fire ships run down with wind and tide
const FIR=f.squadron('F',{army:0,kind:'fireship',look:'merchant',n:8,name:['',''],fate:'fireship',
  way:[[0,84,574,26,6.5],[0.62,86,572,30,6.5],[0.9,112,556,58,6.5],[1.22,160,538,64,6.5],[1.82,250,508,66,6.5],[2.34,330,496,80,6.5]],
  own:Object.fromEntries([['Bark Talbot','Henry White','0 57 602 30; 0.62 60 600 34; 0.9 88 594 62; 1.22 136 580 70; 1.7 208 574 78; 2.4 240 583 90; 9 240 583 90'],['Thomas Drake','Henry Spendelow','0 65 594 30; 0.62 68 592 34; 0.92 98 584 62; 1.25 148 570 70; 1.74 224 556 78; 2.4 276 556 90; 9 276 556 90'],
    ['Bark Bond','William Poole','0 72 586 30; 0.62 75 584 34; 0.94 105 574 62; 1.29 158 560 70; 1.82 240 540 80; 2.45 306 545 95; 9 306 545 95'],['Hope of Plymouth','John Rivers','0 79 579 30; 0.62 82 577 34; 0.92 114 562 62; 1.26 166 546 70; 1.82 252 526 80; 2.5 340 540 100; 9 340 540 100'],
    ['Bear Yonge','John Yonge','0 86 571 30; 0.62 89 569 34; 0.94 122 552 60; 1.3 176 532 68; 1.86 262 514 80; 2.57 336 532 100; 9 336 532 100'],['Elizabeth of Lowestoft','','0 92 563 30; 0.62 95 561 34; 0.92 128 540 60; 1.29 182 519 68; 1.85 270 502 80; 2.74 352 540 100; 9 352 540 100'],
    ['Fire ship 7','','0 99 555 30; 0.62 102 553 34; 0.94 134 530 60; 1.31 188 506 66; 1.88 276 490 80; 2.89 376 530 95; 9 376 530 95'],['Fire ship 8','','0 105 547 30; 0.62 108 545 34; 0.92 140 519 58; 1.29 192 494 66; 1.86 282 478 80; 3 398 522 95; 9 398 522 95']]
    .map(([name,leader,then],i)=>[i,{name:i>5?[name,'Brander '+(i+1)]:[name,name],leader,then,struck:2.3}]))})
const BOA=f.squadron('X',{army:0,kind:'boat',look:'black1',n:3,name:['Boat of the Ark','Boot der Ark'],fate:'boats',way:[[0,72,564,40,3],[2.2,82,560,60,3],[4.3,256,557,250,3],[4.86,306,484,58,2],[5.56,398,423,58,2],[6.24,487,363,58,2],[6.78,558,315,55,2],[7.2,607,279,58,2],[8,683,228,62,2],[9,746,173,45,2]],own:{0:{leader:'Amyas Preston'}}})

const MED=f.squadron('M',{...spain,n:5,name:['',''],fate:'sidonia',
  way:[[0,122,572,160,11,{face:215}],[1.02,124,570,160,11,{face:215}],[1.48,176,520,150,11,{face:45}],[2.11,258,463,150,11,{face:55}],[2.69,289,447,150,10,{face:215}],[3.34,291,445,150,10,{face:215}],[3.66,310,430,150,10,{face:50}],[4.06,349,399,150,10,{face:20}],[4.5,390,378,150,9,{face:350,melee:1}],[5.05,440,354,150,9,{face:20,melee:1}],[5.6,494,336,150,9,{face:30,melee:1}],[6.3,564,308,150,9,{face:20,melee:2}],[7.1,662,275,150,9,{face:20,melee:2}],[8,748,225,150,10,{face:50}],[9,811,182,150,10,{face:35}]],
  own:list(`San Marcos;galleon;409;Marquis of Peñafiel;marcos
    San Juan Bautista;galleon;343
    San Martín;galleon;477;Duke of Medina Sidonia;martin
    San Juan de Portugal;galleon;500;Juan Martínez de Recalde;recalde
    San Bernardo;galleon;331`)})
const POR=f.squadron('P',{...spain,n:8,name:['',''],fate:'portugal',
  way:[[0,204,570,160,11,{face:215}],[1.07,206,568,160,11,{face:215}],[1.72,285,504,160,11,{face:60}],[2.36,348,465,160,12,{face:60}],[3.02,412,426,160,13,{face:58}],[3.66,488,389,160,13,{face:62}],[4.3,538,379,160,12,{face:55}],[4.95,558,369,235,11,{face:350,curve:14}],[5.6,594,345,235,11,{face:10,curve:14}],[6.4,659,310,235,11,{face:20,curve:14}],[7.1,715,278,240,11,{face:30,curve:10}],[8,782,231,240,11,{face:40}],[9,837,187,240,11,{face:30}]],
  own:{...list(`San Felipe;galleon;532;Francisco de Toledo;felipe
    San Mateo;galleon;397;Diego Pimentel;mateo
    San Luis;galleon;492
    Florencia;galleon;486
    San Cristóbal;galleon;325;Diego Flores de Valdés
    Santiago;galleon;393
    San Pedro;galleon;272
    San Francisco;nao;278`,{0:{then:'4.3 523 413 50; 4.95 531 404 340; 5.51 548 395 350; 6.2 585 363 10; 6.9 635 342 40; 7.4 670 334 60; 8.2 747 335 72; 9 839 323 80',struck:8.9,masts:'m9'},1:{then:'4.3 513 397 50; 4.95 519 384 340; 5.51 538 373 350; 6.2 573 341 10; 6.9 625 318 40; 7.4 662 315 60; 8.2 733 315 72; 9 820 302 80',struck:8.8,masts:'m9'}})}})
const LEV=f.squadron('L',{...spain,kind:'nao',n:8,name:['',''],fate:'levant',
  way:[[0,190,534,160,11,{face:215}],[1.07,192,532,160,11,{face:215}],[1.8,272,464,160,11,{face:55}],[2.36,335,419,160,12,{face:55}],[3.02,404,378,160,13,{face:58}],[3.66,480,339,160,13,{face:62}],[4.3,526,327,170,12,{face:40}],[5.05,554,302,290,11,{face:340,curve:10}],[5.6,596,275,290,11,{face:10,curve:10}],[6.4,660,242,290,11,{face:20,curve:10}],[7.1,711,211,290,11,{face:30,curve:8}],[8,779,169,300,11,{face:40}],[9,825,149,330,9,{face:25}]],
  own:list(`La Rata Encoronada;nao;419;Alonso de Leyva;leyva
    La Regazona;nao;424;Martín de Bertendona
    San Juan de Sicilia;nao;342;Diego Téllez Enríquez;sicilia
    La Trinidad Valencera;nao;360;Alonso de Luzón
    Nuestra Señora de Begoña;nao;297
    La Lavia;nao;274
    San Nicolás Prodaneli;nao;455
    La Juliana;nao;395`)})
const OQU=f.squadron('O',{...spain,kind:'nao',n:8,name:['',''],fate:'oquendo',
  way:[[0,164,606,160,11,{face:215}],[1.07,166,604,160,11,{face:215}],[1.62,232,548,160,11,{face:50}],[2.23,310,490,160,11,{face:55}],[3.02,398,459,160,12,{face:58}],[3.66,481,430,160,12,{face:62}],[4.3,537,423,170,12,{face:50}],[4.95,576,416,190,11,{face:345,curve:10}],[5.6,615,395,190,11,{face:10,curve:10}],[6.4,677,357,190,11,{face:20,curve:10}],[7.1,730,324,190,11,{face:35,curve:8}],[8,797,288,200,11,{face:40}],[9,859,234,210,11,{face:30}]],
  own:list(`Santa Ana;nao;385;Miguel de Oquendo
    María Juan;nao;272;;maria
    Nuestra Señora de la Rosa;nao;297
    Santa Cruz;nao;188
    El Gran Grín;nao;329
    Santiago de Vizcaya;nao;316
    La Concepción de Zubelzu;nao;160
    Duquesa Santa Ana;nao;357`,{1:{then:'4.95 557 425 340; 5.6 593 415 350; 6.4 650 381 10; 7 685 363 30',sunk:7.35,masts:'m9'}})}) 
const HUL=f.squadron('U',{...spain,kind:'urca',look:'merchant',n:10,rows:2,deep:12,name:['',''],fate:'hulks',
  way:[[0,236,506,160,11,{face:215}],[1.07,238,504,160,11,{face:215}],[1.72,306,446,160,12,{face:55}],[2.36,372,399,160,13,{face:55}],[3.02,447,350,160,14,{face:58}],[3.66,530,310,160,14,{face:62}],[4.3,594,321,160,13,{face:62}],[4.95,632,344,240,12,{face:50}],[5.6,671,324,240,12,{face:50}],[6.4,730,294,240,12,{face:50}],[7.1,775,268,240,12,{face:50}],[8,831,230,240,12,{face:40}],[9,873,177,240,10,{face:30}]],
  own:list(`El Gran Grifón;urca;286;Juan Gómez de Medina
    San Salvador;urca;261
    Castillo Negro;urca;273
    Barca de Amburgo;urca;264
    Casa de Paz Grande;urca;225
    San Pedro Mayor;urca;241;;hospital
    El Sansón;urca;231
    La Trinidad de Scala;nao;386;;;armada
    Santa María de Visón;nao;307;;;armada
    Patache;pinnace;43`)})
const GAL=f.squadron('G',{...spain,kind:'galeaza',n:4,name:['',''],fate:'galeaza',
  way:[[0,248,548,160,10,{face:215}],[1.07,249,547,160,10,{face:215}],[1.72,306,488,160,10,{face:60}],[2.36,366,444,160,11,{face:60}],[3.02,439,402,160,12,{face:58}],[3.66,509,364,160,12,{face:62}],[4.3,557,359,160,11,{face:60}],[4.95,580,357,240,11,{face:350}],[5.6,620,333,240,11,{face:10}],[6.4,681,302,240,11,{face:20}],[7.1,733,271,240,11,{face:35}],[8,800,216,240,10,{face:40}],[9,851,161,240,9,{face:30}]],
  own:{0:{name:['San Lorenzo','San Lorenzo'],leader:'Hugo de Moncada',fate:'moncada',masts:'m9',struck:3.95,then:'1.06 214 554 215; 1.3 232 540 90; 1.6 252 528 60; 2 266 526 120; 2.8 262 544 190; 3.15 256 566 165; 9 256 566 165'},1:{name:['La Zúñiga','La Zúñiga']},2:{name:['La Girona','La Girona'],fate:'girona'},3:{name:['La Napolitana','La Napolitana']}}})
for(const [k,b] of BOA.entries())f.ram(3.66+k*.09,3.98,b,GAL[0],k%2?-1:1,[-12,-2,14][k],{out:18,turn:k%2?20:-20,early:.3})

// Broadsides at close range: they sail by to windward, one after the other.
for(const [from,to,a,b,ahead,past,out] of [
  [5.15,5.6,DRA[0],MED[2],-70,60,95],[5.3,5.75,DRA[1],MED[2],-80,65,120],[5.45,5.9,DRA[2],MED[2],-80,70,110],[5.5,5.95,DRA[4],MED[0],-70,70,120],[5.55,6,DRA[5],MED[2],-75,65,115],[5.85,6.3,DRA[3],MED[2],-80,55,130],
  [6.45,6.95,SEY[0],POR[0],-70,55,100],[6.4,6.95,SEY[1],POR[1],-65,60,95],[6.9,7.4,SEY[2],POR[0],-70,60,110],[7,7.5,SEY[3],POR[1],-65,55,115],[6.55,7.15,SEY[4],POR[1],-80,65,170],[7,7.6,SEY[5],OQU[1],-50,30,100],[6.95,7.5,HAW[3],MED[2],-75,60,120],[7.2,7.7,DRA[0],MED[0],-70,55,120]
])f.ram(from,to,a,b,-1,ahead,{out,turn:0,past,early:.85})

const fates={
  howard:['In the squadron of the Lord Admiral, which stays behind at Calais for the galleass','Im Geschwader des Großadmirals, das wegen der Galeasse vor Calais zurückbleibt'],
  ark:['Flagship. Howard leaves the attack to Drake and sends his boats against the San Lorenzo','Flaggschiff. Howard überlässt Drake den Angriff und schickt seine Boote gegen die San Lorenzo'],
  cumberland:['The Earl of Cumberland, a volunteer, fights on board her','Der Earl of Cumberland kämpft als Freiwilliger an Bord'],
  drake:['Follows Drake in the first attack','Folgt Drake beim ersten Angriff'],
  revenge:['Leads the attack. Hit more than forty times, says Van Meteren','Führt den Angriff. Mehr als vierzigmal getroffen, sagt Van Meteren'],
  hawkins:['Follows Hawkins into the middle of the Spanish fleet','Folgt Hawkins mitten in die spanische Flotte'],
  beeston:['Her captain is knighted during the campaign','Ihr Kapitän wird während des Feldzugs zum Ritter geschlagen'],
  hope:['Attacks the María Juan, which sinks','Greift die María Juan an, die dann sinkt'],
  frobisher:['Attacks in the squadron of Frobisher','Greift im Geschwader Frobishers an'],
  seymour:['From the squadron that watched the Narrow Seas','Aus dem Geschwader, das die Meerenge bewachte'],
  wynter:['Fires 500 shot, mostly within hail of the enemy','Gibt 500 Schuss ab, meist in Rufweite des Gegners'],
  fireship:['Filled with pitch and powder, guns loaded. Her crew leaves her in a boat','Mit Pech und Pulver gefüllt, die Geschütze geladen. Die Mannschaft verlässt sie im Boot'],
  boats:['Boats with about a hundred men storm the stranded galleass','Boote mit rund hundert Mann stürmen die gestrandete Galeasse'],
  sidonia:['One of the few that anchor again near the flagship','Eines der wenigen Schiffe, die wieder beim Flaggschiff ankern'],
  martin:['Flagship. Fights almost alone in the morning, until the fleet can close up','Flaggschiff. Kämpft am Morgen fast allein, bis die Flotte aufschließen kann'],
  marcos:['Stands by the flagship from the first shot. Lost on the coast of Ireland','Steht dem Flaggschiff vom ersten Schuss an bei. An der Küste Irlands verloren'],
  recalde:['Carries the most experienced sailor of the fleet','Trägt den erfahrensten Seemann der Flotte'],
  portugal:['One of the royal galleons, the core of the fleet','Eine der königlichen Galeonen, der Kern der Flotte'],
  felipe:['Surrounded and shot to pieces. Drifts onto the banks of Flanders and is taken','Umzingelt und zerschossen. Treibt auf die Bänke Flanderns und wird genommen'],
  mateo:['Refuses to surrender. Drifts ashore and is taken by the Dutch','Weigert sich, sich zu ergeben. Treibt auf und wird von den Niederländern genommen'],
  levant:['A big merchant ship from the Mediterranean, packed with soldiers','Ein großes Handelsschiff aus dem Mittelmeer, voll mit Soldaten'],
  leyva:['Fights her way towards the flagship. Lost on the coast of Ireland','Kämpft sich zum Flaggschiff durch. An der Küste Irlands verloren'],
  sicilia:['Got foul of another ship in the night of the fire ships','In der Nacht der Brander mit einem anderen Schiff verhakt'],
  oquendo:['From the squadrons of Guipúzcoa, Biscay and Andalusia','Aus den Geschwadern von Guipúzcoa, Biskaya und Andalusien'],
  maria:['Sinks in the squall. Eighty men are saved','Sinkt in der Bö. Achtzig Mann werden gerettet'],
  hulks:['A freighter with stores for the army of Parma','Ein Frachter mit Vorräten für das Heer Parmas'],
  hospital:['Later wrecked in Bigbury Bay in Devon','Strandet später in der Bigbury Bay in Devon'],
  galeaza:['A galleass of Naples, with oars, sails and fifty guns','Eine Galeasse aus Neapel, mit Riemen, Segeln und fünfzig Geschützen'],
  girona:['Wrecked in October on the coast of Antrim','Strandet im Oktober an der Küste von Antrim'],
  moncada:['Loses her rudder in the night, runs aground at Calais. Moncada is shot, the town keeps the ship','Verliert in der Nacht das Ruder und läuft vor Calais auf. Moncada fällt, die Stadt behält das Schiff']
}
const northern=[...DRA,...HAW,...FRO],spanish=[...MED,...POR,...LEV,...OQU,...GAL.slice(1)]
const flagship=(from,to,...ids)=>ids.map(i=>`${from} ${to} ${i[0]} ${i[1]}`)
const guns=[...flagship(3.45,4,[BOA[0],GAL[0]],[GAL[0],BOA[1]]),
  ...f.exchange(4.25,4.7,DRA,MED,34),...f.exchange(4.7,5.2,[...DRA,...HAW,...FRO],MED,40),...f.exchange(5.2,5.8,[...northern,...SEY],spanish,34),
  ...f.exchange(5.8,6.4,[...northern,...SEY],spanish,34),...f.exchange(6.4,7.1,[...northern,...SEY,...HOW],spanish,34)]

export default seaBattle({
  id:'armada',title:['The Spanish Armada','Die Spanische Armada'],colours:['#1f6b4a','#b3411f'],
  commands:['Lord Howard of Effingham','Sir Francis Drake','Duke of Medina Sidonia','Juan Martínez de Recalde'],
  plan:{height:780,drawn:true,coast:true},
  armies:[['English fleet','Englische Flotte'],['Spanish Armada','Spanische Armada']],
  phases:[
    [['Sunday evening','Sonntagabend'],['At anchor off Calais','Vor Anker bei Calais'],['After a week of running fights up the Channel the Armada lies off Calais and waits for Parma’s army, which is not ready. The English anchor a long cannon shot to windward.','Nach einer Woche Gefecht im Kanal liegt die Armada vor Calais und wartet auf Parmas Heer, das nicht bereit ist. Die Engländer ankern einen weiten Kanonenschuss in Luv.']],
    [['Midnight','Mitternacht'],['Hell-burners','Höllenbrenner'],['Eight ships full of pitch and powder run down in line with wind and tide, sails set and burning to the mastheads. The Spaniards remember the exploding ships of Antwerp.','Acht Schiffe voll Pech und Pulver treiben in Linie mit Wind und Strom heran, die Segel gesetzt und bis zu den Mastspitzen in Flammen. Die Spanier denken an die Sprengschiffe von Antwerpen.']],
    [['After midnight','Nach Mitternacht'],['Cut the cables!','Kappt die Taue!'],['Not one Spanish ship catches fire. But they have cut their cables, left their anchors on the ground and run into one another in the dark. Most of them drift off towards the banks of Flanders.','Kein spanisches Schiff gerät in Brand. Doch sie haben die Taue gekappt, ihre Anker am Grund gelassen und sind im Dunkeln ineinander gelaufen. Die meisten treiben auf die Bänke Flanderns zu.']],
    [['Monday, dawn','Montag, Morgengrauen'],['The galleass on the sand','Die Galeasse auf dem Sand'],['Medina Sidonia is left with four or five ships. The San Lorenzo has lost her rudder and runs aground under the guns of Calais. Howard turns aside to take her and lets Drake lead.','Medina Sidonia hat noch vier oder fünf Schiffe bei sich. Die San Lorenzo hat ihr Ruder verloren und läuft unter den Kanonen von Calais auf Grund. Howard dreht ab, um sie zu nehmen, und überlässt Drake die Führung.']],
    [['About 7:00','Gegen 7:00'],['Drake attacks','Drake greift an'],['The Revenge bears down on the San Martín and holds her fire until a musket could reach. First the bow guns, then the whole broadside. Ship after ship follows her.','Die Revenge hält auf die San Martín zu und feuert erst auf Musketenschussweite. Erst die Buggeschütze, dann die ganze Breitseite. Schiff auf Schiff folgt ihr.']],
    [['10:00','10:00'],['Off Gravelines','Vor Gravelines'],['About fifty Spanish ships have come back and form a half moon. The English stay to windward, sail past and turn, one broadside after the other. The Spaniards cannot get near enough to board.','Etwa fünfzig spanische Schiffe sind zurück und bilden einen Halbmond. Die Engländer bleiben in Luv, segeln vorbei und wenden, eine Breitseite nach der anderen. Zum Entern kommen die Spanier nicht nahe genug heran.']],
    [['Noon','Mittags'],['San Felipe and San Mateo','San Felipe und San Mateo'],['Two Portuguese galleons are cut off and shot to pieces. An Englishman leaps into the top and offers quarter. A musketeer shoots him, and nobody surrenders.','Zwei portugiesische Galeonen werden abgeschnitten und zerschossen. Ein Engländer springt in den Mars und bietet Schonung an. Ein Musketier erschießt ihn, und niemand ergibt sich.']],
    [['15:00','15:00'],['The squall','Die Bö'],['Fifteen Spanish ships are cut off and nearly out of shot. Then wind and rain sweep over both fleets for a quarter of an hour. The María Juan sinks. The others get away to leeward.','Fünfzehn spanische Schiffe sind abgeschnitten und fast ohne Munition. Da fegen Wind und Regen eine Viertelstunde über beide Flotten. Die María Juan sinkt. Die anderen entkommen nach Lee.']],
    [['18:00','18:00'],['Towards the north','Nach Norden'],['The Armada closes its ranks and runs north-north-east. The English have hardly any powder left and only follow. All night the Spaniards wait for their keels to strike the banks.','Die Armada schließt ihre Reihen und läuft nach Nordnordost. Die Engländer haben kaum noch Pulver und folgen nur. Die ganze Nacht warten die Spanier darauf, dass ihre Kiele auf die Bänke stoßen.']],
    [['Night and Tuesday','Nacht und Dienstag'],['The long way home','Der lange Heimweg'],['The San Felipe and the San Mateo drift ashore in Flanders. Next morning the wind turns and saves the rest. They sail home round Scotland and Ireland, where storms wreck far more ships than the English did.','Die San Felipe und die San Mateo treiben in Flandern auf. Am nächsten Morgen dreht der Wind und rettet die übrigen. Sie segeln um Schottland und Irland heim, wo Stürme weit mehr Schiffe zerstören als die Engländer.']]
  ],
  ships:f.table,fates,sinking:f.sinking,grapples:f.grapples,guns:guns.join(';'),
  fire:Object.fromEntries(FIR.map((c,i)=>[c,[.78+i%4*.03,6]])),
  fights:[[.8,2.1,200,540,['Fire ships','Brander'],[...FIR.slice(0,5),MED[2],GAL[0]].join(' ')],[3.2,4.1,256,566,['San Lorenzo','San Lorenzo'],[GAL[0],BOA[0],HOW[0]].join(' ')],[4.6,5.7,440,355,['Attack on the flagship','Angriff auf das Flaggschiff'],[DRA[0],MED[2],HAW[0],MED[0]].join(' ')],[5.2,7.2,600,340,['Battle of Gravelines','Seeschlacht bei Gravelines'],[POR[0],POR[1],SEY[0],SEY[1],LEV[0],OQU[0],DRA[0],HAW[0]].join(' ')]],
  places:[[318,612,['Calais','Calais']],[60,706,['Calais Cliffs','Klippen von Calais']],[1090,402,['Gravelines','Gravelines']],[640,150,['Strait of Dover','Straße von Dover']]],
  strengthNote:['Men on board by the lists of 1588','Männer an Bord nach den Listen von 1588'],
  sea:{
    printed:0,keep:[[0,0,1200,780]],men:true,metres:20,pace:52000,wind:202,winds:[[0,202],[4.5,202],[6,235],[7,250],[7.3,290],[9,292]],swell:230,moon:false,anchored:true,lanterns:true,ground,
    ensigns:['george','burgundy'],nations:[0,1],sailing:{0:[[2.85,20,.85]],1:[[1.08,20,.85]],...Object.fromEntries(MED.map(c=>[c,[[1.05,2.1,.85],[3.05,20,.8]]])),...Object.fromEntries(FIR.map(c=>[c,[[.55,1.9,.9]]])),[GAL[0]]:[[1.1,2,.6]]},
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,5,290,.4,.5,.4],[.5,-9,305,.45,.5,.4],[.9,-16,350,.5,.5,.4],[2.4,-15,20,.5,.55,.4],[3,2,64,.45,.6,.45],[4,18,82,.45,.65,.35],[5,40,112,.45,.7,.3],[6,54,170,.5,.8,.35],[6.9,46,220,.75,1,.5],[7.15,44,226,.98,1.4,.9],[7.6,38,238,.7,1.3,.5],[8,14,268,.6,1.3,.45],[8.6,-6,290,.7,1.4,.5],[9,4,70,.6,1.2,.45]],
    shots:[[0,[170,570],3000,250,14],[.75,FIR[3],420,60,9],[1.2,FIR[5],330,240,10],[1.7,[230,520],1800,310,12],[2.4,MED[2],420,40,9],[3,GAL[0],700,300,12],[3.6,GAL[0],210,330,12],[4.1,DRA[0],420,320,9],[4.6,[430,380],1500,230,14],[5.2,MED[2],330,200,10],[5.65,MED[2],300,320,9],[6.1,LEV[0],420,280,9],[6.55,POR[0],320,190,10],[6.9,POR[1],300,150,9],[7.2,OQU[1],320,150,9],[7.8,[720,240],2600,200,14],[8.6,MED[2],620,300,10],[9,[790,190],2600,220,16]],
    views:[[['Whole battle','Ganze Schlacht'],[560,360],8000,220,34],[MED[2]],[DRA[0]],[POR[1]],[HOW[0]]]
  },
  totals:[
    [['English fleet','Englische Flotte'],['about 140 ships off Calais, 34 of them the Queen’s','etwa 140 Schiffe vor Calais, davon 34 der Königin'],['no ship but the fire ships, at most 100 men','kein Schiff außer den Brandern, höchstens 100 Mann']],
    [['Spanish Armada','Spanische Armada'],['about 125 ships off Calais of 130 that had left Lisbon','etwa 125 Schiffe vor Calais von 130, die Lissabon verlassen hatten'],['600 dead and 800 wounded by Spanish reports, 4 ships on this day','600 Tote und 800 Verwundete nach spanischen Berichten, 4 Schiffe an diesem Tag']]
  ],
  notes:[
    ['The account follows Julian Corbett, Drake and the Tudor Navy (1898), with the reports of Howard, Wynter and the Spanish captains, and the lists in William Laird Clowes, The Royal Navy, vol. 1. English crews are those of John Pine’s list.','Die Darstellung folgt Julian Corbett, Drake and the Tudor Navy (1898), mit den Berichten Howards, Wynters und der spanischen Kapitäne, und den Listen bei William Laird Clowes, The Royal Navy, Bd. 1. Die englischen Besatzungen stehen in der Liste von John Pine.'],
    ['The ships shown are real ones, about a third of both fleets. What the flagships, the San Lorenzo, the San Felipe, the San Mateo and the María Juan do is documented. The ways of the others are reconstructed.','Die gezeigten Schiffe gab es wirklich, sie sind etwa ein Drittel beider Flotten. Was die Flaggschiffe, die San Lorenzo, die San Felipe, die San Mateo und die María Juan tun, ist belegt. Die Wege der anderen sind rekonstruiert.'],
    ['Dates follow the new calendar. In England it was 28 and 29 July. Names are known for six of the eight fire ships.','Die Daten folgen dem neuen Kalender. In England war es der 28. und 29. Juli. Von den acht Brandern sind sechs mit Namen bekannt.'],
    ['Hulls and masts follow the proportions of the English shipwright Matthew Baker and Spanish rules of the time. Colours are assumed. The coast is that of today without the modern harbours; the banks of Flanders lie beyond the eastern edge.','Rümpfe und Masten folgen den Proportionen des englischen Schiffbauers Matthew Baker und spanischen Regeln der Zeit. Farben sind angenommen. Die Küste ist die heutige ohne die modernen Häfen, die Bänke Flanderns liegen jenseits des östlichen Randes.']
  ],
  links:[['Corbett, Drake and the Tudor Navy, vol. 2','https://archive.org/details/draketudornavywi02corbuoft?q=Gravelines'],['Clowes, The Royal Navy, vol. 1','https://archive.org/details/royalnavyhistory01clowuoft?q=galleass'],['Pine, The Spanish Armada, 1588','https://www.gutenberg.org/ebooks/56927']]
})
