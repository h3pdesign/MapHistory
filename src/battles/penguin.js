import {seaBattle} from './build.js'
import ground from './penguin-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
PEN|0|brig|HMS Penguin|Commander Dickenson|19|14|28||b4.6 f4.65|5.9|yellow1|sunk
0 1180 372 282; 1 850 332 275; 1.75 590 314 266; 1.93 530 302 210; 2 502 296 145; 2.5 526 319 141; 3 552 346 137; 3.5 580 369 136; 3.8 597 380 95; 4 609 389 65; 4.5 628 402 78; 4.8 635 411 80; 5 628 424 100; 5.4 634 424 90; 6 638 420 90; 6.5 640 419 90
HOR|1|corvette|USS Hornet|Capt Biddle|20|2|9||||yellow1|sails
0 800 418 262; .3 770 400 300; 1 640 330 300; 1.8 540 262 290; 1.93 510 270 200; 2 512 284 145; 3 560 340 137; 4 612 388 135; 4.5 632 402 130; 4.8 640 410 110; 5 650 408 60; 5.3 660 394 20; 5.6 652 380 330; 6 640 372 320; 6.5 625 360 320`

const fates={
  sunk:['Taken and destroyed two days later','Erobert und zwei Tage später zerstört'],
  sails:['Not one ball in her hull','Keine einzige Kugel im Rumpf']
}

export default seaBattle({
  id:'penguin',title:['Hornet against Penguin','Hornet gegen Penguin'],colours:['#a81f2d','#2459a8'],
  commands:['Dickenson','Biddle'],
  plan:{height:860,drawn:true,coast:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    ['10:30',['A sail off the loneliest island','Ein Segel vor der einsamsten Insel'],['Biddle wants to anchor off the north point of Tristan da Cunha when a sail comes round from the south-east. Neither captain knows that peace has been in force for five weeks.','Biddle will vor der Nordspitze von Tristan da Cunha ankern, da taucht von Südosten ein Segel auf. Beide Kapitäne wissen nicht, dass seit fünf Wochen Frieden ist.']],
    ['12:00',['Biddle waits','Biddle wartet'],['The stranger is Penguin, sent out to hunt American privateers. She has the wind and comes on. Biddle sails off a little and heaves to so that she can reach him.','Die Fremde ist die Penguin, ausgeschickt zur Jagd auf amerikanische Kaperschiffe. Sie hat den Wind für sich und kommt heran. Biddle läuft ein Stück ab und dreht bei, damit sie ihn erreicht.']],
    ['13:40',['Musket shot','Auf Musketenschussweite'],['Penguin comes down with the wind, turns beside her, shows the British flag and fires a gun. For a quarter of an hour both run on side by side, broadside against broadside.','Die Penguin kommt mit dem Wind herunter, dreht neben ihr auf, zeigt die britische Flagge und feuert einen Schuss. Eine Viertelstunde laufen beide nebeneinander, Breitseite gegen Breitseite.']],
    ['13:50',['Dickenson falls','Dickenson fällt'],['The Americans shoot faster and better. Dickenson steers for Hornet to board her and is mortally wounded at that moment. Lieutenant McDonald carries out the plan.','Die Amerikaner schießen schneller und besser. Dickenson steuert auf die Hornet zu, um zu entern, und wird in diesem Augenblick tödlich getroffen. Leutnant McDonald führt den Plan aus.']],
    ['13:56',['The bowsprit in the rigging','Der Bugspriet in den Wanten'],['Penguin’s bowsprit runs in between the main and mizen masts of Hornet. But nobody boards. The American marines fire down on her forecastle.','Der Bugspriet der Penguin fährt zwischen Groß- und Besanmast der Hornet. Doch niemand entert. Die amerikanischen Seesoldaten feuern auf ihr Vorschiff hinunter.']],
    ['14:00',['A voice says surrender','Eine Stimme ruft Aufgabe'],['The swell lifts the ships apart, and Penguin loses her foremast and bowsprit. Someone calls that she surrenders. Biddle climbs up to see and is shot in the neck by two marines. He keeps his men from firing on the beaten ship.','Der Seegang reißt die Schiffe auseinander, die Penguin verliert Fockmast und Bugspriet. Jemand ruft, sie ergebe sich. Biddle steigt hoch, um nachzusehen, und wird von zwei Seesoldaten in den Hals geschossen. Er hält seine Leute davon ab, weiter auf das geschlagene Schiff zu feuern.']],
    ['14:02',['The last duel','Das letzte Duell'],['Hornet has turned and shows her fresh broadside when McDonald gives up. Penguin is so full of holes that she has to be sunk. It is the last fight of this war between ships of the two navies.','Die Hornet hat gewendet und zeigt ihre frische Breitseite, da gibt McDonald auf. Die Penguin ist so durchlöchert, dass sie versenkt werden muss. Es ist das letzte Gefecht dieses Kriegs zwischen Schiffen der beiden Marinen.']]
  ],
  ships,fates,grapples:[[3.95,4.45,'PEN','HOR',28,-15,-70]],
  guns:`1.99 3.9 HOR PEN;2 3.85 PEN HOR;3.95 4.4 HOR PEN`,
  fights:[[1.95,4.9,590,370,['Hornet against Penguin','Hornet gegen Penguin'],'PEN HOR']],
  sea:{
    printed:0,keep:[[0,0,1200,860]],
    metres:10,wind:202,swell:210,ensigns:['white','usa'],nations:[0,1],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,46,36,.4,1.2,.35],[1,51,0,.4,1.2,.35],[2,47,326,.4,1.2,.4],[6,44,319,.45,1.2,.4]],
    shots:[[0,'HOR',760,330,12],[1,'PEN',420,300,10],[2,'HOR',330,330,9],[3,'HOR',300,20,9],[4,'HOR',210,40,10],[5,'PEN',260,340,9],[6,'PEN',300,340,9]],
    views:[[['Off the island','Vor der Insel'],[760,400],6000,350,26],['PEN'],['HOR']]
  },
  totals:[
    [['British','Briten'],['1 brig with 132 men','1 Brigg mit 132 Mann'],['14 killed and 28 wounded, the ship lost','14 Tote und 28 Verwundete, das Schiff verloren']],
    [['Americans','Amerikaner'],['1 ship-rigged sloop with 142 men','1 vollgetakelte Korvette mit 142 Mann'],['2 killed and 9 wounded','2 Tote und 9 Verwundete']]
  ],
  notes:[
    ['Times, wind and course of the fight follow Roosevelt. The exact place off the north coast and the approach are reconstructed.','Zeiten, Wind und Verlauf folgen Roosevelt. Der genaue Ort vor der Nordküste und die Annäherung sind rekonstruiert.'],
    ['The Treaty of Ghent was ratified on 17 February 1815. For the South Atlantic it allowed captures for some weeks more, so Penguin counted as a lawful prize.','Der Friede von Gent wurde am 17. Februar 1815 ratifiziert. Im Südatlantik durften noch einige Wochen lang Schiffe erobert werden, daher galt die Penguin als rechtmäßige Prise.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 2','https://archive.org/details/navalwarof1812or02roosrich'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
