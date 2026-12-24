import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
GUE|0|frigate|HMS Guerriere|Capt Dacres|49|23|56||z3.95 b5.42 f5.5 m5.56|6.95|yellow1|burnt
0 420 270 248; .85 405 282 248; 1.05 402 296 190; 1.25 425 318 110; 1.45 462 330 85; 1.65 480 352 170; 1.8 465 378 230; 2 480 402 130; 2.3 520 425 112; 3 640 480 112; 4 760 532 110; 4.4 790 546 118; 5 815 560 118; 5.4 822 564 118; 6 832 572 118; 7 842 580 120; 8 850 588 120
COS|1|frigate|USS Constitution|Capt Hull|54|7|7||||yellow2|ironsides
0 120 60 125; .7 240 150 130; 1 285 185 150; 1.3 325 230 105; 1.55 365 262 150; 1.8 395 300 110; 2 418 335 130; 2.5 505 390 118; 3 643 469 112; 3.6 717 502 111; 4 770 525 110; 4.25 797 542 155; 4.45 807 560 178; 4.65 808 569 268; 4.85 816 569 338; 5 822 561 28; 5.3 828 563 28; 5.6 844 556 88; 5.9 869 553 118; 6.3 912 541 119; 6.6 925 557 359; 6.85 892 578 340; 7 868 579 300; 7.3 857 569 300; 7.6 864 539 300; 8 882 509 300`

const fates={
  burnt:['Dismasted and taken, burnt the next day','Entmastet und erobert, am nächsten Tag verbrannt'],
  ironsides:['Hardly damaged, gets the name Old Ironsides. She still exists in Boston','Kaum beschädigt, erhält den Beinamen Old Ironsides. Sie liegt noch heute in Boston']
}

export default seaBattle({
  id:'guerriere',title:['Constitution against Guerriere','Constitution gegen Guerriere'],colours:['#a81f2d','#2459a8'],
  commands:['Dacres','Hull'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    ['16:30',['Guerriere waits','Die Guerriere wartet'],['War was declared two months ago. Dacres is alone on the way to Halifax when a big American frigate runs down on him with the fresh north-west wind. He backs his main topsail and waits for her.','Vor zwei Monaten wurde der Krieg erklärt. Dacres ist allein auf dem Weg nach Halifax, als eine große amerikanische Fregatte mit dem frischen Nordwestwind auf ihn zuläuft. Er nimmt Fahrt aus dem Schiff und erwartet sie.']],
    ['17:00',['Turning and firing','Drehen und feuern'],['For almost an hour Guerriere turns before the wind and fires first one broadside, then the other. Hull comes on in short yaws, so that she never gets a shot along his decks. He hardly answers.','Fast eine Stunde lang dreht die Guerriere vor dem Wind hin und her und feuert abwechselnd beide Breitseiten. Hull kommt in kurzen Schlägen näher, damit sie nie der Länge nach durch sein Schiff schießen kann. Er antwortet kaum.']],
    ['18:00',['Side by side at last','Endlich Seite an Seite'],['Dacres sees that he cannot win the better position. He runs off with the wind almost astern and lets the American come up.','Dacres erkennt, dass er keine bessere Stellung gewinnt. Er läuft fast vor dem Wind ab und lässt den Amerikaner herankommen.']],
    ['18:05',['Half a pistol shot','Halbe Pistolenschussweite'],['Constitution lies on the port side of Guerriere, so close that every gun hits. Many British balls do not get through her thick oak sides. Her crew will call her Old Ironsides.','Die Constitution liegt an Backbord der Guerriere, so nah, dass jede Kanone trifft. Viele britische Kugeln durchschlagen ihre dicken Eichenwände nicht. Ihre Mannschaft nennt sie später Old Ironsides.']],
    ['18:20',['The mizen mast falls','Der Besanmast fällt'],['The mizen mast of Guerriere goes over the starboard side and drags her round. Hull crosses her bow and rakes her twice.','Der Besanmast der Guerriere stürzt über die Steuerbordseite und zieht sie herum. Hull kreuzt ihren Bug und feuert zweimal der Länge nach durch das Schiff.']],
    ['18:25',['Locked together','Ineinander verhakt'],['The bowsprit of Guerriere catches in the rigging of Constitution. Both sides gather to board. Musket fire kills Lieutenant Bush of the American marines and wounds Dacres. Then the sea tears the ships apart.','Der Bugspriet der Guerriere verfängt sich in der Takelage der Constitution. Beide Seiten sammeln sich zum Entern. Musketenfeuer tötet Leutnant Bush von der amerikanischen Marineinfanterie und verwundet Dacres. Dann reißt die See die Schiffe auseinander.']],
    ['18:30',['No mast left','Kein Mast mehr'],['As the ships part, the fore and main masts of Guerriere fall. She rolls her gun ports under water. Hull runs a little to the east to mend his rigging.','Als die Schiffe freikommen, stürzen Fock- und Großmast der Guerriere. Sie rollt so stark, dass die Geschützpforten unter Wasser geraten. Hull läuft etwas nach Osten, um seine Takelage zu flicken.']],
    ['19:00',['She strikes','Sie ergibt sich'],['Constitution comes back and takes a place from which Guerriere cannot answer. Dacres fires a gun to leeward and gives up.','Die Constitution kommt zurück und legt sich so, dass die Guerriere nicht antworten kann. Dacres feuert einen Schuss nach Lee und gibt auf.']],
    [['20 August 15:00','20. August 15:00'],['Too badly hit to be saved','Nicht mehr zu retten'],['The hull is full of holes and cannot be towed. The crew is taken off, the wreck is set on fire and blows up. A single frigate is a small loss for the Royal Navy, but it had not happened for years.','Der Rumpf ist durchlöchert und lässt sich nicht schleppen. Die Besatzung wird übernommen, das Wrack angezündet, es explodiert. Für die Royal Navy ist eine einzelne Fregatte ein kleiner Verlust, doch das war seit Jahren nicht vorgekommen.']]
  ],
  ships,fates,grapples:[[4.95,5.3,'COS','GUE',-14,35,-90]],fire:{GUE:[7.3,7.96]},blast:{GUE:7.96},
  guns:`1 2.2 GUE COS;1.3 1.4 COS GUE;1.9 2 COS GUE;2.85 5.3 COS GUE;2.85 5.2 GUE COS`,
  fights:[[2.8,5.6,730,520,['Constitution against Guerriere','Constitution gegen Guerriere'],'GUE COS']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:5,wind:315,swell:315,ensigns:['red','usa'],nations:[0,1],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,25,264,.6,1.1,.35],[1,20,269,.6,1.1,.35],[2,9,279,.6,1.1,.35],[3,8,280,.6,1.1,.4],[4,5,282,.6,1.1,.45],[6,3,284,.6,1.1,.4],[7,-2,289,.55,1,.35],[7.45,-5,60,.5,1,.35],[8,42,246,.5,.9,.3]],
    shots:[[0,'GUE',580,120,11],[1,'GUE',450,200,10],[2,'GUE',370,30,9],[3,'GUE',240,40,9],[4,'GUE',230,200,9],[5,'GUE',190,150,10],[6,'GUE',240,300,9],[7,'GUE',270,150,9],[8,'COS',650,60,9]],
    views:[[['Whole battle','Ganze Schlacht'],[600,420],3600,160,28],['GUE'],['COS']]
  },
  totals:[
    [['British','Briten'],['1 frigate with 272 men','1 Fregatte mit 272 Mann'],['23 killed and 56 wounded, the ship lost','23 Tote und 56 Verwundete, das Schiff verloren']],
    [['Americans','Amerikaner'],['1 frigate with 456 men','1 Fregatte mit 456 Mann'],['7 killed and 7 wounded','7 Tote und 7 Verwundete']]
  ],
  notes:[
    ['Times, wind, sides and falling masts follow Roosevelt. The exact courses between these moments are reconstructed.','Zeiten, Wind, Seiten und Fall der Masten folgen Roosevelt. Die genauen Kurse dazwischen sind rekonstruiert.'],
    ['Constitution was larger and had more men. Roosevelt counts 27 guns on each side of her against 25, and 684 pounds of shot against 556.','Die Constitution war größer und hatte mehr Männer. Roosevelt zählt auf jeder Seite 27 Geschütze gegen 25 und 684 Pfund Eisen gegen 556.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 1','https://archive.org/details/navalwarof1812or01roosiala'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
