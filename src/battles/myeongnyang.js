import {seaBattle} from './build.js'
import {fleets} from './lines.js'
import ground from './myeongnyang-ground.js'

// All thirteen Korean ships are shown, a Japanese one stands for about two or three. The lines are described in lines.js.
const f=fleets({end:8,metres:4,drift:[10,9]})
const korea={army:0,kind:'panokseon',look:'korea',count:130},japan={army:1,kind:'sekibune',look:'japan',count:70}
const YIS=f.squadron('Y',{...korea,n:1,name:['',''],way:[[0,560,235,250,9]],own:{0:{name:['Flagship of Yi Sun-sin','Flaggschiff Yi Sun-sins'],leader:'Yi Sun-sin',fate:'yi',
  then:'0 470 188 200; .7 462 232 170; 1.2 470 268 140; 1.8 478 282 135; 2.8 474 280 130; 3.6 470 276 125; 4.4 474 278 130; 4.9 492 290 135; 5.8 498 296 135; 6.4 520 322 140; 7 585 408 140; 7.5 610 440 140; 8 500 290 320'}}})
const ROK=f.squadron('R',{...korea,n:12,name:['Korean ship','Koreanisches Schiff'],fate:'waits',
  way:[[0,425,190,200,11],[.7,425,196,170,11],[1.2,424,196,150,11],[2,398,178,150,11],[3,398,180,150,11],[4,412,200,145,11],[4.8,430,224,140,11],[5.6,446,246,138,10.5],[6.3,466,268,138,9],[7,520,334,140,7.6],[7.5,540,356,140,7.4],[8,440,240,320,9]],
  own:{0:{name:['Ship of An Wi','Schiff des An Wi'],leader:'An Wi',fate:'anwi',then:'2.6 440 206 150; 3.1 462 244 140; 3.55 482 294 138; 4 486 298 138; 5.6 488 300 138; 6.3 506 318 140; 7 560 384 140; 7.5 586 412 140; 8 484 278 320'},
    1:{name:['Ship of Kim Eung-ham','Schiff des Kim Eung-ham'],leader:'Kim Eung-ham',fate:'kim',then:'2.6 430 200 150; 3.1 446 240 145; 3.6 456 286 135; 5.6 462 290 135; 6.3 494 326 140; 7 558 400 140; 7.5 586 430 140; 8 468 270 320'},
    11:{name:['Ship of Kim Eok-chu','Schiff des Kim Eok-chu'],leader:'Kim Eok-chu',fate:'far',then:'1.2 380 170 150; 2 300 130 150; 4 300 134 150; 5 340 170 140; 6 400 230 140; 7 470 300 140; 7.5 490 320 140; 8 400 210 320'},
    2:{name:['Ship of Song Yeo-jong','Schiff des Song Yeo-jong'],leader:'Song Yeo-jong',fate:'helpers',then:'4.4 440 236 140; 4.9 474 306 130; 5.8 480 308 135; 6.3 512 334 140; 7 572 402 140; 7.5 598 432 140; 8 470 256 320'},
    3:{name:['Ship of Jeong Eung-du','Schiff des Jeong Eung-du'],leader:'Jeong Eung-du',fate:'helpers',then:'4.5 452 230 140; 5 506 290 145; 5.8 508 296 140; 6.3 526 312 140; 7 566 378 140; 7.5 592 412 140; 8 496 268 320'}}})
