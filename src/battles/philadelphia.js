import {seaBattle} from './build.js'
import ground,{shoals} from './philadelphia-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
ITR|0|schooner|Intrepid (ketch)~Intrepid (Ketsch)|Lieut Decatur|4|0|1||||black|home
0 1120 140 230; 1 930 290 232; 1.5 800 396 224; 2 668 580 216; 2.6 606 664 210; 2.85 582 684 225; 4.3 572 692 225; 4.55 566 676 300; 4.75 590 640 30; 5 640 580 36; 6 780 412 48; 7 930 290 50
SIR|0|brig|Siren|Lieut Stewart|16|0|0||||black|waits
0 1150 90 230; 1 1010 190 230; 1.5 985 208 45; 7 985 208 45
SBA|0|boat|First boat of the Siren~Erstes Boot der Siren|Lieut Caldwell|||||||black|escort
0 1150 116 230; 1 1000 222 230; 1.6 890 330 230; 2 884 336 230; 4.6 880 340 230; 5.4 770 440 215; 5.6 766 444 60; 6.2 846 380 50; 7 964 276 50
SBB|0|boat|Second boat of the Siren~Zweites Boot der Siren||||||||black|escort
0 1164 108 230; 1 1014 214 230; 1.6 904 318 230; 2 898 324 230; 4.6 894 328 230; 5.5 800 420 215; 5.7 796 424 60; 6.2 866 370 50; 7 974 262 50
PHI|1|frigate|Philadelphia||36|||20|||bare|burnt
0 578 698 45; 7 578 698 45
TGA|1|gunboat|First Tripolitan gunboat~Erstes tripolitanisches Kanonenboot||||||||black|surprised
0 520 672 45; 7 520 672 45
TGB|1|gunboat|Second Tripolitan gunboat~Zweites tripolitanisches Kanonenboot||||||||black|surprised
0 640 748 45; 7 640 748 45
CAS|1|fort|Castle of the Pasha~Burg des Paschas||||||||black|castle
0 474 748 60
MOL|1|fort|Battery at the mole~Batterie an der Mole||||||||black|battery
0 392 652 60`

const fates={
  home:['Gets out with all her men','Entkommt mit der ganzen Mannschaft'],
  waits:['Waits outside, disguised as a merchant ship','Wartet draußen, als Handelsschiff verkleidet'],
  escort:['Meets Intrepid on the way out','Trifft die Intrepid auf dem Rückweg'],
  burnt:['Burnt and blown up. Her foremast was missing since the stranding','Verbrannt und explodiert. Ihr Fockmast fehlte seit der Strandung'],
  surprised:['Notices nothing until the fire','Bemerkt nichts bis zum Feuer'],
  castle:['Fires at Intrepid','Feuert auf die Intrepid'],
  battery:['Fires at Intrepid','Feuert auf die Intrepid']
}

export default seaBattle({
  id:'philadelphia',title:['Burning of the Philadelphia','Verbrennung der Philadelphia'],colours:['#2459a8','#a8541f'],
  commands:['Decatur','Yusuf Karamanli'],
  plan:{height:950,drawn:true,coast:true},
  armies:[['Americans','Amerikaner'],['Tripolitans','Tripolitaner']],
  phases:[
    ['19:00',['A harmless trader','Ein harmloser Händler'],['Last autumn the frigate Philadelphia ran on a reef off Tripoli and was taken with 300 men. She now lies armed under the guns of the castle. Decatur wants to burn her. His ship is a captured ketch, his men hide below the deck.','Im letzten Herbst lief die Fregatte Philadelphia vor Tripolis auf ein Riff und wurde mit 300 Mann erobert. Nun liegt sie bewaffnet unter den Kanonen der Burg. Decatur will sie verbrennen. Sein Schiff ist eine erbeutete Ketsch, seine Männer liegen versteckt unter Deck.']],
    ['21:00',['Alone through the passage','Allein durch die Einfahrt'],['The boats of Siren are late, and the wind is dying. Decatur does not wait. The fewer the number, the greater the honour, he says. Intrepid glides through the eastern passage between the reefs.','Die Boote der Siren verspäten sich, der Wind schläft ein. Decatur wartet nicht. Je weniger wir sind, desto größer die Ehre, sagt er. Die Intrepid gleitet zwischen den Riffen durch die östliche Einfahrt.']],
    ['21:45',['We have lost our anchors','Wir haben unsere Anker verloren'],['The guards call out. The pilot Catalano answers in their language: they come from Malta, lost their anchors in the storm and ask to tie up for the night. The guards even send a boat with a rope.','Die Wachen rufen herüber. Der Lotse Catalano antwortet in ihrer Sprache: Man komme aus Malta, habe im Sturm die Anker verloren und wolle für die Nacht festmachen. Die Wachen schicken sogar ein Boot mit einem Seil.']],
    ['22:00',['Americans!','Amerikaner!'],['Hidden men pull the ketch closer. Then a guard sees the anchors and cries: Americans! Decatur and his men climb over the rail, with swords and knives only. No shot is to be heard in the town.','Versteckte Männer ziehen die Ketsch heran. Da sieht ein Wächter die Anker und schreit: Amerikaner! Decatur und seine Männer klettern über die Reling, nur mit Säbeln und Messern. In der Stadt soll kein Schuss zu hören sein.']],
    ['22:15',['Fire in every deck','Feuer in allen Decks'],['After ten minutes the ship is theirs. About twenty Tripolitans are dead, the others jump into the water. The Americans carry burning stuff to every deck. The flames climb so fast that the last men barely get off.','Nach zehn Minuten gehört ihnen das Schiff. Etwa zwanzig Tripolitaner sind tot, die anderen springen ins Wasser. Die Amerikaner tragen Brandsätze in alle Decks. Die Flammen steigen so schnell, dass die letzten Männer kaum noch herunterkommen.']],
    ['22:30',['Under the guns','Unter den Kanonen'],['A rope still ties Intrepid to the burning frigate, and they cut it with their swords. Now castle, batteries and gunboats open fire. One ball goes through a sail. The men cheer and row.','Ein Seil hält die Intrepid noch an der brennenden Fregatte, sie kappen es mit den Säbeln. Nun feuern Burg, Batterien und Kanonenboote. Eine Kugel geht durch ein Segel. Die Männer jubeln und rudern.']],
    ['23:00',['Her last broadside','Ihre letzte Breitseite'],['The hot guns of Philadelphia go off by themselves, some of them into the town. Then the powder explodes. The boats of Siren come to meet Intrepid and take her in tow.','Die heißen Kanonen der Philadelphia gehen von selbst los, einige in Richtung der Stadt. Dann explodiert das Pulver. Die Boote der Siren kommen der Intrepid entgegen und nehmen sie in Schlepp.']],
    [['After midnight','Nach Mitternacht'],['One man wounded','Ein Verwundeter'],['All of them come back. Nelson is said to have called it the boldest act of the age. Decatur becomes captain at 25. The prisoners stay in Tripoli until the peace of 1805.','Alle kommen zurück. Nelson soll es die kühnste Tat des Zeitalters genannt haben. Decatur wird mit 25 Jahren Kapitän. Die Gefangenen bleiben bis zum Frieden von 1805 in Tripolis.']]
  ],
  ships,fates,grapples:[[2.95,4.25,'ITR','PHI',-13.8,2,180]],fire:{PHI:[4.05,6.25]},blast:{PHI:6.25},
  guns:`4.75 6.1 CAS ITR;4.8 6 MOL ITR;4.85 5.6 TGA ITR;4.9 5.5 TGB ITR`,
  fights:[[2.95,4.4,578,690,['Boarded without a shot','Ohne einen Schuss geentert'],'ITR PHI']],
  places:[[820,330,['Eastern passage','Östliche Einfahrt']]],
  sea:{
    printed:0,keep:[[0,0,1200,950]],
    metres:5,wind:45,swell:45,anchored:true,ensigns:['usa','ottoman'],nations:[0,1],lanterns:true,ground,shoals,
    towns:[{at:[[300,790],[372,640],[392,650],[440,722],[492,752],[470,830],[330,850]],step:15,spires:[[400,740,20],[360,790,18]]}],
    // A crescent of about a third stood in the west and set after midnight.
    moon:[[0,54,256],[1,30,275],[2,22,280],[3,18,282],[4,15,284],[5,12,286],[6,6,289],[7,-8,298]],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-14,266,.25,.4,.6],[3,-14,283,.25,.3,.6],[7,-14,320,.3,.35,.6]],
    shots:[[0,'ITR',330,250,10],[1,'ITR',260,240,9],[2,'ITR',300,30,10],[3,'PHI',190,330,11],[4,'PHI',240,320,10],[5,'ITR',240,215,9],[6,'ITR',300,222,10],[7,'ITR',220,200,10]],
    views:[[['Harbour of Tripoli','Hafen von Tripolis'],[660,580],3400,30,30],['ITR'],['PHI'],['SIR'],[['Above the town','Über der Stadt'],[430,740],1300,215,18]]
  },
  totals:[
    [['Americans','Amerikaner'],['1 ketch, a brig outside, about 75 men aboard Intrepid','1 Ketsch, eine Brigg draußen, etwa 75 Mann an Bord der Intrepid'],['1 wounded','1 Verwundeter']],
    [['Tripolitans','Tripolitaner'],['1 captured frigate, gunboats and batteries','1 erbeutete Fregatte, Kanonenboote und Batterien'],['About 20 killed, the frigate burnt','Etwa 20 Tote, die Fregatte verbrannt']]
  ],
  notes:[
    ['The course of the night follows Maclay. The way in and out, the places of the gunboats and the batteries are reconstructed. The modern harbour moles are removed from the coast, the reefs are drawn roughly.','Der Ablauf der Nacht folgt Maclay. Der Weg hinein und hinaus und die Plätze der Kanonenboote und Batterien sind rekonstruiert. Die modernen Hafenmolen sind aus der Küste entfernt, die Riffe grob gezeichnet.'],
    ['The ketch is shown as a schooner. The flag of Tripoli is assumed, the Ottoman one is shown. Philadelphia had only her lower main and mizen masts; a stump in place of the lost foremast is simplified. The night is shown lighter than it was.','Die Ketsch ist als Schoner gezeigt. Die Flagge von Tripolis ist angenommen, gezeigt ist die osmanische. Die Philadelphia hatte nur Untermasten an Groß- und Besanmast; der verlorene Fockmast ist vereinfacht dargestellt. Die Nacht ist heller gezeigt, als sie war.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Maclay, A History of the United States Navy, vol. 1','https://archive.org/details/histusnavy01maclrich']]
})
