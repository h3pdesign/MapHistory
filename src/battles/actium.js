import {seaBattle} from './build.js'
import {fleets} from './lines.js'
import ground from './actium-ground.js'

// Every ship stands for about five. The lines are described in lines.js.
const f=fleets({end:8,metres:10,drift:[6,4]})
const big={army:1,kind:'quinquereme',look:'antony',count:420},small={army:0,kind:'liburnian',look:'roman',count:200}
const six=(from,...ids)=>Object.fromEntries(ids.map((i,k)=>[i,{kind:'polyreme',count:550,name:from.map(n=>n+' '+(k+1))}]))
const NOR=f.squadron('P',{...big,n:14,rows:2,deep:10,name:['Five of Antony’s right wing','Fünfer von Antonius’ rechtem Flügel'],fate:'towers',
  way:[[0,800,524,265,8],[.8,746,492,270,11],[2,742,490,270,11],[2.6,716,488,270,11],[3.2,672,478,270,11],[4,660,470,270,11,{melee:1}],[4.7,650,440,285,12,{melee:1}],[5.4,630,404,285,13,{melee:1}],[6.4,622,400,280,13,{melee:1}],[8,626,406,280,13,{melee:1}]],
  own:{...six(['Great ship of the right wing','Großschiff des rechten Flügels'],0,4,6,9),2:{kind:'polyreme',count:600,name:['Flagship of Antony','Flaggschiff des Antonius'],leader:'Mark Antony',fate:'antony'},5:{kind:'polyreme',count:550,name:['Flagship of Publicola','Flaggschiff des Publicola'],leader:'Gellius Publicola',fate:'publicola'},3:{struck:6.7,fate:'taken'},1:{sunk:7.3,fate:'burnt'}}})
const MID=f.squadron('M',{...big,n:12,rows:2,deep:10,name:['Five of the centre','Fünfer der Mitte'],fate:'towers',
  way:[[0,884,490,255,7],[.8,752,580,268,11],[2,748,580,270,11],[2.6,712,582,270,11],[3.2,668,584,270,11],[4,656,586,270,11,{melee:1}],[4.7,652,592,268,11,{melee:1}],[5.4,650,600,265,11,{melee:1}],[6.4,646,600,265,11,{melee:1}],[8,652,604,265,11,{melee:1}]],
  own:{...six(['Great ship of the centre','Großschiff der Mitte'],0,3,7),2:{leader:'Marcus Octavius',name:['Ship of Marcus Octavius','Schiff des Marcus Octavius']},4:{leader:'Marcus Insteius',name:['Ship of Marcus Insteius','Schiff des Marcus Insteius']},1:{sunk:7.5,fate:'burnt'},5:{struck:6.5,fate:'taken'}}})
const SOU=f.squadron('S',{...big,n:14,rows:2,deep:10,name:['Five of the left wing','Fünfer des linken Flügels'],fate:'towers',
  way:[[0,950,450,222,5.5],[.5,858,560,226,8],[1.05,758,676,266,10],[1.6,754,676,270,11],[2.1,716,678,270,11],[2.7,672,680,270,11],[3.2,652,680,270,11],[4,640,682,268,11,{melee:1}],[4.7,636,688,265,11,{melee:1}],[5.4,634,694,262,11,{melee:1}],[6.4,634,696,262,11,{melee:1}],[8,640,700,262,11,{melee:1}]],
  own:{...six(['Great ship of the left wing','Großschiff des linken Flügels'],1,5,8),3:{kind:'polyreme',count:600,name:['Flagship of Coelius','Flaggschiff des Coelius'],leader:'Coelius',fate:'towers'},2:{struck:6.9,fate:'taken'},4:{sunk:7.2,fate:'burnt'}}})
const EGY=f.squadron('E',{...big,kind:'quinquereme',look:'cleopatra',n:12,rows:3,deep:10,name:['Egyptian ship','Ägyptisches Schiff'],fate:'egypt',
  way:[[0,1032,272,205,6],[.45,988,390,215,6],[.9,914,512,235,8],[1.4,866,582,262,10],[3,858,582,268,10],[4.5,842,576,270,10],[4.9,810,560,274,9],[5.35,690,520,276,8],[5.75,575,528,250,8],[6.2,480,590,228,9],[7,330,710,228,10],[8,170,800,240,10]],
  own:{1:{kind:'polyreme',count:600,name:['Antonias, flagship of Cleopatra','Antonias, Flaggschiff der Kleopatra'],leader:'Cleopatra VII',fate:'cleopatra'},6:{kind:'polyreme',count:550,name:['Second flagship of Egypt','Zweites Flaggschiff Ägyptens'],struck:7.35,fate:'eurycles'}}})
