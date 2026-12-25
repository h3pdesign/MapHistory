import {seaBattle} from './build.js'
import {fleets} from './lines.js'
import ground from './ecnomus-ground.js'

// Every ship stands for about five. The lines are described in lines.js.
const f=fleets({end:8,metres:10,drift:[5,2]})
const rome={army:0,kind:'corvus',look:'roman',count:420},punic={army:1,kind:'quinquereme',look:'punic',count:420}
// The wedge: the first and second squadron run back from the two consuls at its point
const ONE=f.squadron('A',{...rome,n:14,name:['First squadron','Erstes Geschwader'],fate:'wedge',
  way:[[0,962,406,330,7,{face:285}],[1,842,408,330,7,{face:285}],[1.7,712,416,332,7,{face:280}],[2.5,520,416,338,7,{face:275}],[3.1,372,412,350,7.5,{face:270}],[3.6,322,410,0,8,{face:270,melee:1}],[4.5,300,408,0,8.5,{face:270,melee:2}],[5.3,288,410,0,8.5,{face:275,melee:3}],[5.75,330,406,10,8.5,{face:70,melee:2}],[6.35,515,350,16,8,{face:70}],[7,700,308,30,7.6,{face:68}],[7.45,744,302,40,7,{face:60}],[8,752,300,40,7,{face:50}]],
  own:{0:{kind:'polyreme',count:500,name:['Six of the consul Manlius','Sechser des Konsuls Manlius'],leader:'Lucius Manlius Vulso',fate:'manlius'},6:{sunk:4.4,fate:'lost'}}})
const TWO=f.squadron('B',{...rome,n:14,name:['Second squadron','Zweites Geschwader'],fate:'wedge',
  way:[[0,962,454,30,7,{face:255}],[1,842,452,30,7,{face:255}],[1.7,712,452,28,7,{face:260}],[2.5,520,472,22,7,{face:265}],[3.1,372,486,10,7.5,{face:270}],[3.6,322,492,0,8,{face:270,melee:1}],[4.45,300,494,0,8.5,{face:270,melee:2}],[4.8,350,494,0,8,{face:90,melee:1}],[5.3,500,502,355,8,{face:90}],[5.9,690,512,350,8,{face:90}],[6.35,812,520,350,8,{face:80,melee:1}],[6.65,848,490,340,8,{face:40,melee:1}],[7.3,866,330,350,7,{face:350}],[8,874,322,350,7,{face:340}]],
  own:{0:{kind:'polyreme',count:500,name:['Six of the consul Regulus','Sechser des Konsuls Regulus'],leader:'Marcus Atilius Regulus',fate:'regulus'},9:{sunk:3.9,fate:'lost'}}})
const TRE=f.squadron('C',{...rome,n:14,name:['Third squadron','Drittes Geschwader'],fate:'third',
  way:[[0,1014,430,270,8],[1,896,430,270,8],[2.5,792,430,270,8],[3.4,768,420,270,8],[3.9,778,350,250,7.6,{face:320}],[4.5,806,252,195,7.2,{face:190}],[5.2,812,236,184,7,{face:182}],[7.4,812,238,184,7,{face:182}],[8,812,248,184,7.4,{face:182}]]})
const HOR=f.squadron('H',{...rome,kind:'transport',look:'merchant',n:8,count:60,name:['Horse transport','Pferdetransporter'],fate:'horses',
  way:[[0,1031,430,270,11],[1,913,430,270,11],[2.5,809,430,270,11],[3.4,786,428,270,11],[3.9,800,432,265,11],[5,812,436,262,11],[8,824,430,262,11]]})
const TRI=f.squadron('D',{...rome,n:18,name:['Fourth squadron, triarii','Viertes Geschwader, Triarier'],fate:'triarii',
  way:[[0,1056,430,270,8.4],[1,938,430,270,8.4],[2.5,836,434,268,8.4],[3.3,824,446,250,8.4],[3.8,828,470,212,8.2],[4.4,840,480,190,8.2,{melee:1}],[5.4,846,474,186,8.2,{melee:2}],[6.4,850,476,186,8.4,{melee:1}],[8,850,484,184,8.6]],
  own:{3:{sunk:4.8,fate:'lost'},12:{sunk:5.4,fate:'lost'},8:{sunk:5.7,fate:'lost'}}})
