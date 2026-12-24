import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
JAV|0|frigate|HMS Java|Capt Lambert|49|48|102||b3.95 f3.9 mt4.02 z5.45 m6.2|6.97|yellow1|burnt
0 90 120 118; 1 305 222 116; 1.35 392 262 112; 1.55 428 288 165; 1.7 420 312 225; 1.85 385 320 268; 2.1 335 322 275; 2.3 298 316 290; 2.5 282 300 330; 2.66 282 288 5; 2.85 300 284 60; 3 335 310 128; 3.5 430 455 140; 3.8 495 520 140; 4 536 536 172; 4.3 566 566 160; 4.7 590 580 145; 5 606 590 135; 6 640 612 125; 7 662 624 120; 8 672 630 118
COS|1|frigate|USS Constitution|Commodore Bainbridge|54|12|22||||yellow2|home
0 200 210 118; 1 330 290 116; 1.35 385 312 112; 1.5 408 326 140; 1.65 408 350 205; 1.8 385 362 262; 2 345 366 272; 2.25 296 370 262; 2.4 280 384 200; 2.55 290 402 120; 2.8 330 404 105; 3 372 412 118; 3.5 458 482 135; 4 540 545 135; 4.25 580 582 120; 4.45 593 600 84; 4.6 612 588 9; 4.75 612 570 313; 4.9 606 571 238; 5.1 599 600 154; 5.5 615 610 130; 5.9 633 625 126; 6.2 690 600 60; 6.5 770 540 50; 6.7 800 535 140; 6.85 770 580 215; 7 681 635 210; 7.5 670 660 230; 8 640 670 250`

const fates={
  burnt:['Dismasted and taken, burnt two days later','Entmastet und erobert, zwei Tage später verbrannt'],
  home:['Rigging badly cut, goes home to Boston for repairs','Takelage stark zerschossen, fährt zur Reparatur nach Boston']
}

export default seaBattle({
  id:'java',title:['Constitution against Java','Constitution gegen Java'],colours:['#a81f2d','#2459a8'],
  commands:['Lambert','Bainbridge'],
  plan:{height:900,drawn:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    ['13:30',['Away from the land','Weg vom Land'],['Off the coast of Brazil Bainbridge draws the stranger out to sea, away from the neutral shore. Java is on the way to India with a new governor on board and a crew that has fired its guns with powder only once.','Vor der Küste Brasiliens lockt Bainbridge die Fremde aufs Meer hinaus, weg vom neutralen Ufer. Die Java ist mit einem neuen Gouverneur nach Indien unterwegs, ihre Besatzung hat erst ein einziges Mal mit Pulver geübt.']],
    ['14:00',['Broadside to broadside','Breitseite gegen Breitseite'],['Java is faster and has the wind. Lambert tries to pass ahead and rake Constitution through the bow. Each time Bainbridge turns away in the smoke of his own broadside.','Die Java ist schneller und hat den Windvorteil. Lambert will vorbeiziehen und die Constitution von vorn der Länge nach beschießen. Jedes Mal dreht Bainbridge im Rauch der eigenen Breitseite ab.']],
    ['14:25',['The wheel is shot away','Das Steuerrad ist weg'],['A ball destroys the wheel of Constitution and a splinter goes into Bainbridge’s thigh. From now on men on the lower deck move the rudder with ropes, on orders shouted down the hatches.','Eine Kugel zerstört das Steuerrad der Constitution, ein Splitter dringt in Bainbridges Schenkel. Von nun an bewegen Männer im unteren Deck das Ruder mit Seilen, die Befehle werden durch die Luken gerufen.']],
    ['14:35',['Java hangs in the wind','Die Java hängt im Wind'],['Java has lost her jib boom and turns through the wind too slowly. Constitution fires into her stern. Then both run off to the south-east, less than two hundred metres apart.','Die Java hat ihren Klüverbaum verloren und kommt nur langsam durch den Wind. Die Constitution feuert in ihr Heck. Dann laufen beide nach Südosten ab, keine zweihundert Meter voneinander entfernt.']],
    ['14:55',['Lambert tries to board','Lambert will entern'],['Lambert steers for Constitution. As he orders his men to board, the foremast falls, and what is left of the bowsprit catches in the American mizen rigging. The ships swing apart again.','Lambert steuert auf die Constitution zu. Gerade als er entern lassen will, fällt der Fockmast, und der Rest des Bugspriets verfängt sich in den amerikanischen Besanwanten. Die Schiffe drehen wieder auseinander.']],
    ['15:20',['Chads takes over','Chads übernimmt'],['Constitution turns right round Java, rakes her and lies down beside her again. A marksman in the tops hits Lambert in the chest. Lieutenant Chads, wounded himself, goes on fighting.','Die Constitution dreht ganz um die Java herum, feuert der Länge nach durch sie und legt sich wieder neben sie. Ein Schütze in den Masten trifft Lambert in die Brust. Leutnant Chads, selbst verwundet, kämpft weiter.']],
    ['16:05',['A pause','Eine Pause'],['The guns of Java are silent and Constitution hauls off to windward to mend her rigging. The last mast of Java, the main mast, falls. Chads clears the wreckage and hoists his flag again.','Die Java schweigt, und die Constitution setzt sich nach Luv ab, um die Takelage zu flicken. Der letzte Mast der Java, der Großmast, stürzt. Chads lässt aufräumen und setzt die Flagge wieder.']],
    ['17:25',['Across her bow','Vor ihrem Bug'],['Constitution comes back and stops right across the bow of the helpless ship. Chads strikes before she fires.','Die Constitution kommt zurück und legt sich genau vor den Bug des hilflosen Schiffs. Chads gibt auf, bevor sie feuert.']],
    [['31 December','31. Dezember'],['Java burns','Die Java brennt'],['Too damaged for the long way home, Java is set on fire. After the third lost frigate the Admiralty forbids its frigates to fight the big Americans alone.','Für den weiten Heimweg ist die Java zu schwer beschädigt, sie wird angezündet. Nach der dritten verlorenen Fregatte verbietet die Admiralität ihren Fregatten, allein gegen die großen Amerikaner zu kämpfen.']]
  ],
  ships,fates,grapples:[[3.93,4.08,'JAV','COS',-32,-36,50]],fire:{JAV:[7.3,9]},
  guns:`.95 1.5 COS JAV;1 1.5 JAV COS;1.85 2.4 COS JAV;1.85 2.35 JAV COS;2.55 2.85 COS JAV;3.1 5.9 COS JAV;3.1 5.75 JAV COS`,
  fights:[[1,2.9,350,330,['Turning in the smoke','Drehen im Rauch'],'JAV COS'],[3.1,6,560,560,['The foremast falls','Der Fockmast fällt'],'JAV COS']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:5,wind:22,swell:40,ensigns:['red','usa'],nations:[0,1],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,67,241,.3,.45,.2],[1,60,246,.3,.45,.25],[3,53,249,.3,.45,.35],[5,42,251,.3,.45,.35],[6,32,251,.35,.45,.3],[7,14,249,.4,.45,.3],[8,9,248,.5,.45,.35]],
    shots:[[0,'COS',650,200,11],[1,'COS',400,200,10],[2,'COS',300,170,9],[3,'JAV',300,200,10],[4,'JAV',220,230,9],[5,'JAV',240,330,9],[6,'JAV',270,160,9],[7,'JAV',260,200,10],[8,'JAV',300,190,9]],
    views:[[['Whole battle','Ganze Schlacht'],[480,430],4200,200,28],['JAV'],['COS']]
  },
  totals:[
    [['British','Briten'],['1 frigate with 426 men','1 Fregatte mit 426 Mann'],['48 killed and 102 wounded, the ship lost','48 Tote und 102 Verwundete, das Schiff verloren']],
    [['Americans','Amerikaner'],['1 frigate with 475 men','1 Fregatte mit 475 Mann'],['12 killed and 22 wounded','12 Tote und 22 Verwundete']]
  ],
  notes:[
    ['Times, turns and falling masts follow Roosevelt, who takes the mean of the reports of Bainbridge and Chads. They differ by half an hour. The exact courses are reconstructed.','Zeiten, Wendungen und Fall der Masten folgen Roosevelt, der die Berichte von Bainbridge und Chads mittelt. Sie weichen um eine halbe Stunde voneinander ab. Die genauen Kurse sind rekonstruiert.'],
    ['The number of guns of Java is that of her class. The ship had been the French Renommée, taken off Tamatave in 1811.','Die Zahl der Geschütze der Java ist die ihrer Klasse. Das Schiff war die französische Renommée, 1811 vor Tamatave erobert.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 1','https://archive.org/details/navalwarof1812or01roosiala'],['Battle of Tamatave on this map','https://h3pdesign.github.io/MapHistory/#tamatave-3d']]
})
