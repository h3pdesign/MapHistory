import {seaBattle} from './build.js'
import {fleets} from './lines.js'
import ground from './lepanto-ground.js'

// Every galley stands for about four, the six galleasses for themselves. The lines are described in lines.js.
const f=fleets({end:9,metres:10,drift:[2,1]})
const venice={army:0,kind:'galley',look:'venice',count:400},turk={army:1,kind:'turk',look:'ottoman',count:300}
const LEF=f.squadron('B',{...venice,n:16,name:['Galley of the left wing','Galeere des linken Flügels'],fate:'left',
  way:[[0,530,585,110,5],[.8,585,566,95,5.2],[1.5,604,556,90,5.5],[2.4,618,556,90,5.5],[3,630,554,85,5.6],[3.5,640,548,75,5.7,{melee:.6}],[4.3,650,540,60,5.8,{melee:1}],[5.2,662,536,45,5.9,{melee:1}],[6.2,676,540,40,6,{melee:1}],[7.5,680,548,40,6.2,{melee:1}],[9,640,560,20,6.4]],
  own:{0:{kind:'lantern',count:500,name:['Flagship of Barbarigo','Flaggschiff Barbarigos'],leader:'Agostino Barbarigo',fate:'barbarigo'},1:{name:['Galley of Contarini','Galeere Contarinis'],leader:'Marco Contarini',fate:'contarini'},2:{name:['Galley of Canale','Galeere Canales'],leader:'Antonio da Canale',fate:'nani'},4:{name:['Galley of Nani','Galeere Nanis'],leader:'Frederigo Nani',fate:'nani'},15:{kind:'lantern',count:500,name:['Flagship of Quirini','Flaggschiff Quirinis'],leader:'Marco Quirini',fate:'quirini'},10:{look:'spain',name:['Galley of Naples in the left wing','Neapolitanische Galeere im linken Flügel']},6:{sunk:4.7,fate:'sunk'}}})
const mixed=(ids,look,name)=>Object.fromEntries(ids.map((i,k)=>[i,{look,name:name.map(n=>n+' '+(k+1))}]))
const CEN=f.squadron('C',{...venice,n:16,name:['Venetian galley of the centre','Venezianische Galeere der Mitte'],fate:'centre',
  way:[[0,490,640,110,5],[.8,582,652,95,5.4],[1.5,602,656,90,5.6],[2.4,617,656,90,5.6],[3,630,656,90,5.6],[3.5,642,656,90,5.6],[4.3,645,656,90,5.6,{melee:.6}],[5.2,647,656,90,5.6,{melee:.6}],[6.2,650,656,90,5.6,{melee:.8}],[7.5,655,656,85,5.8,{melee:1.5}],[9,610,640,30,6]],
  own:{...mixed([1,4,11],'spain',['Galley of Naples','Neapolitanische Galeere']),...mixed([5,10,13],'papal',['Papal galley','Päpstliche Galeere']),
    0:{kind:'lantern',look:'merchant',count:450,name:['Flagship of Genoa','Flaggschiff Genuas'],leader:'Ettore Spinola',fate:'parma'},
    7:{kind:'lantern',count:500,name:['Flagship of Venice','Flaggschiff Venedigs'],leader:'Sebastiano Veniero',fate:'veniero'},
    8:{kind:'lantern',look:'spain',count:700,name:['Real, flagship of Don John','Real, Flaggschiff Don Juans'],leader:'Don John of Austria',fate:'real'},
    9:{kind:'lantern',look:'papal',count:500,name:['Flagship of the Pope','Flaggschiff des Papstes'],leader:'Marcantonio Colonna',fate:'colonna'},
    6:{look:'merchant',name:['Flagship of Savoy','Flaggschiff Savoyens'],kind:'lantern',leader:'Leni',fate:'urbino'},
    15:{kind:'lantern',look:'malta',count:450,name:['Flagship of Malta','Flaggschiff Maltas'],leader:'Pietro Giustiniani',struck:6.95,fate:'malta'},14:{look:'malta',name:['Maltese galley','Malteser Galeere'],fate:'maltese'}}})