f.squadron('F',{...big,kind:'liburnian',n:1,count:130,name:['Five-oared galley of Antony','Fünfruderer des Antonius'],way:[[0,1010,330,205,5],[.5,960,430,230,5],[1,770,500,270,5]],own:{0:{name:['Five-oared galley of Antony','Fünfruderer des Antonius'],leader:'Mark Antony',fate:'five',
  then:'0 965 398 235; .45 880 470 250; 1 766 494 270; 2 762 492 270; 3.2 692 484 270; 4 680 480 270; 4.7 678 466 270; 5.4 664 470 250; 5.9 580 508 235; 6.4 470 610 226; 7 352 722 230; 8 196 806 240'}}})
const AGR=f.squadron('A',{...small,n:20,rows:2,deep:9,name:['Liburnian of Agrippa','Liburne des Agrippa'],fate:'liburnian',
  way:[[0,540,470,90,10],[.8,586,480,90,10],[2,586,478,90,10],[2.7,600,474,90,10.5],[3.3,628,470,90,11],[4,632,462,90,11,{melee:2}],[4.7,618,430,95,12.5,{melee:2}],[5.4,600,392,95,14,{melee:2}],[6.4,596,390,95,14,{melee:2}],[8,592,396,95,14,{melee:2}]],
  own:{4:{kind:'trireme',name:['Flagship of Agrippa','Flaggschiff des Agrippa'],leader:'Marcus Vipsanius Agrippa',fate:'agrippa'},9:{kind:'trireme',name:['Trireme of Agrippa 1','Triere des Agrippa 1']},14:{kind:'trireme',name:['Trireme of Agrippa 2','Triere des Agrippa 2']},18:{sunk:4.4,fate:'stones'}}})
const ARR=f.squadron('R',{...small,n:18,rows:2,deep:9,name:['Liburnian of the centre','Liburne der Mitte'],fate:'liburnian',
  way:[[0,540,576,90,10],[.8,588,580,90,10],[2,588,580,90,10],[2.7,598,582,90,10],[3.3,622,584,90,10.5],[4,626,588,90,11,{melee:2}],[4.7,622,594,90,11,{melee:2}],[5.4,620,602,88,11,{melee:2}],[6.4,616,602,86,11,{melee:2}],[8,618,606,86,11,{melee:2}]],
  own:{4:{kind:'trireme',name:['Flagship of Arruntius','Flaggschiff des Arruntius'],leader:'Lucius Arruntius',fate:'liburnian'},12:{sunk:4.2,fate:'stones'},10:{kind:'trireme',name:['Trireme of the centre','Triere der Mitte']}}})
const OCT=f.squadron('O',{...small,n:20,rows:2,deep:9,name:['Liburnian of Octavian','Liburne Octavians'],fate:'liburnian',
  way:[[0,536,680,90,10],[.8,582,682,90,10],[1.6,580,682,90,10],[2.2,542,682,90,10],[2.8,562,682,90,10],[3.3,604,682,90,10.5],[4,610,684,88,11,{melee:2}],[4.7,606,690,85,11.5,{melee:2}],[5.4,604,698,82,12,{melee:2}],[6.4,600,700,82,12,{melee:2}],[8,604,704,82,12,{melee:2}]],
  own:{5:{kind:'trireme',name:['Flagship of Octavian','Flaggschiff Octavians'],leader:'Octavian',fate:'octavian'},9:{kind:'trireme',name:['Trireme of Octavian 1','Triere Octavians 1']},13:{kind:'trireme',name:['Trireme of Octavian 2','Triere Octavians 2']}}})
const LAC=f.squadron('L',{...small,n:4,name:['Pursuer','Verfolger'],fate:'pursuer',
  way:[[0,480,770,90,9],[1,530,780,90,9],[2.2,500,780,90,9],[3.3,530,782,90,9],[4.8,536,782,60,9],[5.5,520,770,340,9],[6.1,460,690,262,9],[6.6,388,712,235,8],[7.1,316,758,238,8],[8,206,836,250,8]],
  own:{1:{name:['Ship of Eurycles','Schiff des Eurykles'],leader:'Eurycles of Sparta',fate:'eurycles'}}})