const FIS=f.squadron('F',{army:0,kind:'boat',look:'black',n:8,count:10,name:['Boat of refugees','Flüchtlingsboot'],fate:'boats',way:[[0,330,90,160,14],[8,330,92,160,14]]})
// Japanese columns come up with the tide
const VAN=f.squadron('K',{...japan,n:15,rows:5,deep:9,name:['Ship of the vanguard','Schiff der Vorhut'],fate:'van',
  way:[[0,672,620,340,8],[.35,686,560,330,7],[.65,652,518,318,7],[1.1,570,412,318,6.5],[1.6,508,326,320,6.5],[2.1,496,314,322,6.6,{melee:.6}],[3,496,314,322,6.6,{melee:.8}],[4,500,320,322,6.6,{melee:.8}],[5,504,324,322,6.6,{melee:1}],[5.8,512,332,322,6.6,{melee:1}],[6.4,546,368,322,6.6,{melee:1.4}],[7,612,446,322,6.6,{face:140,melee:1.4}],[7.5,690,596,340,7,{face:160,melee:1}],[8,700,690,0,9,{face:180}]],
  own:{4:{kind:'sekibune',name:['Flagship of Kurushima','Flaggschiff Kurushimas'],leader:'Kurushima Michifusa',fate:'kurushima',sunk:5.75},
    0:{sunk:5.35,fate:'boarders'},1:{sunk:5.1,fate:'boarders'},2:{sunk:5.5,fate:'boarders'},3:{sunk:4.4,fate:'sunk'},5:{sunk:2.8,fate:'sunk'},7:{sunk:6.2,fate:'sunk'},8:{sunk:6.5,fate:'sunk'},10:{sunk:6.7,fate:'sunk'}}})
const SEC=f.squadron('S',{...japan,n:18,rows:6,deep:9,name:['Ship of the second line','Schiff der zweiten Linie'],fate:'crowd',
  way:[[0,700,690,350,9],[.75,690,602,335,7.5],[1.3,630,482,318,7],[1.9,578,412,318,6.8],[3,566,398,318,6.8,{melee:.6}],[5,570,402,318,6.8,{melee:1}],[5.8,580,414,318,6.8,{melee:1.4}],[6.3,606,448,318,7,{face:200,melee:1.6}],[6.75,656,524,325,7,{face:150,melee:1}],[7.2,700,620,350,7.5,{face:175}],[8,712,730,0,9,{face:180}]],
  own:{1:{sunk:6.4,fate:'sunk'},4:{sunk:6.6,fate:'sunk'},8:{sunk:6.9,fate:'sunk'},11:{sunk:6.1,fate:'sunk'}}})
const TOD=f.squadron('T',{...japan,kind:'atakebune',n:9,rows:3,deep:14,count:160,name:['Great ship','Großes Schiff'],fate:'great',
  way:[[0,720,800,0,12],[.9,706,706,355,12],[2,694,640,345,12],[5,694,640,345,12],[6.4,698,654,345,12],[7,712,720,350,12,{face:180}],[8,720,800,0,12,{face:180}]],
  own:{1:{name:['Flagship of Todo Takatora','Flaggschiff Todo Takatoras'],leader:'Todo Takatora',fate:'todo'}}})
// The boarding of An Wi's ship
f.ram(3.7,5.05,VAN[0],ROK[0],1,2,{out:17,turn:170});f.ram(3.75,4.95,VAN[1],ROK[0],-1,4,{out:17,turn:188});f.ram(3.9,5.2,VAN[2],ROK[0],1,34,{out:4,turn:176})
const koreans=[...YIS,...ROK]
const guns=[...f.exchange(1.6,2.3,YIS,VAN,60),...f.exchange(2.3,3.1,YIS,VAN,60),...f.exchange(3.1,3.7,[...YIS,ROK[0],ROK[1]],VAN,60),...f.exchange(3.7,4.6,[...YIS,ROK[0],ROK[1]],VAN,60),...f.exchange(4.6,5.4,koreans,[...VAN,...SEC],70),...f.exchange(5.4,6.1,koreans,[...VAN,...SEC],80),...f.exchange(6.1,6.8,koreans,[...VAN,...SEC],100),...f.exchange(6.8,7.4,koreans,[...VAN,...SEC],110)]

