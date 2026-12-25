import {seaBattle} from './build.js'
import {fleets} from './lines.js'
import ground from './salamis-ground.js'

// Every ship stands for about ten to twenty. The lines are described in lines.js.
const f=fleets({end:9,metres:6,drift:[14,5]})
const greek={army:0,kind:'trireme',look:'greek',count:200},persian={army:1,kind:'phoenician',look:'phoenician',count:230}
// Greeks: the Athenians on the left opposite the Phoenicians, Spartans and Aeginetans on the right
const ATH=f.squadron('A',{...greek,n:18,rows:2,deep:14,name:['Athenian ship','Athenisches Schiff'],fate:'athens',
  way:[[0,528,604,0,15],[.8,532,600,0,15],[1.6,540,560,0,15],[2.3,540,548,0,15],[2.9,540,584,0,15],[3.3,545,540,0,15],[3.8,550,502,0,15.5],[4.6,560,488,0,16,{melee:3}],[5.4,575,470,0,17,{melee:5}],[6.2,610,458,20,18,{melee:6}],[7,690,470,80,18,{melee:6}],[7.8,820,545,100,17,{melee:5}],[8.4,850,570,120,16],[9,800,575,250,15]],
  own:{4:{name:['Trireme of Ameinias','Triere des Ameinias'],leader:'Ameinias of Pallene',fate:'ameinias',then:'2.3 543 548 0; 2.8 543 556 0; 3.05 546 510 5; 3.3 549 478 10; 4.4 552 476 20; 5 590 466 60; 5.8 690 470 80; 6.4 760 482 95; 7 800 505 110; 7.8 880 560 110; 9 850 590 250'},
    11:{name:['Flagship of Themistocles','Schiff des Themistokles'],leader:'Themistocles',fate:'themis'},
    2:{sunk:5.3,fate:'greeklost'},7:{sunk:5.05,fate:'samothrace'}}})
const MID=f.squadron('M',{...greek,n:10,rows:2,deep:14,name:['Ship of the allies','Schiff der Verbündeten'],fate:'allies',
  way:[[0,672,612,0,15],[.8,674,608,0,15],[1.6,682,566,0,15],[2.3,682,554,0,15],[2.9,682,590,0,15],[3.4,686,540,0,15],[3.9,690,508,0,15],[4.7,695,496,0,16,{melee:3}],[5.5,705,482,5,16,{melee:5}],[6.3,725,474,30,17,{melee:6}],[7,790,500,90,17,{melee:5}],[7.8,860,555,110,16],[9,760,600,260,15]],
  own:{0:{name:['Megara 1','Megara 1']},1:{name:['Megara 2','Megara 2']},2:{name:['Chalcis 1','Chalkis 1']},3:{name:['Chalcis 2','Chalkis 2']},4:{name:['Sicyon','Sikyon']},5:{name:['Naxos','Naxos'],leader:'Democritus',fate:'naxos'},6:{name:['Ambracia','Ambrakia']},7:{name:['Eretria','Eretria'],sunk:6.1,fate:'greeklost'},8:{name:['Croton','Kroton'],leader:'Phayllus',fate:'croton'},9:{name:['Epidaurus','Epidauros']}}})
const RIG=f.squadron('S',{...greek,n:7,name:['Aegina','Aigina'],fate:'aegina',
  way:[[0,790,624,0,15],[.8,792,620,0,15],[1.6,800,578,5,15],[2.3,802,566,5,15],[2.9,798,600,5,15],[3.4,806,548,5,15],[3.9,812,524,5,15],[4.7,818,516,10,16,{melee:3}],[5.6,832,520,30,17,{melee:4}],[6.4,868,580,60,18,{melee:3}],[7.2,890,622,40,20],[7.8,900,620,40,20],[9,870,610,300,15]],
  own:{0:{name:['Flagship of Eurybiades','Schiff des Eurybiades'],leader:'Eurybiades',fate:'sparta'},1:{name:['Sparta','Sparta'],fate:'sparta'},4:{name:['Trireme of Polycritus','Triere des Polykritos'],leader:'Polycritus',fate:'polycritus'}}})