const MID=f.squadron('K',{...punic,n:28,rows:2,deep:10,name:['Ship of the centre','Schiff der Mitte'],fate:'feint',
  way:[[0,300,440,90,8],[1,440,440,90,8.6],[1.6,470,440,90,8.6],[1.95,462,440,95,8.6,{face:180}],[2.3,410,442,90,8.6,{face:268}],[2.95,262,446,90,8.6,{face:270}],[3.25,232,447,90,8.6,{face:180}],[3.6,262,448,90,8.8,{face:92,melee:1}],[4.5,262,448,90,8.8,{face:92,melee:2}],[5.1,246,450,90,9,{face:120,melee:3}],[5.4,214,452,90,9,{face:240,melee:3}],[6,120,470,90,9,{face:270,melee:2}],[7,62,500,90,9,{face:270}],[8,52,510,90,9,{face:270}]],
  own:{7:{name:['Flagship of Hamilcar','Flaggschiff Hamilkars'],leader:'Hamilcar',fate:'hamilcar'},...Object.fromEntries([[1,4.9],[4,4.6],[10,4.4],[12,4.35]].map(([i,struck])=>[i,{struck,fate:'taken',then:`3.6 ${266} ${448+(i-6.5)*8.8} 92; 4.5 268 ${448+(i-6.5)*8.8} 92; 8 272 ${450+(i-6.5)*8.8} 100`}])),3:{sunk:4.2,fate:'sunk'},9:{sunk:4.4,fate:'sunk'},5:{sunk:5.2,fate:'sunk'}}})
const HAN=f.squadron('R',{...punic,n:24,rows:2,deep:10,name:['Ship of the right wing','Schiff des rechten Flügels'],fate:'hanno',
  way:[[0,300,570,90,9],[1,440,580,90,9.6],[2,470,592,90,9.6],[2.7,600,622,85,9.4],[3.3,752,622,60,9],[3.8,826,560,12,8.8],[4.3,838,522,8,8.8,{melee:1}],[5.4,842,514,6,8.8,{melee:2}],[6.05,846,522,10,8.8,{melee:2}],[6.4,872,566,20,8.8,{face:150,melee:2}],[7,900,700,20,9,{face:170}],[8,900,846,20,9,{face:180}]],
  own:{5:{name:['Flagship of Hanno','Flaggschiff Hannos'],leader:'Hanno',fate:'hannoflag'},2:{sunk:6.8,fate:'sunk',then:'6.3 838 542 14; 6.7 850 552 30; 8 856 556 40'},8:{sunk:6.5,fate:'sunk'},...Object.fromEntries([[1,6.45],[10,6.55]].map(([i,struck])=>[i,{struck,fate:'taken',then:`4.3 ${838} ${522} 8; 6.4 ${838+(i-5.5)*8.8} 520 10; 8 ${842+(i-5.5)*8.8} 524 30`}]))}})
const LEF=f.squadron('L',{...punic,n:18,rows:2,deep:10,name:['Ship of the left wing','Schiff des linken Flügels'],fate:'left',
  way:[[0,340,262,180,9],[1,520,246,180,9],[2.6,540,246,180,9],[3.2,650,268,130,8.6,{face:95}],[3.8,744,298,75,8.4,{face:75}],[4.4,798,300,15,8.2],[5,812,280,4,8,{melee:.6}],[7,812,276,4,8,{melee:.6}],[8,812,284,4,8,{melee:.6}]],
  own:{...Object.fromEntries([1,2,3,4,5,6,7,10,12,14,15].map((i,k)=>[i,{struck:7.1+k*.05,fate:'penned'}])),0:{fate:'slip',then:'7 780 276 4; 7.4 756 240 270; 8 560 232 270'},9:{fate:'slip',then:'7 786 286 4; 7.45 740 250 270; 8 570 246 270'}}})