const fates={
  yi:['Holds the strait alone at first and rakes the enemy with guns and fire arrows. Two dead, three wounded','Hält die Enge zunächst allein und beschießt den Gegner mit Geschützen und Brandpfeilen. Zwei Tote, drei Verwundete'],
  anwi:['Called forward by Yi: An Wi, do you want to die by martial law? Is boarded from three sides and holds out','Von Yi nach vorn gerufen: An Wi, willst du durch das Kriegsrecht sterben? Wird von drei Seiten geentert und hält stand'],
  kim:['Commander of the centre. Hangs back and is threatened with execution, then attacks','Befehlshaber der Mitte. Hält sich zurück, wird mit Hinrichtung bedroht und greift dann an'],
  far:['Drifts far to the rear, almost out of sight','Treibt weit nach hinten, fast außer Sicht'],
  helpers:['Comes up to help An Wi and Yi','Kommt An Wi und Yi zu Hilfe'],
  waits:['Her captain waits behind when he sees the number of the enemy','Ihr Kapitän wartet hinten, als er die Zahl der Gegner sieht'],
  boats:['Refugees who followed the fleet. Later stories say that they were lined up as a second fleet','Flüchtlinge, die der Flotte folgten. Spätere Erzählungen sagen, sie seien als zweite Flotte aufgereiht worden'],
  van:['Comes through the narrows with the tide, ship behind ship','Kommt mit dem Strom durch die Enge, Schiff hinter Schiff'],
  boarders:['Her men swarm onto the ship of An Wi like ants, Yi writes. Destroyed by fire from the flagship','Ihre Männer schwärmen wie Ameisen auf An Wis Schiff, schreibt Yi. Vom Feuer des Flaggschiffs vernichtet'],
  kurushima:['Her commander is killed. A Japanese on Yi’s ship recognises a body in a red coat, and its head is hung from the mast','Ihr Befehlshaber fällt. Ein Japaner auf Yis Schiff erkennt einen Toten im roten Rock, dessen Kopf an den Mast gehängt wird'],
  sunk:['One of 31 ships that are destroyed','Eines von 31 zerstörten Schiffen'],
  crowd:['Cannot turn in the narrows when the current changes','Kann in der Enge nicht wenden, als der Strom kippt'],
  great:['Too big for the strait, waits outside','Zu groß für die Enge, wartet draußen'],
  todo:['Todo Takatora is wounded in the hand','Todo Takatora wird an der Hand verwundet']
}