const COR=f.squadron('C',{...greek,n:4,name:['Corinth','Korinth'],fate:'corinth',
  way:[[0,490,560,340,8],[1,484,490,330,9],[2,440,410,340,10],[3,412,290,350,10],[3.6,410,260,20,10],[4.4,440,350,150,11],[5.4,496,450,130,13],[6.2,560,470,100,15,{melee:4}],[7,640,470,90,16,{melee:4}],[8,740,520,110,16],[9,660,590,250,15]],
  own:{0:{name:['Flagship of Adeimantus','Schiff des Adeimantos'],leader:'Adeimantus'}}})
const PHO=f.squadron('P',{...persian,n:18,rows:3,deep:13,name:['Phoenician ship','Phönizisches Schiff'],fate:'phoenicia',
  way:[[0,1000,596,285,13],[.8,900,560,290,13],[1.5,742,495,290,13],[2.1,600,456,260,14],[2.6,556,458,190,16],[3.2,552,466,180,16],[4,554,464,180,16,{melee:2,deep:11}],[4.8,560,456,180,16,{melee:4,deep:10}],[5.6,580,446,170,17,{melee:6,deep:10}],[6.3,660,446,100,17,{melee:6,face:95}],[7,770,470,100,16,{melee:7}],[7.8,960,570,105,15,{melee:6}],[8.4,1080,620,105,14,{melee:4}],[9,1150,640,100,13]],
  own:{0:{sunk:5.9},1:{name:['Sidonian ship with the great stern','Sidonisches Schiff mit hohem Heck'],sunk:4.4,fate:'first'},2:{leader:'Tetramnestus',name:['Flagship of Sidon','Flaggschiff von Sidon'],fate:'sidon'},3:{sunk:4.9},5:{sunk:5.2},8:{sunk:6.2},10:{sunk:6.6,fate:'beached'}}})
const CEN=f.squadron('K',{...persian,kind:'phoenician',look:'ionian',n:18,rows:3,deep:13,name:['Cypriot ship','Zyprisches Schiff'],fate:'cyprus',
  way:[[0,1072,616,285,13],[.8,985,592,288,13],[1.5,860,540,290,13],[2.1,745,480,280,14],[2.7,698,466,190,16],[3.3,694,472,180,16],[4,694,476,180,16,{melee:2,deep:11}],[4.8,698,466,180,16,{melee:4,deep:10}],[5.6,712,456,170,17,{melee:6,deep:10}],[6.3,770,464,110,17,{melee:6,face:100}],[7,875,520,105,16,{melee:7}],[7.8,1030,600,105,15,{melee:6}],[8.4,1110,615,105,14,{melee:4}],[9,1160,612,100,12]],
  own:{...Object.fromEntries([6,7,8,9,10,11].map((k,i)=>[k,{name:['Cilician ship '+(i+1),'Kilikisches Schiff '+(i+1)]}])),...Object.fromEntries([12,13,14].map((k,i)=>[k,{name:['Lycian ship '+(i+1),'Lykisches Schiff '+(i+1)]}])),...Object.fromEntries([15,16,17].map((k,i)=>[k,{name:['Pamphylian ship '+(i+1),'Pamphylisches Schiff '+(i+1)]}])),
    1:{sunk:4.8},4:{sunk:5.5},9:{sunk:6.4,name:['Cilician ship 4','Kilikisches Schiff 4']}}})