const lead=[[NOR,7,AGR,10],[MID,6,ARR,9],[SOU,7,OCT,10]]
// Two or three light ships hang on one great ship, one on each side. The lines face each other, so the order runs the other way.
for(const [wing,wide,light,row] of lead)for(let j=0;j<wide;j++){
  const k=Math.round((row-1)/2+(wide-1)/2-j)
  if(j%2===0){
    f.ram(3.45+j*.05,4.45+j*.04,light[k],wing[j],1,5,{out:18,turn:180})
    f.ram(3.6+j*.05,4.5+j*.04,light[row+k],wing[j],-1,-4,{out:18,turn:180})
  }else{
    f.ram(5.35+j*.05,7.1,light[k],wing[j],1,4,{out:18,turn:180})
    f.ram(5.6+j*.05,7.15,light[row+k],wing[j],-1,-5,{out:18,turn:180})
  }
}
f.ram(6.95,7.45,LAC[1],EGY[6],1,4,{out:20})
const all=[...AGR,...ARR,...OCT],foes=[...NOR,...MID,...SOU]
const guns=[...f.exchange(3.1,4,all,foes,16),...f.exchange(4,4.9,all,foes,16),...f.exchange(4.9,5.8,all,foes,16),...f.exchange(5.8,6.8,all,foes,16),...f.exchange(6.8,7.9,all,foes,16),...f.exchange(6.5,7.4,LAC,EGY,16)]

const fates={
  towers:['Too heavy to ram. Fights like a castle, with catapults on wooden towers','Zu schwer zum Rammen. Kämpft wie eine Burg, mit Katapulten auf hölzernen Türmen'],
  antony:['Antony leaves her in a light galley when he sees Cleopatra sail','Antonius verlässt sie auf einem leichten Schiff, als er Kleopatra davonsegeln sieht'],
  publicola:['Is drawn north by Agrippa and loses touch with the centre','Wird von Agrippa nach Norden gezogen und verliert die Verbindung zur Mitte'],
  taken:['Surrenders after the flight of Antony','Ergibt sich nach der Flucht des Antonius'],
  burnt:['Set on fire with burning arrows and pots of pitch, burns out and sinks','Mit Brandpfeilen und Pechtöpfen angezündet, brennt aus und sinkt'],
  egypt:['Carries sails into battle, and the treasure of Egypt','Führt im Gefecht Segel mit, und den Schatz Ägyptens'],
  cleopatra:['Golden stern and purple sail, writes Florus. Breaks through the middle of the battle and gets away','Goldenes Heck und purpurnes Segel, schreibt Florus. Bricht mitten durch die Schlacht und entkommt'],
  eurycles:['Eurycles, whose father Antony had beheaded, hunts Antony and takes the other flagship','Eurykles, dessen Vater Antonius enthaupten ließ, jagt Antonius und erobert das andere Flaggschiff'],
  five:['Antony follows Cleopatra with two companions and leaves his fleet behind','Antonius folgt Kleopatra mit zwei Begleitern und lässt seine Flotte zurück'],
  liburnian:['Light and quick. Three or four of them attack one great ship and row away again','Leicht und schnell. Zu dritt oder viert greifen sie ein Großschiff an und rudern wieder davon'],
  agrippa:['Agrippa stretches his line to the north to go round the enemy','Agrippa dehnt seine Linie nach Norden, um den Gegner zu umfassen'],
  octavian:['Backs water at first, to draw the enemy out into the open sea','Rudert anfangs rückwärts, um den Gegner auf die offene See zu locken'],
  stones:['Smashed by stones and iron from above','Von Steinen und Eisen von oben zerschlagen'],
  pursuer:['One of the light ships sent after Cleopatra','Eines der leichten Schiffe, die Kleopatra verfolgen']
}