export default seaBattle({
  id:'myeongnyang',title:['Myeongnyang','Myeongnyang'],colours:['#1f7a5c','#a5352b'],
  commands:['Yi Sun-sin','An Wi','Kurushima Michifusa','Todo Takatora'],
  plan:{height:860,drawn:true,coast:true},
  armies:[['Korea','Korea'],['Japan','Japan']],
  phases:[
    [['Early morning','Früher Morgen'],['Those who seek death','Wer den Tod sucht'],['Korea has thirteen warships left. The evening before, Yi Sun-sin told his captains: who seeks death will live, who seeks life will die. Now the scouts report more ships than they can count.','Korea hat noch dreizehn Kriegsschiffe. Am Abend zuvor sagte Yi Sun-sin seinen Kapitänen: Wer den Tod sucht, wird leben, wer das Leben sucht, wird sterben. Nun melden die Späher mehr Schiffe, als sie zählen können.']],
    [['Morning','Morgens'],['The roaring strait','Die brüllende Meerenge'],['The channel between Jindo and the mainland is 300 metres wide, and the tide runs through it like a river. It carries the Japanese forward. Their great ships are too big and stay outside.','Die Enge zwischen Jindo und dem Festland ist 300 Meter breit, und der Gezeitenstrom schießt hindurch wie ein Fluss. Er trägt die Japaner voran. Ihre großen Schiffe passen nicht hinein und bleiben draußen.']],
    [['Forenoon','Vormittags'],['One ship','Ein einziges Schiff'],['The other captains hang back. Yi’s flagship lies alone in front of the narrows and fires from all sides. His men turn pale. He tells them calmly that even a thousand ships cannot match theirs.','Die anderen Kapitäne bleiben zurück. Yis Flaggschiff liegt allein vor der Enge und feuert nach allen Seiten. Seine Leute werden bleich. Ruhig sagt er ihnen, selbst tausend Schiffe seien dem ihren nicht gewachsen.']],
    [['Late forenoon','Später Vormittag'],['An Wi, do you want to die?','An Wi, willst du sterben?'],['Yi raises the flag that calls his captains. To the first he shouts: do you want to die by martial law? Where will you live if you run away? An Wi rows straight into the enemy.','Yi hisst die Flagge, die seine Kapitäne ruft. Dem ersten ruft er zu: Willst du durch das Kriegsrecht sterben? Wo willst du leben, wenn du fliehst? An Wi rudert mitten in den Feind.']],
    [['Around noon','Gegen Mittag'],['Like ants','Wie Ameisen'],['Three Japanese ships close in on An Wi, and their men climb up her sides. The Koreans strike at them with clubs, long spears and stones until they can hardly lift their arms.','Drei japanische Schiffe umklammern An Wi, und ihre Männer klettern an den Bordwänden hoch. Die Koreaner schlagen mit Keulen, langen Spießen und Steinen auf sie ein, bis sie kaum noch die Arme heben können.']],
    [['Around noon','Gegen Mittag'],['The man in the red coat','Der Mann im roten Rock'],['Yi turns his ship and destroys all three. A Japanese who had come over to him sees a body in the water and knows it: the commander of the vanguard. His head goes up on the mast.','Yi wendet sein Schiff und vernichtet alle drei. Ein Japaner, der zu ihm übergelaufen war, sieht einen Toten im Wasser und erkennt ihn: den Befehlshaber der Vorhut. Sein Kopf kommt an den Mast.']],
    [['Afternoon','Nachmittags'],['The tide turns','Der Strom kippt'],['The water stands still, then it runs the other way, against the Japanese. In the narrows their ships drift into one another. Now all thirteen Korean ships attack with guns and fire arrows.','Das Wasser steht still, dann läuft es andersherum, den Japanern entgegen. In der Enge treiben ihre Schiffe ineinander. Nun greifen alle dreizehn koreanischen Schiffe mit Geschützen und Brandpfeilen an.']],
    [['Afternoon','Nachmittags'],['Thirty-one ships','Einunddreißig Schiffe'],['Thirty-one Japanese ships are destroyed, not one Korean ship is lost. The rest row back the way they came and do not come near again.','Einunddreißig japanische Schiffe sind zerstört, kein koreanisches ist verloren. Die übrigen rudern zurück, wie sie gekommen sind, und wagen sich nicht mehr heran.']],
    [['Evening','Abends'],['Heaven’s luck','Glück des Himmels'],['The water is rough and the enemy still strong. Yi sails to Dangsa Island under the moon and writes in his diary: truly this was the luck of heaven. The way to the Yellow Sea stays closed.','Das Wasser ist rau, und der Gegner bleibt stark. Yi fährt im Mondschein zur Insel Dangsa und schreibt in sein Tagebuch: Das war wahrhaftig das Glück des Himmels. Der Weg ins Gelbe Meer bleibt versperrt.']]
  ],
  ships:f.table,fates,sinking:f.sinking,grapples:f.grapples,guns:guns.join(';'),
  fire:{[VAN[3]]:[4.1,5.2],[VAN[4]]:[5.4,6.5],[VAN[7]]:[5.9,7],[SEC[4]]:[6.2,7.5],[SEC[11]]:[5.8,7],[VAN[10]]:[6.3,7.6]},
  fights:[[1.5,3.4,485,292,['Flagship alone','Flaggschiff allein'],[YIS[0],VAN[0],VAN[4]].join(' ')],[3.4,5.6,490,300,['Fight for An Wi’s ship','Kampf um An Wis Schiff'],[ROK[0],ROK[1],ROK[2],ROK[3],YIS[0],VAN[0],VAN[1],VAN[2]].join(' ')],[5.8,7.5,580,400,['The narrows','In der Enge'],[YIS[0],ROK[4],VAN[8],SEC[1],SEC[4]].join(' ')]],
  places:[[220,560,['Jindo','Jindo']],[900,250,['Haenam','Haenam']],[640,205,['Usuyeong','Usuyeong']],[700,360,['Uldolmok','Uldolmok']]],
  strengthNote:['Men on board, estimated: about 130 on a Korean ship, 70 on a Japanese ship of the middle size','Männer an Bord, geschätzt: rund 130 auf einem koreanischen, 70 auf einem mittleren japanischen Schiff'],
  sea:{
    printed:0,keep:[[0,0,1200,860]],men:true,metres:4,pace:42000,wind:330,swell:320,ensigns:['korea','japan1597'],nations:[0,1],anchored:true,fireArrows:true,ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,6,112,.35,.3,.55],[1,20,128,.3,.4,.4],[3,36,158,.3,.4,.3],[5,41,190,.3,.3,.3],[6,34,218,.35,.5,.3],[7,20,238,.4,.5,.35],[7.7,-4,256,.4,.45,.45],[8,-10,262,.4,.45,.4]],
    moon:[[0,8,280],[7,-5,75],[8,24,88]],
    shots:[[0,[470,200],520,200,14],[.6,[640,520],900,300,18],[1.3,VAN[4],240,130,10],[1.9,YIS[0],190,300,9],[2.7,YIS[0],240,160,13],[3.3,ROK[0],190,320,9],[4,ROK[0],120,40,14],[4.7,ROK[0],150,220,12],[5.3,YIS[0],190,70,10],[6,[520,330],520,320,15],[6.6,SEC[4],240,340,11],[7.2,[590,420],760,320,18],[8,YIS[0],260,240,10]],
    views:[[['Whole battle','Ganze Schlacht'],[540,360],1500,320,30],[YIS[0]],[ROK[0]],[VAN[4]],[TOD[1]]]
  },
  totals:[
    [['Korea','Korea'],['13 warships','13 Kriegsschiffe'],['no ship lost, two dead and three wounded on the flagship','kein Schiff verloren, zwei Tote und drei Verwundete auf dem Flaggschiff']],
    [['Japan','Japan'],['133 warships came into the strait by Yi’s diary','133 Kriegsschiffe fuhren nach Yis Tagebuch in die Enge'],['31 ships destroyed, Kurushima killed','31 Schiffe zerstört, Kurushima gefallen']]
  ],
  notes:[
    ['The source is the war diary of Yi Sun-sin, entry for the 16th day of the ninth month. The Encyclopedia of Korean Culture gives the numbers. Japanese reports speak of fewer ships.','Quelle ist das Kriegstagebuch Yi Sun-sins, Eintrag zum 16. Tag des neunten Monats. Die Zahlen nennt die Enzyklopädie der koreanischen Kultur. Japanische Berichte sprechen von weniger Schiffen.'],
    ['All thirteen Korean ships are shown, a Japanese one stands for two or three. Where the Koreans stood, before or inside the narrows, is still debated.','Alle dreizehn koreanischen Schiffe sind gezeigt, ein japanisches steht für zwei oder drei. Ob die Koreaner vor oder in der Enge standen, wird bis heute diskutiert.'],
    ['The hours follow a model of the tides for that day: strongest current to the north-west about 9:30, slack water about 12:50, strongest current to the south-east about 16:10. The iron chain across the strait appears only in later stories and is not shown.','Die Zeiten folgen einem Gezeitenmodell für jenen Tag: stärkster Strom nach Nordwesten gegen 9:30, Stillwasser gegen 12:50, stärkster Strom nach Südosten gegen 16:10. Die eiserne Kette über die Enge kommt erst in späteren Erzählungen vor und fehlt hier.'],
    ['The ships follow drawings in Korean and Japanese books of the 18th century, with the measurements found by modern research. There were no turtle ships left. Colours and badges are assumed; the coast is that of today.','Die Schiffe folgen Zeichnungen in koreanischen und japanischen Büchern des 18. Jahrhunderts mit den Maßen der heutigen Forschung. Schildkrötenschiffe gab es keine mehr. Farben und Abzeichen sind angenommen, die Küste ist die heutige.']
  ],
  links:[['Encyclopedia of Korean Culture, Myeongnyang','https://encykorea.aks.ac.kr/Article/E0018250'],['Tidal currents in the strait on the day of the battle','https://koreascience.or.kr/article/JAKO201521839156458.page?&lang=en']]
})
