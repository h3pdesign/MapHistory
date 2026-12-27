import {sailing,steamBattle} from './sailing.js'

// Off Heligoland, 9 May 1864, local time. Kilometres count from a point south-east of the island, about where the Schwarzenberg caught fire.
const sail=sailing(54.05,8,'16:50'),{line,form}=sail
line('NJU JYL HEJ',.36,'13:10 190 8; 13:55 228 6; 15:33 300R 7; 15:44 322 8; 16:20 45R 8',[.9,2.6],'15:30')
form('JYL',0,'15:42 300 5; 15:45 235L 3; 15:51 325R 10; 16:08 322 8; 16:21 45R 8',1)
line('SCH RDZ',.34,'13:10 90 7; 13:38 10L 7; 13:49 205R 8; 13:55 @9.6:-7.55; 14:20 @3.08:.06; 15:12 228 6; 15:30 322R 7; 16:26 322 4',[5.4,-8.3])
line('ADL BLZ BAS',.3,'13:10 90 7; 13:38 10L 6; 13:49 250L 6; 14:00 225 4.3; 15:28 318R 6; 16:25 318 3',[3,-7.4])

/** Start of the phase, moment of the scene, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her, ships left out, ships the map shows. */
const plan=[
  ['13:20','13:30',.5,3,'NJU','','','','NJU SCH ADL'],
  ['13:44','13:50.5',.5,3,'NJU','','','','NJU SCH ADL'],
  ['14:05','14:25',.5,3,'JYL','','','','NJU SCH ADL'],
  ['15:00','15:14',.5,3,'JYL','','','','NJU HEJ SCH'],
  ['15:28','15:36',.5,3,'SCH','','','','NJU HEJ SCH'],
  ['15:42','15:50',.5,3,'JYL','','','','JYL NJU SCH ADL'],
  ['16:10','16:24',0,3,'SCH','','','','SCH NJU ADL']
]

// CODE|army|class|Name~German|commander|guns|killed|wounded|killed and wounded together|||look|fate
const ships=`
NJU|0|juel|Niels Juel|Capt Edouard Suenson|42|2|23|||||juel
JYL|0|jylland|Jylland|Capt P. C. Holm|44|12|30|||||jylland
HEJ|0|screwcorvette|Hejmdal||16|0|2|||||hejmdal
SCH|1|screwfrigate|Schwarzenberg|Capt Wilhelm von Tegetthoff|51|32|69|||||schwarzenberg
RDZ|1|radetzky|Radetzky||37|5|23|||||radetzky
ADL|2|paddleaviso|Preussischer Adler||4|0|0|||||prussians
BLZ|2|cannonboat|Blitz||3|0|0|||||prussians
BAS|2|cannonboat|Basilisk||3|0|0|||||prussians
`
const fates={
  juel:['Leads the Danish line and returns to Norway and Copenhagen undefeated','Führt die dänische Linie und kehrt unbesiegt nach Norwegen und Kopenhagen zurück'],
  jylland:['Fights at 400 metres. Her steering gear is damaged at the decisive moment. The last large wooden steam frigate, today a museum in Ebeltoft','Kämpft auf 400 Meter. Im entscheidenden Augenblick fällt ihre Ruderanlage aus. Die letzte große hölzerne Dampffregatte, heute ein Museum in Ebeltoft'],
  hejmdal:['Fires on the Radetzky and is hardly hit','Beschießt die Radetzky und wird kaum getroffen'],
  schwarzenberg:['Hit about 80 times, with her foremast on fire. Reaches the neutral water of Heligoland and Cuxhaven the next morning','Rund 80-mal getroffen, der Fockmast in Flammen. Erreicht das neutrale Wasser vor Helgoland und am nächsten Morgen Cuxhaven'],
  radetzky:['Places herself between the burning flagship and the Danes','Legt sich zwischen das brennende Flaggschiff und die Dänen'],
  prussians:['Too slow for the line. Fires at long range and is not hit','Zu langsam für die Linie. Feuert auf große Entfernung und wird nicht getroffen']
}