const REQ=f.squadron('Q',{...venice,kind:'lantern',look:'spain',n:1,count:450,name:['',''],way:[[0,478,652,110,5],[.8,570,659,95,5],[1.5,590,659,90,5],[2.4,605,659,90,5],[3,618,659,90,5],[3.5,634,659,90,5],[6.8,642,659,90,5],[7.5,646,662,85,5],[9,600,650,30,5]],own:{0:{name:['Flagship of Requesens','Flaggschiff des Requesens'],leader:'Luis de Requesens',fate:'requesens'}}})
const RIG=f.squadron('D',{...venice,n:16,name:['Venetian galley of the right wing','Venezianische Galeere des rechten Flügels'],fate:'right',
  way:[[0,425,712,110,5],[.8,560,752,100,5.4],[1.5,596,760,95,5.6],[2.4,614,768,100,5.7],[3,632,782,110,5.8],[3.6,650,798,112,5.9],[4.4,676,814,112,6],[5.2,700,824,108,6.2],[5.8,712,822,90,6.4],[6.4,712,806,40,6.4],[7.2,700,764,5,6.6],[8,680,730,350,6.8],[9,650,690,350,7]],
  own:{...mixed([2,5,8,11],'merchant',['Genoese galley','Genuesische Galeere']),...mixed([3,7,12],'spain',['Sicilian galley','Sizilianische Galeere']),
    14:{kind:'lantern',look:'merchant',count:450,name:['Flagship of Doria','Flaggschiff Dorias'],leader:'Giovanni Andrea Doria',fate:'doria'},
    0:{kind:'lantern',look:'spain',count:450,name:['Flagship of Cardona','Flaggschiff Cardonas'],leader:'Juan de Cardona',fate:'cardona',then:'3 640 742 95; 3.8 668 736 85; 4.6 696 706 40; 5.2 694 684 340; 6 688 676 330; 6.8 690 690 170; 7.4 680 714 200; 8.2 640 700 300; 9 612 680 340'},
    1:{look:'papal',name:['Papal galley of the right wing','Päpstliche Galeere des rechten Flügels'],fate:'gap'},4:{struck:6.9,fate:'gap'}}})
const RES=f.squadron('R',{...venice,n:9,name:['Venetian galley of the reserve','Venezianische Galeere der Reserve'],fate:'reserve',
  way:[[0,372,628,110,6],[.8,470,652,98,7],[1.5,500,660,90,8],[2.4,520,660,90,8],[3.2,545,660,90,8],[4.4,570,660,90,8],[5.4,596,664,95,7],[6.2,606,690,130,7],[6.9,618,712,130,7],[7.5,632,722,120,7.5],[8.2,620,706,340,8],[9,585,660,350,8]],
  own:{4:{kind:'lantern',look:'spain',count:450,name:['Flagship of Santa Cruz','Flaggschiff des Santa Cruz'],leader:'Marquis of Santa Cruz',fate:'santacruz'},1:{look:'spain',name:['Galley of Naples in reserve 1','Neapolitanische Reservegaleere 1']},6:{look:'spain',name:['Galley of Naples in reserve 2','Neapolitanische Reservegaleere 2']},3:{look:'papal',name:['Papal galley of the reserve','Päpstliche Reservegaleere']}}})
// Six galleasses, towed out in pairs before the three divisions
const GAL=f.squadron('G',{army:0,kind:'galleass',look:'venice',n:6,count:700,name:['Galleass','Galeasse'],fate:'galleass',way:[[0,560,600,100,18],[1.5,712,656,90,45],[9,712,656,90,45]],
  own:Object.fromEntries([['Galleass of Ambrogio Bragadin','Galeasse des Ambrogio Bragadin','Ambrogio Bragadin','0 575 566 95; .9 668 541 92; 1.6 706 541 90; 6 712 541 90; 7.5 716 544 80; 9 700 552 60'],['Galleass of Antonio Bragadin','Galeasse des Antonio Bragadin','Antonio Bragadin','0 566 580 95; .9 666 574 92; 1.6 708 576 90; 6 713 576 90; 7.5 718 580 85; 9 704 586 60'],
    ['Galleass of Jacopo Guoro','Galeasse des Jacopo Guoro','Jacopo Guoro','0 545 632 105; .9 662 636 92; 1.6 710 638 90; 6 714 638 90; 7.5 720 640 85; 9 706 640 60'],['Galleass of Francesco Duodo','Galeasse des Francesco Duodo','Francesco Duodo','0 532 650 105; .9 660 676 92; 1.6 710 678 90; 6 714 678 90; 7.5 720 678 90; 9 706 674 60'],
    ['Galleass of Andrea da Pesaro','Galeasse des Andrea da Pesaro','Andrea da Pesaro','0 506 700 110; .9 640 742 95; 1.7 700 752 92; 4 712 756 92; 6 722 760 92; 9 724 752 60'],['Galleass of Pietro Pisani','Galeasse des Pietro Pisani','Pietro Pisani','0 488 722 110; .9 630 780 95; 1.8 696 796 92; 4 708 802 92; 6 716 806 92; 9 718 796 60']]
    .map(([en,de,leader,then],i)=>[i,{name:[en,de],leader,then}]))})