export default seaBattle({
  id:'actium',title:['Actium','Actium'],colours:['#a8322d','#8a6a1f'],
  commands:['Octavian','Marcus Vipsanius Agrippa','Mark Antony','Cleopatra VII'],
  plan:{height:860,drawn:true,coast:true},
  armies:[['Octavian','Octavian'],['Antony and Cleopatra','Antonius und Kleopatra']],
  phases:[
    [['Dawn','Morgengrauen'],['Out of the gulf','Hinaus aus dem Golf'],['For four days a storm has kept the fleets apart. Now the sea is calm. Antony’s army is hungry and sick, and his ships row out through the narrow mouth of the Ambracian Gulf.','Vier Tage hat ein Sturm die Flotten getrennt. Nun ist die See ruhig. Antonius’ Heer ist hungrig und krank, und seine Schiffe rudern durch die enge Mündung des Ambrakischen Golfs hinaus.']],
    [['Morning','Morgens'],['Eight stades of water','Acht Stadien Wasser'],['Antony’s heavy ships lie in close order before the narrows, as if at anchor. Octavian waits about a mile away. The two armies watch from the shores.','Antonius’ schwere Schiffe liegen in dichter Ordnung vor der Enge, als wären sie verankert. Octavian wartet anderthalb Kilometer entfernt. Von den Ufern sehen beide Heere zu.']],
    [['Noon','Mittags'],['The sea wind','Der Seewind'],['A wind rises from the sea. Antony’s left wing loses patience and rows forward. Octavian opposite lets his ships back water, to draw the enemy away from the narrows.','Wind kommt von See auf. Antonius’ linker Flügel verliert die Geduld und rudert vor. Octavian gegenüber lässt seine Schiffe rückwärts rudern, um den Gegner von der Enge wegzulocken.']],
    [['Early afternoon','Früher Nachmittag'],['The lines meet','Die Linien treffen sich'],['No one rams. Antony’s ships are too slow, and their bronze and iron would break the beaks of the others. The light ships dash in, throw and shoot, and row away.','Niemand rammt. Antonius’ Schiffe sind zu langsam, und an Bronze und Eisen würden die Schnäbel der anderen zerbrechen. Die leichten Schiffe stoßen vor, werfen und schießen und rudern davon.']],
    [['Afternoon','Nachmittags'],['Like the storming of a town','Wie der Sturm auf eine Stadt'],['Three or four of Octavian’s ships hang on each great one. From wooden towers catapults shoot down at them. For a long time nobody has the upper hand.','Drei oder vier von Octavians Schiffen hängen an jedem großen. Von hölzernen Türmen schießen Katapulte auf sie herab. Lange ist nichts entschieden.']],
    [['Afternoon','Nachmittags'],['Cleopatra hoists sail','Kleopatra setzt Segel'],['Agrippa stretches his line to the north, Publicola must follow, and a gap opens in the middle. Sixty Egyptian ships set their sails and run through it with the wind.','Agrippa dehnt seine Linie nach Norden, Publicola muss folgen, und in der Mitte öffnet sich eine Lücke. Sechzig ägyptische Schiffe setzen Segel und laufen mit dem Wind hindurch.']],
    [['Afternoon','Nachmittags'],['Antony follows','Antonius folgt'],['Antony changes to a light galley and goes after Cleopatra. She takes him on board. His men fight on, many of them without knowing that he has left.','Antonius steigt auf ein leichtes Schiff um und eilt Kleopatra nach. Sie nimmt ihn an Bord. Seine Leute kämpfen weiter, viele ohne zu wissen, dass er fort ist.']],
    [['Late afternoon','Später Nachmittag'],['Eurycles and the fire','Eurykles und das Feuer'],['Eurycles of Sparta chases the fugitives and takes one of the two flagships. Behind them Octavian sends for fire. Burning arrows, torches and pots of pitch fly at the great ships.','Eurykles aus Sparta jagt die Fliehenden und erobert eines der beiden Flaggschiffe. Hinter ihnen lässt Octavian Feuer holen. Brandpfeile, Fackeln und Pechtöpfe fliegen auf die Großschiffe.']],
    [['Evening','Abends'],['One master','Ein einziger Herr'],['At the tenth hour the fighting ends. A week later the abandoned army goes over to Octavian. Within a year Antony and Cleopatra are dead, and Egypt is Roman.','Zur zehnten Stunde endet der Kampf. Eine Woche später geht das verlassene Heer zu Octavian über. Binnen eines Jahres sind Antonius und Kleopatra tot, und Ägypten ist römisch.']]
  ],
  ships:f.table,fates,sinking:f.sinking,grapples:f.grapples,guns:guns.join(';'),
  fire:{[NOR[1]]:[6.6,8],[MID[1]]:[6.7,8],[SOU[4]]:[6.5,8],[NOR[4]]:[7,9],[SOU[5]]:[7.1,9],[MID[3]]:[7.3,9]},
  fights:[[3.2,7.8,650,440,['Agrippa against Publicola','Agrippa gegen Publicola'],[AGR[4],AGR[9],NOR[2],NOR[5]].join(' ')],[3.2,7.8,650,690,['Octavian’s wing','Octavians Flügel'],[OCT[5],OCT[9],SOU[3],SOU[4]].join(' ')],[4.9,6,620,530,['Flight of Cleopatra','Flucht der Kleopatra'],[EGY[1],EGY[6],MID[2]].join(' ')],[6.7,7.7,340,730,['Pursuit','Verfolgung'],[LAC[1],EGY[6],EGY[1]].join(' ')]],
  places:[[790,320,['Land of Nicopolis','Land von Nikopolis']],[1080,470,['Actium','Actium']],[1080,230,['Ambracian Gulf','Ambrakischer Golf']]],
  strengthNote:['Men on board, estimated: 420 on a five, up to 600 on the greatest ships, about 200 on a Liburnian','Männer an Bord, geschätzt: 420 auf einem Fünfer, bis zu 600 auf den größten Schiffen, rund 200 auf einer Liburne'],
  sea:{
    printed:1,keep:[[0,0,1200,860]],men:true,metres:10,pace:42000,wind:300,swell:290,ensigns:[null,null],nations:[0,1],anchored:true,fireArrows:true,ground,
    sailing:Object.fromEntries(EGY.map((c,i)=>[c,[[4.85+i%5*.06,i===6?7.2:9]]])),
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,3,80,.3,.25,.45],[1,28,105,.2,.2,.3],[2,58,180,.2,.35,.25],[4,46,225,.25,.5,.25],[6,28,250,.3,.55,.3],[7.3,9,266,.35,.5,.45],[8,-2,275,.4,.4,.5]],
    moon:false,
    shots:[[0,[960,430],1500,70,14],[.9,MID[2],700,310,9],[1.8,[670,580],2200,200,16],[2.6,SOU[3],420,250,9],[3.4,MID[0],260,215,9],[4.1,SOU[1],200,300,10],[4.8,EGY[1],420,250,8],[5.5,EGY[1],300,300,8],[6,[600,520],1700,250,16],[6.6,EGY[6],420,290,9],[7.1,EGY[6],240,330,10],[7.6,SOU[5],300,230,9],[8,[640,560],2200,230,16]],
    views:[[['Whole battle','Ganze Schlacht'],[660,570],4200,250,30],[EGY[1]],[AGR[4]],[NOR[2]]]
  },
  totals:[
    [['Octavian','Octavian'],['250 ships by Plutarch, up to 400 in later writers','250 Schiffe nach Plutarch, bis zu 400 bei späteren Autoren'],['not recorded','nicht überliefert']],
    [['Antony and Cleopatra','Antonius und Kleopatra'],['about 230 ships after the rest was burnt, 20,000 soldiers and 2,000 archers on board','etwa 230 Schiffe, nachdem der Rest verbrannt war, 20 000 Soldaten und 2000 Bogenschützen an Bord'],['at most 5,000 dead and 300 ships taken in the whole campaign, by Plutarch','höchstens 5000 Tote und 300 erbeutete Schiffe im ganzen Feldzug, nach Plutarch']]
  ],
  notes:[
    ['Plutarch (Antony 61 to 68) and Cassius Dio (book 50, 31 to 35) are the sources. The burning of the ships comes from Dio, the pursuit by Eurycles from Plutarch, the purple sail from Florus.','Quellen sind Plutarch (Antonius 61 bis 68) und Cassius Dio (Buch 50, 31 bis 35). Den Brand der Schiffe schildert Dio, die Verfolgung durch Eurykles Plutarch, das purpurne Segel Florus.'],
    ['Each ship shown stands for about five. Only the leaders named by Plutarch are known, not their ships. Where single ships stood is reconstructed.','Jedes gezeigte Schiff steht für etwa fünf. Bekannt sind nur die Anführer, die Plutarch nennt, nicht ihre Schiffe. Wo die einzelnen Schiffe standen, ist rekonstruiert.'],
    ['Whether the flight was treason or the plan from the beginning is still disputed. Taking sails on board speaks for the plan.','Ob die Flucht Verrat war oder von Anfang an Plan, ist bis heute umstritten. Die mitgeführten Segel sprechen für den Plan.'],
    ['The great ships are modelled on the sizes given by ancient authors and on the sockets for bronze rams in Octavian’s monument at Nicopolis. Colours are assumed. The coast is that of today.','Die Großschiffe folgen den Angaben antiker Autoren und den Aussparungen für Bronzerammen an Octavians Denkmal in Nikopolis. Farben sind angenommen. Die Küste ist die heutige.']
  ],
  links:[['Plutarch, Antony 61–68','https://www.perseus.tufts.edu/hopper/text?doc=Plut.+Ant.+61'],['Cassius Dio, Roman History 50.31–35','https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/50*.html']]
})