export default steamBattle({
  id:'heligoland1864',title:['Battle of Heligoland 1864','Seegefecht bei Helgoland 1864'],colours:['#a83a32','#33485f','#6d6a3f'],commands:['Captain Suenson','Captain Tegetthoff'],
  plan,chart:{metres:30,height:1060,west:7.786,north:54.245,near:80},sail,
  armies:[['Danes','Dänen'],['Austrians','Österreicher'],['Prussians','Preußen']],
  phases:[
    [['9 May 1864 13:20','9. Mai 1864 13:20'],['Smoke in the south','Rauch im Süden'],['Denmark blockades the German ports in the war over Schleswig and Holstein. Two Austrian frigates have come from the Mediterranean to lift the blockade, with three small Prussian ships beside them. On a calm, clear day Suenson meets them east of Heligoland. The British frigate Aurora watches near the island, which belongs to Britain.','Dänemark blockiert im Krieg um Schleswig und Holstein die deutschen Häfen. Zwei österreichische Fregatten sind aus dem Mittelmeer gekommen, um die Blockade zu brechen, begleitet von drei kleinen preußischen Schiffen. An einem ruhigen, klaren Tag trifft Suenson sie östlich von Helgoland. Die britische Fregatte Aurora beobachtet nahe der Insel, die zu Großbritannien gehört.']],
    ['13:44',['The first shots','Die ersten Schüsse'],['Tegetthoff wants to pass ahead of the Danes. Suenson turns to port and spoils the plan. At a quarter to two the Schwarzenberg opens fire at 3,700 metres. The squadrons pass one another at about 1,800 metres, all sails furled, under steam alone.','Tegetthoff will vor den Dänen vorbeilaufen. Suenson dreht nach Backbord und vereitelt den Plan. Um Viertel vor zwei eröffnet die Schwarzenberg auf 3.700 Meter das Feuer. Auf etwa 1.800 Meter laufen die Geschwader aneinander vorbei, alle Segel geborgen, nur unter Dampf.']],
    ['14:05',['Side by side','Seite an Seite'],['The Austrians come round to starboard and run to the south-west beside the Danes. Suenson keeps his three ships close together. Niels Juel fires at Schwarzenberg, Jylland and Hejmdal at Radetzky. The gentle wind blows the smoke into the eyes of the Austrian gunners. The Prussians cannot keep up.','Die Österreicher schwenken nach Steuerbord und laufen neben den Dänen nach Südwesten. Suenson hält seine drei Schiffe dicht zusammen. Niels Juel feuert auf die Schwarzenberg, Jylland und Hejmdal auf die Radetzky. Der leichte Wind treibt den österreichischen Kanonieren den Rauch in die Augen. Die Preußen kommen nicht mit.']],
    ['15:00',['At 400 metres','Auf 400 Meter'],['The lines have come within 400 metres. Shells go through the wooden sides and burst on the gun decks. One of them kills and wounds most of a gun’s crew on Jylland. On Schwarzenberg fire breaks out twice, once beside the powder room, and is put out.','Die Linien haben sich auf 400 Meter genähert. Granaten durchschlagen die hölzernen Bordwände und bersten in den Batteriedecks. Auf der Jylland tötet und verwundet eine von ihnen fast eine ganze Geschützmannschaft. Auf der Schwarzenberg bricht zweimal Feuer aus, einmal neben der Pulverkammer, und wird gelöscht.']],
    ['15:28',['The foremast burns','Der Fockmast brennt'],['A shell sets the furled foretopsail of the Schwarzenberg on fire. The pump is smashed and the hoses do not reach so high. With the flames above her bow the frigate cannot go on. Tegetthoff turns away to the north-west, to the neutral water of Heligoland.','Eine Granate setzt das festgemachte Vormarssegel der Schwarzenberg in Brand. Die Pumpe ist zerschlagen, und die Schläuche reichen nicht so hoch. Mit den Flammen über dem Bug kann die Fregatte nicht weiterkämpfen. Tegetthoff dreht nach Nordwesten ab, in das neutrale Wasser vor Helgoland.']],
    ['15:42',['Radetzky covers the retreat','Die Radetzky deckt den Rückzug'],['The Radetzky stays between the burning flagship and the Danes. Suenson wants to cut off both. Then a hit disables Jylland’s steering, and for some minutes she runs out of the line. That is time enough for the Austrians.','Die Radetzky bleibt zwischen dem brennenden Flaggschiff und den Dänen. Suenson will beiden den Weg abschneiden. Da setzt ein Treffer das Ruder der Jylland außer Gefecht, und für einige Minuten läuft sie aus der Linie. Diese Zeit genügt den Österreichern.']],
    ['16:10',['Neutral water','Neutrales Wasser'],['At half past four the Austrians are within three miles of Heligoland, where the Aurora stands ready. Suenson must hold his fire. At night Tegetthoff slips away to Cuxhaven. Denmark has won the last sea fight between squadrons of wooden ships. But an armistice begins three days later, the blockade ends, and the war is lost on land.','Um halb fünf sind die Österreicher innerhalb der Drei-Meilen-Zone vor Helgoland, wo die Aurora bereitliegt. Suenson muss das Feuer einstellen. In der Nacht entkommt Tegetthoff nach Cuxhaven. Dänemark hat das letzte Seegefecht zwischen Geschwadern hölzerner Schiffe gewonnen. Doch drei Tage später beginnt ein Waffenstillstand, die Blockade endet, und der Krieg geht an Land verloren.']]
  ],
  ships,fates,types:{'Frigate or brig':'juel jylland screwcorvette screwfrigate radetzky','Gunboat or boat':'paddleaviso cannonboat'},
  burning:{SCH:['15:29','16:50']},
  fire:[
    ['13:45','13:56','SCH-NJU NJU-SCH'],['13:48','13:58','JYL-RDZ HEJ-RDZ RDZ-JYL'],['14:10','15:38','NJU-SCH SCH-NJU JYL-RDZ RDZ-JYL HEJ-RDZ'],['14:12','15:30','ADL-HEJ BLZ-HEJ'],
    ['15:38','16:18','RDZ-NJU NJU-RDZ HEJ-RDZ'],['15:55','16:18','JYL-RDZ RDZ-JYL']
  ],
  fights:[
    ['13:45','14:05',[54.14,8.16],['First shots','Erste Schüsse'],'NJU JYL HEJ SCH RDZ'],
    ['14:05','15:28',[54.06,8.05],['Fight side by side','Gefecht Seite an Seite'],'NJU JYL HEJ SCH RDZ ADL BLZ BAS'],
    ['15:28','16:20',[54.07,7.95],['Retreat to Heligoland','Rückzug nach Helgoland'],'NJU JYL HEJ SCH RDZ']
  ],
  sea:{
    ensigns:['danish','austria','prussia'],nations:[3,1,2],wind:135,swell:140,touch:[],
    sky:[[0,53,200,.25,.35,.25],[2,48,222,.25,.35,.28],[4,40,240,.28,.35,.3],[6,33,252,.3,.35,.3]],
    shots:[[0,'NJU',210,300,8],[.99,'NJU',230,250,9],[1,'NJU',240,240,8],[1.99,'JYL',260,290,9],[2,'JYL',230,290,8],[2.5,'NJU',230,310,8],[2.99,'NJU',260,335,9],[3,'JYL',200,300,8],[3.6,'NJU',180,325,8],[3.99,'SCH',190,150,9],[4,'SCH',170,110,8],[4.6,'SCH',150,150,9],[4.99,'SCH',200,200,10],[5,'JYL',190,350,8],[5.5,'JYL',210,320,8],[5.99,'RDZ',210,170,9],[6,'SCH',190,60,8]],
    views:[['NJU'],['JYL'],['HEJ'],['SCH'],['RDZ'],['ADL'],['BLZ']]
  },
  strengthNote:['Guns on board. Sources differ by a few.','Geschütze an Bord. Die Quellen weichen um einige ab.'],
  totals:[[['Danes','Dänen'],['2 frigates and 1 corvette with 102 guns','2 Fregatten und 1 Korvette mit 102 Geschützen'],['14 killed, 55 wounded','14 Tote, 55 Verwundete']],
    [['Austrians and Prussians','Österreicher und Preußen'],['2 frigates, 1 paddle steamer and 2 gunboats with 98 guns','2 Fregatten, 1 Raddampfer und 2 Kanonenboote mit 98 Geschützen'],['37 killed, 92 wounded, all on the two frigates','37 Tote, 92 Verwundete, alle auf den beiden Fregatten']]],
  notes:[
    ['Known are the opening shots at 13:45, the distances, the general courses and the retreat to Heligoland. The exact ways and places are reconstructed. The clocks of the two sides differ by up to half an hour.','Bekannt sind die ersten Schüsse um 13:45, die Entfernungen, die ungefähren Kurse und der Rückzug nach Helgoland. Die genauen Wege und Orte sind rekonstruiert. Die Uhren beider Seiten weichen um bis zu eine halbe Stunde ab.'],
    ['Losses per ship follow a study of Roskilde University. Other sources give 32 or 36 Austrian dead and 59 wounded.','Die Verluste je Schiff folgen einer Arbeit der Universität Roskilde. Andere Quellen nennen 32 oder 36 österreichische Tote und 59 Verwundete.'],
    ['In the 3D view distances and speeds are true. The models follow published lengths and beams and the number of gun ports, with typical rigging and fittings. The British frigate Aurora is not shown.','In der 3D-Ansicht sind Entfernungen und Geschwindigkeiten echt. Die Modelle folgen veröffentlichten Längen und Breiten und der Zahl der Stückpforten, mit typischer Takelage und Ausrüstung. Die britische Fregatte Aurora ist nicht dargestellt.']
  ],
  links:[['Danish Naval History: Heligoland 1864','http://www.navalhistory.dk/English/History/1848_1864/Heligoland1864.htm'],['Danish military history: the battle of Heligoland','https://english.military-history-denmark.dk/?page_id=94'],['Roskilde University: losses of 9 May 1864','https://ojs.ruc.dk/index.php/cnk/article/view/50/49'],['H. W. Wilson, Ironclads in Action, vol. 1 (1896)','https://archive.org/details/ironcladsinactio0001wils?q=Heligoland']]
})