const SIR=f.squadron('S',{...turk,n:14,name:['Galley of Sirocco','Galeere Siroccos'],fate:'sirocco',
  way:[[0,1140,590,265,5.4],[1,1010,582,268,5.4],[2,880,570,270,5.5],[2.6,776,560,272,5.6],[3,710,548,275,5.6,{melee:.6}],[3.5,686,540,262,5.7,{melee:1}],[4.3,692,528,250,5.7,{melee:1}],[5.2,702,522,240,5.8,{melee:1}],[6.2,714,522,230,6,{melee:1}],[9,718,526,230,6,{melee:1}]],
  own:{13:{kind:'lantern',name:['Flagship of Mahomet Sirocco','Flaggschiff des Mehmed Scirocco'],leader:'Mahomet Sirocco',count:500,fate:'siroccoflag',sunk:5.3,then:'2.6 772 508 268; 3 716 512 262; 3.35 684 516 250; 5.3 684 514 245'},
    12:{name:['Galley of Kara Ali','Galeere des Kara Ali'],leader:'Kara Ali',struck:4.6,fate:'taken',then:'2.6 780 514 268; 3 726 518 262; 3.5 700 522 250; 5 698 522 240; 9 700 524 240'},
    2:{struck:5.6,fate:'taken'},4:{struck:5.3,fate:'taken'},6:{struck:5.8,fate:'ashore'},8:{struck:5.5,fate:'ashore'},9:{sunk:5.1,fate:'sunk'},0:{struck:6,fate:'taken'},11:{struck:5.2,fate:'ashore'}}})
const ALI=f.squadron('A',{...turk,n:24,rows:2,deep:9,name:['Galley of the centre','Galeere der Mitte'],fate:'janissaries',
  way:[[0,1130,668,268,6],[1,1000,662,270,6.4],[2,862,658,270,6.8],[2.6,768,656,270,7],[3.1,692,656,270,7],[3.6,687,656,270,7],[4.3,690,656,270,7,{melee:.6}],[5.2,693,656,270,7,{melee:.6}],[6.2,697,656,270,7,{melee:.8}],[9,700,656,268,7.2,{melee:1}]],
  own:{5:{kind:'lantern',name:['Sultana, flagship of Ali Pasha','Sultana, Flaggschiff Ali Paschas'],leader:'Ali Pasha',count:700,struck:6.05,fate:'ali'},6:{kind:'lantern',name:['Flagship of Pertau Pasha','Flaggschiff Pertau Paschas'],leader:'Pertau Pasha',count:500,struck:5.7,fate:'pertau'},
    2:{kind:'lantern',name:['Galley of Karacosh','Galeere des Karakosch'],leader:'Karacosh',count:400,struck:5.4,fate:'karacosh'},8:{name:['Galley of Ali’s sons','Galeere der Söhne Alis'],leader:'Mahomet Bey',struck:6.3,fate:'sons'},10:{name:['Guard ship of Rhodes','Wachschiff von Rhodos'],struck:5.9,fate:'taken'},
    1:{struck:5.5,fate:'taken'},9:{struck:6.2,fate:'taken'},7:{sunk:4.8,fate:'sunk'},3:{struck:6.4,fate:'taken'},17:{kind:'galliot',count:150,name:['Galliot of the janissaries','Galiot der Janitscharen'],struck:6.3,fate:'ladder'}}})