for(const [from,to,a,b,side,ahead] of [
  [3.7,5.2,ONE[3],MID[1],-1,-8],[3.8,5.3,ONE[6],MID[3],-1,4],[3.7,4.45,TWO[3],MID[10],1,3],[3.75,4.45,TWO[6],MID[12],1,-6],[3.65,5.4,ONE[9],MID[4],1,-4],[3.85,4.45,TWO[1],MID[9],-1,5],
  [4.4,4.95,HAN[3],TRI[3],1,-6],[5,5.5,HAN[7],TRI[12],-1,5],[5.3,5.8,HAN[6],TRI[8],1,2],
  [6.6,6.95,TWO[2],HAN[2],-1,-5]
])f.ram(from,to,a,b,side,ahead,{out:24})
const guns=[...f.exchange(3.5,4.2,[...ONE,...TWO],MID,18),...f.exchange(4.2,5,[...ONE,...TWO],MID,18),...f.exchange(4.2,5,TRI,HAN,18),...f.exchange(5,5.9,TRI,HAN,18),...f.exchange(5.9,6.6,[...TRI,...TWO],HAN,18),...f.exchange(4.6,5.6,TRE,LEF,16),...f.exchange(5.6,7,TRE,LEF,16),...f.exchange(7,7.8,[...ONE,...TWO],LEF,16)]

const fates={
  wedge:['One side of the wedge. Carries 300 rowers and 120 soldiers, and the crow','Eine Seite des Keils. An Bord 300 Ruderer und 120 Soldaten, dazu der Enterhaken, der Rabe'],
  manlius:['Leads the first squadron, comes back with his prizes and relieves the third','Führt das erste Geschwader, kehrt mit seinen Prisen um und befreit das dritte'],
  regulus:['Breaks off when the centre is won, and saves the triarii and the horses','Löst sich, als die Mitte gewonnen ist, und rettet die Triarier und die Pferde'],
  lost:['One of the 24 Roman ships that sink. None is captured','Eines der 24 römischen Schiffe, die sinken. Keines wird erobert'],
  third:['Drops the tow ropes and is driven back against the shore. Only fear of the crows keeps the enemy off','Lässt die Schlepptaue los und wird ans Ufer gedrängt. Nur die Angst vor den Raben hält den Gegner ab'],
  horses:['Towed by a warship of the third squadron','Von einem Kriegsschiff des dritten Geschwaders geschleppt'],
  triarii:['The last line, named after the veterans of the legion','Die letzte Linie, benannt nach den Veteranen der Legion'],
  feint:['Turns on an order from Hamilcar and pretends to flee','Dreht auf Hamilkars Befehl um und täuscht Flucht vor'],
  hamilcar:['Gives the signal to turn on the pursuers. Is beaten first and flees','Gibt das Zeichen zur Wende gegen die Verfolger. Wird als Erster geschlagen und flieht'],
  taken:['Held by the crow and boarded. One of 64 captured ships','Vom Raben festgehalten und geentert. Eines von 64 eroberten Schiffen'],
  sunk:['One of more than 30 Carthaginian ships that sink','Eines von mehr als 30 karthagischen Schiffen, die sinken'],
  hanno:['One of the fastest ships. Goes round to seaward and attacks the triarii','Eines der schnellsten Schiffe. Umgeht den Gegner auf der Seeseite und greift die Triarier an'],
  hannoflag:['Escapes to the open sea when Regulus comes up behind him','Entkommt auf die offene See, als Regulus hinter ihm auftaucht'],
  left:['Lies along the shore at an angle, then falls on the ships that tow the horses','Liegt im Winkel am Ufer und fällt dann über die Schiffe her, die die Pferde schleppen'],
  penned:['Caught between two Roman fleets close to the shore and taken with her crew','Dicht am Ufer zwischen zwei römischen Flotten gefasst und samt Mannschaft erobert'],
  slip:['Slips away close along the shore','Entwischt dicht am Ufer entlang']
}