const ION=f.squadron('I',{...persian,kind:'trireme',look:'ionian',n:18,rows:3,deep:13,name:['Ionian ship','Ionisches Schiff'],fate:'ionia',
  way:[[0,1140,628,285,13],[.8,1066,612,288,13],[1.5,965,572,290,13],[2.1,868,515,280,14],[2.7,824,488,195,16],[3.3,820,490,185,16],[4,822,490,185,16,{melee:2,deep:11}],[4.8,828,482,185,16,{melee:4,deep:10}],[5.6,846,480,170,17,{melee:5,deep:10}],[6.3,900,506,115,17,{melee:6,face:105}],[7,985,560,110,16,{melee:6}],[7.8,1090,608,105,14,{melee:5}],[8.4,1130,606,100,13,{melee:3}],[9,1165,590,95,11]],
  own:{1:{name:['Flagship of Ariabignes','Schiff des Ariabignes'],kind:'phoenician',leader:'Ariabignes',sunk:5.1,fate:'ariabignes'},3:{name:['Samothracian ship','Schiff aus Samothrake'],fate:'samos',then:'4 800 492 185; 4.7 640 480 260; 5 600 470 265; 5.4 606 462 90; 6.2 720 470 95',sunk:6.3},
    4:{name:['Samian ship of Theomestor','Samisches Schiff des Theomestor'],leader:'Theomestor',fate:'theomestor'},
    8:{name:['Ship of Calynda','Schiff aus Kalynda'],leader:'Damasithymus',sunk:6.2,fate:'calynda'},9:{name:['Ship of Artemisia','Schiff der Artemisia'],leader:'Artemisia',kind:'phoenician',fate:'artemisia',then:'5.6 850 462 170; 6 880 474 110; 6.5 940 500 105; 7.2 1050 560 105; 8 1130 588 100; 9 1172 580 95'},
    12:{name:['Carian ship 1','Karisches Schiff 1']},13:{name:['Carian ship 2','Karisches Schiff 2'],sunk:6.7},14:{name:['Aeolian ship 1','Äolisches Schiff 1']},15:{name:['Aeolian ship 2','Äolisches Schiff 2']},16:{name:['Hellespontine ship 1','Schiff vom Hellespont 1']},17:{name:['Hellespontine ship 2','Schiff vom Hellespont 2'],sunk:7.2,fate:'ambush'}}})
const all=[...ATH,...MID,...RIG],foes=[...PHO,...CEN,...ION]

const fates={
  athens:['Of the 180 Athenian ships. They fight on the left against the Phoenicians','Eine der 180 athenischen Trieren. Sie kämpfen links gegen die Phönizier'],
  ameinias:['The first to attack, says the Athenian story. Later she hunts Artemisia without knowing it','Nach athenischer Erzählung das erste Schiff im Angriff. Später jagt es unwissentlich Artemisia'],
  themis:['Carries the man whose message lured the Persians into the strait','Trägt den Mann, dessen Botschaft die Perser in die Meerenge lockte'],
  greeklost:['Lost, but most of her men swim to Salamis','Verloren, doch die meisten Männer schwimmen nach Salamis'],
  samothrace:['Sunk by a ship from Samothrace','Von einem Schiff aus Samothrake versenkt'],
  allies:['Holds the middle of the Greek line','Hält die Mitte der griechischen Linie'],
  naxos:['Sent to serve the Persians, but went over to the Greeks','Sollte den Persern dienen, ging aber zu den Griechen über'],
  croton:['The only ship from the west, from Croton in Italy','Das einzige Schiff aus dem Westen, aus Kroton in Italien'],
  aegina:['Lies in wait in the strait and catches ships on the run. Aegina won the prize for bravery','Lauert in der Meerenge auf Fliehende. Aigina erhielt den Preis der Tapferkeit'],
  sparta:['Holds the right wing, the place of honour','Hält den rechten Flügel, den Ehrenplatz'],
  polycritus:['Rams a ship of Sidon and calls out to Themistocles: do we side with the Persians?','Rammt ein Schiff aus Sidon und ruft Themistokles zu: Halten wir es mit den Persern?'],
  corinth:['Fled at the start, said the Athenians. The rest of Greece denied it','Floh zu Beginn, sagten die Athener. Das übrige Griechenland bestritt es'],
  phoenicia:['From Tyre, Sidon or Arados, the best ships of the Persian fleet','Aus Tyros, Sidon oder Arados, die besten Schiffe der persischen Flotte'],
  first:['Loses her stern to the first ram of the day','Verliert durch den ersten Rammstoß des Tages ihr Heck'],
  sidon:['Carries the king of Sidon','Trägt den König von Sidon'],
  beached:['Runs ashore below the throne of Xerxes','Läuft unter dem Thron des Xerxes auf Grund'],
  cyprus:['Cyprus and southern Asia Minor served the Great King','Zypern und das südliche Kleinasien dienten dem Großkönig'],
  ionia:['A Greek ship from Asia Minor in Persian service','Ein griechisches Schiff aus Kleinasien in persischem Dienst'],
  ariabignes:['Admiral and brother of Xerxes. Falls in the fighting','Admiral und Bruder des Xerxes. Fällt im Kampf'],
  samos:['Sinks an Athenian ship, is rammed herself, and her javelin men take the ship that did it','Versenkt ein athenisches Schiff, wird selbst gerammt, und ihre Speerwerfer erobern den Angreifer'],
  theomestor:['Takes Greek ships and becomes tyrant of Samos for it','Erobert griechische Schiffe und wird dafür Tyrann von Samos'],
  calynda:['Sunk by Artemisia, her own ally. No one on board survives','Von der eigenen Verbündeten Artemisia versenkt. Niemand an Bord überlebt'],
  artemisia:['The queen of Halicarnassus escapes by ramming a friend. Xerxes: my men have become women, and my women men','Die Königin von Halikarnassos entkommt, indem sie ein befreundetes Schiff rammt. Xerxes: Meine Männer sind zu Frauen geworden, meine Frauen zu Männern'],
  ambush:['Caught by the ships of Aegina on the way out','Beim Auslaufen von den Schiffen Aiginas gefasst']
}
const [A,M,S,P,K,I]=[ATH,MID,RIG,PHO,CEN,ION]
for(const [from,to,a,b,side,ahead] of [
  [3.35,4.3,A[4],P[1],1,-15],
  [4.1,4.6,A[1],P[3],-1,-6],
  [4.3,4.9,M[1],K[1],1,2],
  [4.2,5,A[6],P[5],1,-7],
  [4.75,5.2,S[1],I[1],-1,3],
  [4.95,5.25,I[3],A[7],-1,-9],
  [5.1,5.7,M[3],K[4],-1,-5],
  [5.35,6,A[8],P[0],1,4],
  [5.7,6.35,COR[2],P[8],1,-3],
  [5.95,6.4,I[9],I[8],1,-2],
  [6,6.5,M[2],K[9],1,6],
  [6.15,6.6,S[2],I[3],1,-4],
  [6.35,6.9,A[0],P[10],1,3],
  [6.45,7,S[5],I[13],1,3],
  [7.2,7.7,S[4],I[17],-1,8]
])f.ram(from,to,a,b,side,ahead)
const guns=[...f.exchange(3.2,4,all,foes,34),...f.exchange(4,4.9,all,foes,32),...f.exchange(4.9,5.8,all,foes,32),...f.exchange(5.8,6.6,[...all,...COR],foes,26),...f.exchange(6.6,7.6,[...all,...COR],foes,30)]