const ULU=f.squadron('U',{...turk,n:22,rows:2,deep:9,name:['Galley of Uluch Ali','Galeere Uluch Alis'],fate:'uluch',
  way:[[0,1130,784,268,6.4],[1,1000,784,268,7],[2,890,792,266,7.4],[3,800,806,262,7.6],[3.8,765,822,262,7.6],[4.8,752,828,268,7.4],[5.4,742,812,290,7],[6,716,762,305,6.4],[6.6,690,728,300,6,{melee:.6}],[7.2,668,724,300,6,{melee:1}],[7.9,660,720,300,6,{melee:1}],[9,650,722,300,6,{melee:1}]],
  own:{7:{sunk:7.6,fate:'sunk'},9:{struck:7.4,fate:'taken'},2:{struck:7.6,fate:'taken'},14:{struck:7.5,fate:'taken'},17:{struck:7.8,fate:'taken'}}})
const FLY=f.squadron('Y',{...turk,n:7,name:['Algerine galley','Algerische Galeere'],fate:'escape',
  way:[[0,1088,734,268,6.4],[1,960,734,268,7],[2,850,742,264,7],[3,776,752,262,7],[4,736,758,265,7],[5,722,756,272,7],[5.7,704,744,288,6.4],[6.2,672,732,292,6.4],[6.6,655,720,322,6,{melee:.6}],[7,644,716,310,6],[7.5,592,738,262,6.5],[8.2,440,760,275,8],[9,250,735,280,9]],
  own:{3:{kind:'lantern',name:['Flagship of Uluch Ali','Flaggschiff Uluch Alis'],leader:'Uluch Ali',count:500,fate:'uluchali'}}})
// Prow to prow: the galleys fight over the spurs, others come alongside.
const face=(from,to,a,b,side=0)=>f.ram(from,to,a,b,1,42,{out:side,turn:180})
face(3.6,6.6,ALI[5],CEN[8],3)
f.ram(3.75,6.2,ALI[17],ALI[5],1,-40,{out:5,turn:0})
f.ram(3.9,6.3,REQ[0],CEN[8],1,-46,{out:3,turn:0})
face(3.7,6,ALI[6],CEN[7],-2);face(3.8,5.8,ALI[4],CEN[9],4)
for(const [from,to,a,b,side] of [[3.7,5.6,ALI[2],CEN[12],3],[3.6,6.3,ALI[8],CEN[4],-4],[3.75,6,ALI[10],CEN[1],3],[3.9,5.9,ALI[1],CEN[13],-3],[3.55,6.2,ALI[9],CEN[2],4]])face(from,to,a,b,side)
face(3.35,5.2,SIR[13],LEF[0],3)
for(const [from,to,a,b,side] of [[3.6,5,SIR[12],LEF[2],-3],[3.5,5.2,SIR[9],LEF[4],4],[3.55,5.4,SIR[4],LEF[9],3],[3.6,5.8,SIR[2],LEF[12],-4]])face(from,to,a,b,side)
f.ram(6.55,7,FLY[3],CEN[15],1,-40,{out:4,turn:0})
f.ram(6.6,7.02,FLY[2],CEN[15],-1,8,{out:18,turn:10})
const league=[...LEF,...CEN,...REQ],ottoman=[...SIR,...ALI]
const guns=[...f.exchange(2.15,2.6,GAL,[...ottoman,...FLY,...ULU],26,false),...f.exchange(2.6,3.05,GAL,[...ottoman,...FLY,...ULU],22,false),...f.exchange(2.9,3.4,league,ottoman,16),...f.exchange(3.4,4.2,league,ottoman,9),...f.exchange(4.2,5.1,league,ottoman,9),...f.exchange(5.1,6,league,ottoman,9),
  ...f.exchange(3.2,4.4,GAL,[...ALI,...ULU,...FLY],30,false),...f.exchange(5.4,6.4,RIG,ULU,26),...f.exchange(6.3,7,[...CEN,...RIG.slice(0,6),...RES],[...FLY,...ULU],14),...f.exchange(7,7.9,[...RIG,...RES,...CEN],[...ULU,...FLY],16)]