export default seaBattle({
  id:'ecnomus',title:['Cape Ecnomus','Kap Ecnomus'],colours:['#b23a2e','#1f7f86'],
  commands:['Marcus Atilius Regulus','Lucius Manlius Vulso','Hamilcar','Hanno'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['Romans','Römer'],['Carthaginians','Karthager']],
  phases:[
    [['Morning','Morgens'],['The wedge','Der Keil'],['Rome wants to carry the war to Africa. Four squadrons sail along Sicily in the shape of a wedge, the two consuls at its point, the transports with the horses in the middle.','Rom will den Krieg nach Afrika tragen. Vier Geschwader fahren in Form eines Keils an Sizilien entlang, an der Spitze die beiden Konsuln, in der Mitte die Transporter mit den Pferden.']],
    [['Morning','Morgens'],['A thin line','Eine dünne Linie'],['The Carthaginians block the way with a long single line from the shore far out to sea. Hanno commands the fast ships on the right, Hamilcar the centre.','Die Karthager versperren den Weg mit einer langen Linie vom Ufer weit hinaus auf See. Hanno führt rechts die schnellen Schiffe, Hamilkar die Mitte.']],
    [['Forenoon','Vormittags'],['Hamilcar runs away','Hamilkar läuft davon'],['The consuls charge the centre, and it turns and flees. That is the plan. The point of the wedge races after it, and the slow ships with the horses stay behind.','Die Konsuln stoßen auf die Mitte vor, und diese dreht um und flieht. So ist es geplant. Die Spitze des Keils jagt hinterher, und die langsamen Schiffe mit den Pferden bleiben zurück.']],
    [['Forenoon','Vormittags'],['The signal','Das Signal'],['A signal goes up on Hamilcar’s ship. All together his ships swing round and attack the pursuers. They are faster, row round the Romans and try to ram them from the side.','Auf Hamilkars Schiff geht ein Signal hoch. Alle Schiffe wenden zugleich und greifen die Verfolger an. Sie sind schneller, umrudern die Römer und suchen sie von der Seite zu rammen.']],
    [['Noon','Mittags'],['Three battles at once','Drei Schlachten zugleich'],['Hanno falls on the triarii from the sea. The left wing attacks along the shore, and the third squadron has to let go of its transports. Miles apart, three fleets fight three battles.','Hanno fällt von See her über die Triarier her. Der linke Flügel greift am Ufer an, und das dritte Geschwader muss seine Transporter loslassen. Kilometer voneinander entfernt toben drei Schlachten.']],
    [['Afternoon','Nachmittags'],['The crow','Der Rabe'],['A gangway with an iron spike falls from the Roman bow onto the enemy’s deck and holds him fast. Then the soldiers run across. Hamilcar’s centre has no answer and flees.','Eine Brücke mit eisernem Dorn fällt vom römischen Bug auf das gegnerische Deck und hält es fest. Dann laufen die Soldaten hinüber. Hamilkars Mitte weiß kein Mittel dagegen und flieht.']],
    [['Afternoon','Nachmittags'],['Regulus turns back','Regulus kehrt um'],['Manlius takes the prizes in tow. Regulus gathers what can still row and hurries back to the triarii. Attacked from two sides, Hanno breaks off and makes for the open sea.','Manlius nimmt die Prisen ins Schlepp. Regulus sammelt, was noch rudern kann, und eilt zu den Triariern zurück. Von zwei Seiten angegriffen, bricht Hanno ab und flieht auf die offene See.']],
    [['Late afternoon','Später Nachmittag'],['Fifty ships on the shore','Fünfzig Schiffe am Ufer'],['The third squadron is still penned in against the land. Both consuls come up and close the ring. Fifty Carthaginian ships are taken with their crews, a few slip away along the beach.','Das dritte Geschwader ist noch immer am Land eingeschlossen. Beide Konsuln kommen heran und schließen den Ring. Fünfzig karthagische Schiffe werden samt Mannschaft erobert, einige entwischen am Strand entlang.']],
    [['Evening','Abends'],['The way to Africa','Der Weg nach Afrika'],['Rome repairs its ships and the captured ones and lands in Africa. A year later Regulus is a prisoner there, and a storm destroys the fleet that brings the survivors home.','Rom bessert die eigenen und die erbeuteten Schiffe aus und landet in Afrika. Ein Jahr später ist Regulus dort gefangen, und ein Sturm vernichtet die Flotte, die die Überlebenden heimbringt.']]
  ],
  ships:f.table,fates,sinking:f.sinking,grapples:f.grapples,guns:guns.join(';'),
  fights:[[3.5,5.4,290,450,['Consuls against Hamilcar','Konsuln gegen Hamilkar'],[ONE[0],TWO[0],MID[7],MID[1]].join(' ')],[4,6.7,842,505,['Triarii against Hanno','Triarier gegen Hanno'],[TRI[8],TRI[3],HAN[5],TWO[0]].join(' ')],[4.3,7.8,812,262,['Third squadron at the shore','Drittes Geschwader am Ufer'],[TRE[0],TRE[6],LEF[3],LEF[4]].join(' ')]],
  places:[[660,150,['Ecnomus','Ecnomus']],[960,60,['Sicily','Sizilien']],[320,640,['Strait of Sicily','Straße von Sizilien']]],
  strengthNote:['Men on board by Polybius: 300 rowers and 120 soldiers','Männer an Bord nach Polybios: 300 Ruderer und 120 Soldaten'],
  sea:{
    printed:0,keep:[[0,0,1200,900]],men:true,metres:10,pace:42000,wind:290,swell:270,ensigns:[null,null],nations:[0,1],anchored:true,moon:false,ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,14,92,.2,.3,.35],[2,38,112,.2,.35,.25],[4,64,180,.25,.4,.25],[6,40,248,.3,.45,.25],[7,22,264,.3,.4,.35],[8,5,278,.35,.35,.45]],
    shots:[[0,[985,430],1150,235,17],[.8,ONE[0],420,250,9],[1.5,[600,440],1700,262,16],[2.3,MID[7],460,110,9],[2.9,[340,445],1500,200,14],[3.6,TWO[0],300,230,9],[4.1,HAN[5],420,200,9],[4.6,HOR[3],520,215,13],[5.1,ONE[9],230,320,11],[5.6,TWO[0],380,70,9],[6.2,TRI[8],320,140,10],[6.8,LEF[4],420,200,11],[7.4,[812,275],1000,215,14],[8,[800,360],2600,235,17]],
    views:[[['Whole battle','Ganze Schlacht'],[620,430],5200,230,34],[TWO[0]],[MID[7]],[HAN[5]]]
  },
  totals:[
    [['Romans','Römer'],['330 decked ships, almost 140,000 men','330 gedeckte Schiffe, fast 140 000 Mann'],['24 ships sunk, none captured','24 Schiffe gesunken, keines erobert']],
    [['Carthaginians','Karthager'],['350 ships, more than 150,000 men','350 Schiffe, mehr als 150 000 Mann'],['more than 30 ships sunk, 64 captured','mehr als 30 Schiffe gesunken, 64 erobert']]
  ],
  notes:[
    ['Polybius (book 1, 25 to 28) is the only full account. He wrote about a hundred years later and gives neither the day nor the hour. Many historians think his numbers too high.','Polybios (Buch 1, 25 bis 28) gibt den einzigen vollständigen Bericht. Er schrieb rund hundert Jahre später und nennt weder Tag noch Stunde. Viele Historiker halten seine Zahlen für zu hoch.'],
    ['Each ship shown stands for about five. The movements of the squadrons follow Polybius, the ways of single ships are reconstructed. The distances between the three fights were probably greater.','Jedes gezeigte Schiff steht für etwa fünf. Die Bewegungen der Geschwader folgen Polybios, die Wege einzelner Schiffe sind rekonstruiert. Die drei Kämpfe lagen wohl weiter auseinander.'],
    ['The crow is built after Polybius (book 1, 22): a gangway of 36 feet on a pole at the bow. No ancient picture of it is known. Bronze rams from the battle of the Egadi Islands of 241 BC give the size of the bows.','Der Rabe ist nach Polybios (Buch 1, 22) gebaut: eine Brücke von 36 Fuß an einem Mast im Bug. Kein antikes Bild davon ist bekannt. Bronzerammen aus der Schlacht bei den Ägadischen Inseln von 241 v. Chr. geben die Größe des Bugs vor.'],
    ['Whether the fleets met east or west of the cape is not certain. The coast is that of today without the harbour of Licata.','Ob sich die Flotten östlich oder westlich des Kaps trafen, ist nicht sicher. Die Küste ist die heutige ohne den Hafen von Licata.']
  ],
  links:[['Polybius, Histories 1.25–28','https://www.perseus.tufts.edu/hopper/text?doc=Plb.+1.25']]
})