export default seaBattle({
  id:'salamis',title:['Salamis','Salamis'],colours:['#2459a8','#8a3a86'],
  commands:['Eurybiades','Themistocles','Ariabignes','Xerxes'],
  plan:{height:860,drawn:true,coast:true},
  armies:[['Greeks','Griechen'],['Persian fleet','Persische Flotte']],
  phases:[
    [['Night','Nacht'],['Into the trap','In die Falle'],['Themistocles has sent word to Xerxes that the Greeks want to flee. The Persian fleet rows all night to close the strait between Salamis and Attica. Its crews get no sleep.','Themistokles hat Xerxes melden lassen, die Griechen wollten fliehen. Die ganze Nacht rudert die persische Flotte, um die Meerenge zwischen Salamis und Attika zu sperren. Ihre Mannschaften schlafen nicht.']],
    [['Daybreak','Tagesanbruch'],['The paean','Der Paian'],['The Persian squadrons turn into the narrows. A trumpet sounds, and from Salamis comes a song: On, sons of the Greeks, free your country! Aeschylus, who fought here, heard the rocks answer.','Die persischen Geschwader schwenken in die Enge. Eine Trompete ertönt, und von Salamis kommt ein Gesang: Auf, Söhne der Griechen, befreit das Vaterland! Aischylos, der hier kämpfte, hörte die Felsen antworten.']],
    [['Morning','Morgens'],['The Greeks back water','Die Griechen rudern zurück'],['The Phoenicians face the Athenians, the Ionians the Spartans. The Greeks row backwards towards their shore, as if they lost heart. The Persian line follows deeper into the strait.','Die Phönizier stehen den Athenern gegenüber, die Ionier den Spartanern. Die Griechen rudern rückwärts auf ihr Ufer zu, als verließe sie der Mut. Die persische Linie folgt ihnen tiefer in die Meerenge.']],
    [['Morning','Morgens'],['The first ram','Der erste Rammstoß'],['Ameinias of Pallene drives his ship out of the line into a Phoenician and cannot get free. Others come to help him, and the whole line attacks.','Ameinias von Pallene stößt aus der Linie vor und rammt einen Phönizier, kommt aber nicht mehr frei. Andere eilen ihm zu Hilfe, und die ganze Linie greift an.']],
    [['Morning','Morgens'],['Too many ships','Zu viele Schiffe'],['The strait is full. The Persian ships behind press forward to show the king what they can do, and those in front cannot turn. Bronze beaks shear off rows of oars.','Die Meerenge ist voll. Die hinteren persischen Schiffe drängen vor, um dem König ihre Taten zu zeigen, und die vorderen können nicht mehr wenden. Bronzene Schnäbel scheren ganze Ruderreihen ab.']],
    [['Midday','Mittags'],['A brother of the king falls','Ein Bruder des Königs fällt'],['Ariabignes, admiral and brother of Xerxes, is killed. Persians who fall into the water drown, because few of them can swim. Greeks swim across to Salamis.','Ariabignes, Admiral und Bruder des Xerxes, fällt. Perser, die ins Wasser stürzen, ertrinken, weil kaum einer schwimmen kann. Griechen schwimmen hinüber nach Salamis.']],
    [['Afternoon','Nachmittags'],['Artemisia escapes','Artemisia entkommt'],['The Phoenician line breaks. Artemisia of Halicarnassus is hunted by an Athenian ship and rams an ally that lies in her way. The hunter takes her for a friend and turns off. Xerxes on his hill thinks she has sunk a Greek.','Die phönizische Linie zerbricht. Artemisia von Halikarnassos wird von einer athenischen Triere gejagt und rammt ein verbündetes Schiff, das ihr im Weg liegt. Der Verfolger hält sie für eine Freundin und dreht ab. Xerxes auf seinem Hügel glaubt, sie habe einen Griechen versenkt.']],
    [['Afternoon','Nachmittags'],['The Aeginetans wait','Die Aigineten warten'],['Everyone who can flees towards Phaleron. Outside the narrows the ships of Aegina fall on them from the side. Who escapes the Athenians runs into the Aeginetans.','Wer kann, flieht nach Phaleron. Vor der Enge fallen ihnen die Schiffe Aiginas in die Flanke. Wer den Athenern entgeht, läuft den Aigineten in die Arme.']],
    [['Evening','Abends'],['Psyttaleia','Psyttaleia'],['Aristides lands with hoplites on the little island and kills the Persian troops there. The west wind carries the wrecks to the coast of Attica.','Aristeides landet mit Hopliten auf der kleinen Insel und tötet die persischen Truppen dort. Der Westwind treibt die Wracks an die Küste Attikas.']],
    [['Night','Nacht'],['The king goes home','Der König geht heim'],['The Persian fleet leaves for the Hellespont, and Xerxes follows with a part of his army. Without the fleet Greece cannot be held.','Die persische Flotte fährt zum Hellespont, Xerxes folgt mit einem Teil des Heeres. Ohne die Flotte ist Griechenland nicht zu halten.']]
  ],
  ships:f.table,fates,sinking:f.sinking,
  grapples:f.grapples,
  guns:guns.join(';'),
  fights:[[3,7,570,480,['Athenians against Phoenicians','Athener gegen Phönizier'],[A[4],A[1],A[6],P[1],P[2],P[3]].join(' ')],[4,6.6,820,500,['Right wing against the Ionians','Rechter Flügel gegen die Ionier'],[S[0],S[4],I[1],I[4]].join(' ')],[5.8,7,880,480,['Artemisia','Artemisia'],[I[9],I[8],A[4]].join(' ')],[6.9,8,920,600,['Ambush of the Aeginetans','Hinterhalt der Aigineten'],[S[4],S[5],I[17],I[13]].join(' ')]],
  places:[[640,300,['Mount Aigaleos','Aigaleos']],[180,560,['Salamis','Salamis']],[600,692,['Kynosoura','Kynosoura']],[1000,770,['Psyttaleia','Psyttaleia']]],
  strengthNote:['Men on board, about 200 on a trireme, of whom 170 rowed','Männer an Bord, rund 200 auf einer Triere, davon 170 Ruderer'],
  sea:{
    printed:0,keep:[[0,0,1200,860]],men:true,metres:6,pace:42000,wind:270,swell:270,ensigns:[null,null],nations:[0,1],anchored:true,ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-8,95,.25,.18,.5],[.7,2,98,.25,.18,.5],[1,6,100,.2,.2,.45],[3,24,122,.15,.25,.3],[5,46,175,.2,.3,.25],[7,28,232,.25,.4,.3],[8,9,256,.3,.45,.35],[8.7,-3,264,.35,.4,.4],[9,-8,268,.35,.35,.4]],
    moon:[[0,40,235],[1,30,250],[8,20,140],[9,30,150]],
    shots:[[0,[1010,600],1500,285,16],[.7,P[0],520,310,9],[1,A[4],560,20,9],[2,[620,520],1100,75,14],[2.7,A[4],420,50,8],[3,P[1],240,60,9],[4,[620,480],620,115,13],[4.6,P[5],240,160,10],[5,I[1],260,60,10],[6,I[9],280,140,9],[6.6,[760,490],900,100,14],[7,I[17],300,60,9],[7.7,[980,590],1000,285,14],[8,[1000,620],1600,300,16],[9,[900,600],2600,300,20]],
    views:[[['Whole battle','Ganze Schlacht'],[720,500],3400,20,30],[['From the throne of Xerxes','Vom Thron des Xerxes'],[680,500],2300,185,20],[A[4]],[I[9]],[I[1]]]
  },
  totals:[
    [['Greeks','Griechen'],['310 to 378 triremes, about 70,000 men','310 bis 378 Trieren, rund 70 000 Mann'],['about 40 ships lost','etwa 40 Schiffe verloren']],
    [['Persian fleet','Persische Flotte'],['1,207 ships by Herodotus and Aeschylus, 600 to 800 by most historians','1207 Schiffe nach Herodot und Aischylos, 600 bis 800 nach den meisten Historikern'],['more than 200 ships lost','mehr als 200 Schiffe verloren']]
  ],
  notes:[
    ['Herodotus (book 8, 83 to 96) and Aeschylus, who fought in the battle, are the sources. Ships with a name or a captain do what Herodotus tells of them, the rest is reconstructed.','Quellen sind Herodot (Buch 8, 83 bis 96) und Aischylos, der die Schlacht mitmachte. Schiffe mit Namen oder Kapitän tun, was Herodot von ihnen berichtet, der Rest ist rekonstruiert.'],
    ['Each Greek ship shown stands for about ten, each Persian ship for fifteen or more. Losses are those of Diodorus. The day is disputed, somewhere between 20 and 29 September.','Jedes gezeigte griechische Schiff steht für etwa zehn, jedes persische für fünfzehn oder mehr. Die Verluste nennt Diodor. Der Tag ist umstritten, er liegt zwischen dem 20. und dem 29. September.'],
    ['How the lines stood is still debated. This view follows the reading that the fleets fought across the strait, the Greeks with their backs to Salamis. The Egyptians, who according to Diodorus closed the western channel, are not shown.','Wie die Linien standen, wird bis heute diskutiert. Diese Ansicht folgt der Deutung, dass quer zur Meerenge gekämpft wurde, die Griechen mit Salamis im Rücken. Die Ägypter, die nach Diodor den westlichen Ausgang sperrten, fehlen.'],
    ['The triremes follow the measurements of the ship sheds of Piraeus and the rebuilt trireme Olympias. Colours are assumed. The coast is that of today without the modern harbours; the sea stood a little lower then.','Die Trieren folgen den Maßen der Schiffshäuser von Piräus und der nachgebauten Triere Olympias. Farben sind angenommen. Die Küste ist die heutige ohne die modernen Häfen, das Meer stand damals etwas tiefer.']
  ],
  links:[['Herodotus, Histories 8.83–96','https://www.perseus.tufts.edu/hopper/text?doc=Hdt.+8.83'],['Aeschylus, Persians 350–470','https://www.perseus.tufts.edu/hopper/text?doc=Aesch.+Pers.+350'],['Diodorus 11.17–19','https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Diodorus_Siculus/11A*.html']]
})