const fates={
  left:['Keeps close to the shoals so that nobody can get round','Hält sich dicht an den Untiefen, damit niemand vorbeikommt'],
  barbarigo:['An arrow hits Barbarigo in the left eye while he gives his orders. He dies three days later','Ein Pfeil trifft Barbarigo ins linke Auge, während er Befehle gibt. Drei Tage später stirbt er'],
  contarini:['Comes to help his uncle Barbarigo and is killed','Eilt seinem Onkel Barbarigo zu Hilfe und fällt'],
  nani:['Helps to win back the flagship of the left wing','Hilft, das Flaggschiff des linken Flügels zurückzugewinnen'],
  quirini:['Wheels round and presses the Ottoman wing against the shore','Schwenkt ein und drückt den osmanischen Flügel gegen das Ufer'],
  sunk:['Lost in the battle','Geht in der Schlacht verloren'],
  centre:['Fights in the line of Don John','Kämpft in der Linie Don Juans'],
  parma:['The young Alexander Farnese of Parma leaps from her onto a Turkish galley','Der junge Alessandro Farnese von Parma springt von ihr auf eine türkische Galeere'],
  veniero:['Veniero, 75 years old, boards the flagship of Pertau Pasha and is wounded in the foot','Veniero, 75 Jahre alt, entert das Flaggschiff Pertau Paschas und wird am Fuß verwundet'],
  real:['Sixty oars, 300 arquebusiers. Locked with the Sultana for two hours','Sechzig Riemen, 300 Arkebusiere. Zwei Stunden mit der Sultana verkeilt'],
  colonna:['Fights beside Don John and beats her opponent','Kämpft neben Don Juan und besiegt den Gegner'],
  urbino:['Carries the Prince of Urbino','Trägt den Prinzen von Urbino'],
  malta:['Taken by the Algerines, who take her banner. Santa Cruz wins her back','Von den Algeriern erobert, die ihr Banner mitnehmen. Santa Cruz holt sie zurück'],
  maltese:['One of three galleys of the Order of St John','Eine von drei Galeeren des Johanniterordens'],
  requesens:['Lies astern of Don John and sends him fresh soldiers','Liegt hinter Don Juan und schickt ihm frische Soldaten'],
  right:['Follows Doria to the south and comes late to the fighting','Folgt Doria nach Süden und kommt spät zum Kampf'],
  doria:['Doria stretches his line so as not to be outflanked. The gap he leaves behind nearly costs the battle','Doria dehnt seine Linie, um nicht umfasst zu werden. Die Lücke, die er lässt, hätte fast die Schlacht gekostet'],
  cardona:['Finds no enemy in front of him and falls on Pertau Pasha from behind','Findet keinen Gegner vor sich und fällt Pertau Pascha in den Rücken'],
  gap:['Turns back into the gap. On two such galleys of the Pope and of Savoy hardly anyone survives','Dreht in die Lücke zurück. Auf solchen Galeeren des Papstes und Savoyens überlebt kaum jemand'],
  reserve:['Goes wherever the line is about to break','Geht dorthin, wo die Linie zu brechen droht'],
  santacruz:['Throws his reserve against Uluch Ali and saves the centre','Wirft seine Reserve gegen Uluch Ali und rettet die Mitte'],
  galleass:['A merchant galley turned into a fortress with guns on all sides. Too slow to follow the fight','Eine Handelsgaleere, zur Festung mit Geschützen nach allen Seiten umgebaut. Zu langsam, um dem Kampf zu folgen'],
  sirocco:['From Alexandria and the coasts of Egypt and Syria. Tries to slip past along the shore','Aus Alexandria und von den Küsten Ägyptens und Syriens. Versucht, am Ufer vorbeizuschlüpfen'],
  siroccoflag:['Sinks. Her commander is pulled from the water, badly wounded, and killed','Sinkt. Ihr Befehlshaber wird schwer verwundet aus dem Wasser gezogen und getötet'],
  ashore:['Runs onto the shore, and the crew flees into the hills','Läuft auf das Ufer, und die Mannschaft flieht in die Berge'],
  taken:['Taken. The Christian slaves at her oars are freed','Erobert. Die christlichen Sklaven an ihren Riemen werden frei'],
  janissaries:['Carries janissaries and archers','Trägt Janitscharen und Bogenschützen'],
  ali:['Ali Pasha is killed, and the banner of the Pope goes up on his mast','Ali Pascha fällt, und an seinem Mast steigt das Banner des Papstes auf'],
  pertau:['Taken. The wounded Pasha escapes in a boat','Erobert. Der verwundete Pascha entkommt in einem Boot'],
  karacosh:['The corsair who counted the fleet of the League at night, and counted wrongly','Der Korsar, der nachts die Flotte der Liga zählte und sich verzählte'],
  sons:['Two sons of Ali Pasha, 17 and 13 years old, are taken prisoner','Zwei Söhne Ali Paschas, 17 und 13 Jahre alt, geraten in Gefangenschaft'],
  ladder:['Sends fresh janissaries over ladders to the Sultana','Schickt über Leitern frische Janitscharen auf die Sultana'],
  uluch:['Follows Uluch Ali into the gap and is caught there by the reserve','Folgt Uluch Ali in die Lücke und wird dort von der Reserve gefasst'],
  uluchali:['Born in Calabria, once a galley slave himself. Takes the Maltese flagship, must let her go and escapes','In Kalabrien geboren, einst selbst Galeerensklave. Erobert das Flaggschiff Maltas, muss es loslassen und entkommt'],
  escape:['Gets away to the west with Uluch Ali','Entkommt mit Uluch Ali nach Westen']
}
const flags=(ids,name)=>Object.fromEntries(ids.map(i=>[i,name]))

export default seaBattle({
  id:'lepanto',title:['Lepanto','Lepanto'],colours:['#1f4f9e','#9a1f26'],
  commands:['Don John of Austria','Sebastiano Veniero','Ali Pasha','Uluch Ali'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['Holy League','Heilige Liga'],['Ottoman fleet','Osmanische Flotte']],
  phases:[
    [['7:00','7:00'],['Sails in the east','Segel im Osten'],['The fleet of Spain, Venice and the Pope comes round the islands of the Curzolari. From the masthead the whole Ottoman fleet is seen in the Gulf of Patras. Nobody had counted on so many.','Die Flotte Spaniens, Venedigs und des Papstes kommt um die Inseln der Curzolaren. Vom Mast aus sieht man im Golf von Patras die ganze osmanische Flotte. Mit so vielen hatte niemand gerechnet.']],
    [['9:00','9:00'],['Four hours to form a line','Vier Stunden bis zur Linie'],['Don John is 24 years old. He has the spurs of his galleys sawn off so that the guns can fire lower, and passes along the line in a small boat and speaks to the crews. Six galleasses are towed out in front.','Don Juan ist 24 Jahre alt. Er lässt die Sporne seiner Galeeren absägen, damit die Geschütze tiefer feuern können, und fährt in einem kleinen Boot die Linie ab und spricht zu den Mannschaften. Sechs Galeassen werden nach vorn geschleppt.']],
    [['11:30','11:30'],['The galleasses open fire','Die Galeassen eröffnen das Feuer'],['The wind drops and turns against the Ottomans. Their line rows with drums and cymbals past the six floating fortresses, which fire into it from all sides and tear it apart.','Der Wind schläft ein und dreht gegen die Osmanen. Mit Trommeln und Becken rudert ihre Linie an den sechs schwimmenden Festungen vorbei, die von allen Seiten hineinfeuern und sie zerreißen.']],
    [['12:00','12:00'],['Along the shoals','Entlang der Untiefen'],['Mahomet Sirocco knows these waters. Some of his galleys slip between Barbarigo and the shore, and the Venetian flagship is attacked by up to eight at once.','Mehmed Scirocco kennt dieses Wasser. Einige seiner Galeeren schlüpfen zwischen Barbarigo und dem Ufer durch, und das venezianische Flaggschiff wird von bis zu acht zugleich angegriffen.']],
    [['12:30','12:30'],['Flagship against flagship','Flaggschiff gegen Flaggschiff'],['Ali Pasha steers straight for Don John. The prow of the Sultana runs over the Real as far as the fourth bench. For two hours the two decks are one battlefield, and both sides bring up fresh men over the stern.','Ali Pascha steuert geradewegs auf Don Juan zu. Der Bug der Sultana schiebt sich bis zur vierten Bank über die Real. Zwei Stunden lang sind beide Decks ein einziges Schlachtfeld, und beide Seiten holen über das Heck frische Leute.']],
    [['13:15','13:15'],['Galleys on the beach','Galeeren am Strand'],['The Venetians have closed the way along the shore. Quirini wheels in, slaves break their chains, and Ottoman crews run their galleys aground to reach the hills.','Die Venezianer haben den Weg am Ufer geschlossen. Quirini schwenkt ein, Sklaven sprengen ihre Ketten, und osmanische Mannschaften setzen ihre Galeeren auf Strand, um die Berge zu erreichen.']],
    [['14:00','14:00'],['Ali Pasha falls','Ali Pascha fällt'],['The third assault takes the Sultana. Ali Pasha is dead. In the south Doria has gone too far out, and Uluch Ali turns into the gap with his fresh Algerines.','Der dritte Sturm nimmt die Sultana. Ali Pascha ist tot. Im Süden ist Doria zu weit hinausgefahren, und Uluch Ali dreht mit seinen frischen Algeriern in die Lücke.']],
    [['14:30','14:30'],['Uluch Ali breaks through','Uluch Ali bricht durch'],['He falls on the Maltese flagship from behind and takes her in tow. Santa Cruz comes up with the reserve. Uluch Ali cuts the rope and escapes with a few galleys.','Er überfällt das Flaggschiff Maltas von hinten und nimmt es ins Schlepptau. Da kommt Santa Cruz mit der Reserve. Uluch Ali kappt das Tau und entkommt mit wenigen Galeeren.']],
    [['16:00','16:00'],['Twelve thousand set free','Zwölftausend Befreite'],['Wrecks burn on red water. About 12,000 Christian galley slaves are free. Miguel de Cervantes, who later writes Don Quixote, has lost the use of his left hand.','Wracks brennen auf rotem Wasser. Rund 12 000 christliche Galeerensklaven sind frei. Miguel de Cervantes, der später den Don Quijote schreibt, kann seine linke Hand nicht mehr gebrauchen.']],
    [['Evening','Abends'],['Shelter at Petala','Schutz in Petala'],['The League tows its prizes to the harbour of Petala before the weather breaks. Within a year the Sultan has a new fleet, and Venice gives up Cyprus. But the Ottomans are no longer thought invincible.','Die Liga schleppt ihre Prisen vor dem Wetterumschwung in den Hafen von Petala. Nach einem Jahr hat der Sultan eine neue Flotte, und Venedig tritt Zypern ab. Doch unbesiegbar scheinen die Osmanen nicht mehr.']]
  ],
  ships:f.table,fates,sinking:f.sinking,grapples:f.grapples,guns:guns.join(';'),
  fire:{[ALI[7]]:[4.5,9],[SIR[9]]:[4.7,9],[SIR[6]]:[6.2,9],[ALI[9]]:[6.6,9]},
  fights:[[2.2,3.2,712,610,['Galleasses','Galeassen'],GAL.join(' ')],[3,6,670,530,['Left wing against Sirocco','Linker Flügel gegen Scirocco'],[LEF[0],LEF[2],LEF[4],LEF[15],SIR[13],SIR[12]].join(' ')],[3.6,6.6,664,660,['Real against Sultana','Real gegen Sultana'],[CEN[8],CEN[7],CEN[9],REQ[0],ALI[5],ALI[6]].join(' ')],[6.2,7.9,664,722,['Gap in the south','Lücke im Süden'],[CEN[15],RES[4],RIG[14],FLY[3]].join(' ')]],
  places:[[375,260,['Oxia','Oxia']],[60,400,['Curzolari','Curzolaren']],[930,215,['Mouth of the Achelous','Mündung des Acheloos']],[930,452,['Shoals of Missolonghi','Untiefen von Missolonghi']],[1080,860,['Gulf of Patras','Golf von Patras']]],
  strengthNote:['Men on board, estimated: about 400 on a galley, up to 700 on the flagships','Männer an Bord, geschätzt: rund 400 auf einer Galeere, bis zu 700 auf den Flaggschiffen'],
  sea:{
    printed:1,keep:[[0,0,1200,900]],men:true,metres:10,pace:40000,wind:270,swell:270,anchored:true,ground,
    ensigns:['venice','turkish'],nations:[0,1],
    banners:{...flags([LEF[10],CEN[1],CEN[4],CEN[8],CEN[11],REQ[0],RIG[0],RIG[3],RIG[7],RIG[12],RES[1],RES[4],RES[6]],'burgundy'),...flags([CEN[5],CEN[9],CEN[10],CEN[13],RIG[1],RES[3]],'papal'),...flags([CEN[14],CEN[15]],'malta')},
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,8,102,.3,.3,.4],[1,28,125,.25,.3,.3],[2,44,165,.2,.2,.25],[4,45,185,.2,.2,.3],[6,34,218,.3,.25,.35],[7,29,226,.35,.3,.35],[8,14,245,.5,.45,.4],[9,-3,262,.75,.8,.6]],
    moon:false,
    shots:[[0,[500,640],1700,250,14],[.8,CEN[8],460,60,9],[1.5,[660,650],2000,250,15],[2.2,GAL[3],360,140,9],[2.7,GAL[3],320,320,9],[3.2,LEF[0],300,130,9],[3.8,CEN[8],240,150,10],[4.5,ALI[5],170,330,12],[5.1,SIR[11],360,230,11],[5.7,CEN[8],280,60,11],[6.3,FLY[3],420,240,11],[7,CEN[15],260,140,11],[7.5,[640,722],900,60,14],[8.1,[670,650],1500,150,15],[9,[650,620],2400,200,17]],
    views:[[['Whole battle','Ganze Schlacht'],[680,670],3900,255,30],[CEN[8]],[GAL[3]],[LEF[0]],[FLY[3]]]
  },
  totals:[
    [['Holy League','Heilige Liga'],['about 205 galleys and 6 galleasses','etwa 205 Galeeren und 6 Galeassen'],['about 7,500 dead and 12 to 15 galleys lost','etwa 7500 Tote und 12 bis 15 Galeeren verloren']],
    [['Ottoman fleet','Osmanische Flotte'],['about 210 galleys, 45 galliots and small craft','etwa 210 Galeeren, 45 Galioten und kleine Schiffe'],['up to 30,000 dead or prisoners, 117 galleys divided as prizes','bis zu 30 000 Tote und Gefangene, 117 Galeeren als Beute verteilt']]
  ],
  notes:[
    ['The account follows William Stirling-Maxwell, Don John of Austria (1883), which prints the orders of battle and the reports. Numbers differ from report to report; the times are approximate.','Die Darstellung folgt William Stirling-Maxwell, Don John of Austria (1883), mit den Schlachtordnungen und Berichten im Druck. Die Zahlen schwanken von Bericht zu Bericht, die Uhrzeiten sind ungefähr.'],
    ['Each galley shown stands for about four. The six galleasses and the galleys with a commander are single ships. Where the others stood within their division is assumed.','Jede gezeigte Galeere steht für etwa vier. Die sechs Galeassen und die Galeeren mit Befehlshaber sind einzelne Schiffe. Wo die übrigen in ihrer Abteilung standen, ist angenommen.'],
    ['The real lines reached over some six kilometres, here they are shorter. The shore is that of today; the river Achelous has moved it seawards since 1571.','Die wirklichen Linien waren rund sechs Kilometer lang, hier sind sie kürzer. Das Ufer ist das heutige, der Acheloos hat es seit 1571 nach außen verschoben.'],
    ['The ships follow the measurements of Venetian galleys and the rebuilt Real in the Maritime Museum of Barcelona. Banners are simplified, colours of single galleys assumed.','Die Schiffe folgen den Maßen venezianischer Galeeren und der nachgebauten Real im Schifffahrtsmuseum Barcelona. Banner sind vereinfacht, Farben einzelner Galeeren angenommen.']
  ],
  links:[['Stirling-Maxwell, Don John of Austria, vol. 1, chapter 15','https://archive.org/details/donjohnofaustria01stiruoft?q=galleasses'],['Molmenti, Sebastiano Veniero e la battaglia di Lepanto','https://archive.org/details/molmenti-sebastiano-veniero-e-la-battaglia-di-lepanto']]
})
