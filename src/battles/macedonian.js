import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
MAC|0|frigate|HMS Macedonian|Capt Carden|49|43|61||z2.85 ft3.02 mt3.1|4.95|yellow1|prize
0 1000 680 300; 1 740 520 296; 1.4 650 474 290; 1.7 596 470 280; 2 560 474 275; 2.5 520 478 262; 3 495 474 250; 3.4 487 470 262; 4 486 466 290; 5 484 462 305; 6 484 458 312; 7 484 454 318
UNI|1|frigate|USS United States|Commodore Decatur|54|7|5||||yellow2|whole
0 800 130 224; 1 560 330 224; 1.6 490 404 224; 2 462 432 224; 3 440 454 224; 3.6 415 482 222; 3.9 392 512 215; 4.1 380 545 180; 4.3 395 568 110; 4.5 425 560 60; 4.75 462 508 38; 4.9 478 470 40; 5 492 446 60; 5.3 512 434 75; 6 530 430 80; 7 552 428 80`

const fates={
  prize:['Taken, sails on as USS Macedonian','Erobert, fährt als USS Macedonian weiter'],
  whole:['Hardly damaged','Kaum beschädigt']
}

export default seaBattle({
  id:'macedonian',title:['United States against Macedonian','United States gegen Macedonian'],colours:['#a81f2d','#2459a8'],
  commands:['Carden','Decatur'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    ['09:00',['Sails at sunrise','Segel bei Sonnenaufgang'],['West of the Canary Islands two frigates see each other from twelve miles away. Carden has the wind on his side and the faster ship. Decatur keeps his heavy frigate close to the wind and lets him come.','Westlich der Kanaren sehen sich zwei Fregatten aus zwölf Meilen Entfernung. Carden hat den Windvorteil und das schnellere Schiff. Decatur hält seine schwere Fregatte hart am Wind und lässt ihn kommen.']],
    ['09:45',['Too far away','Zu weit entfernt'],['Carden keeps the wind instead of closing at once, and the ships pass each other. Decatur’s first broadside falls short. The next ones, from his long 24-pounders, do not.','Carden will den Windvorteil nicht aufgeben und geht nicht sofort heran, die Schiffe laufen aneinander vorbei. Decaturs erste Breitseite liegt zu kurz. Die nächsten aus seinen langen 24-Pfündern nicht mehr.']],
    ['10:15',['Head on into the fire','Von vorn ins Feuer'],['Now Carden turns towards the enemy and comes down almost bows on, hardly able to answer. The Americans fire so fast that the British think their ship is burning. Decatur backs his main topsail and waits.','Nun dreht Carden auf den Gegner zu und kommt fast mit dem Bug voran, kaum fähig zu antworten. Die Amerikaner feuern so schnell, dass die Briten glauben, das Schiff brenne. Decatur nimmt Fahrt heraus und wartet.']],
    ['10:45',['The masts go','Die Masten fallen'],['At close range Macedonian loses her mizen mast, the fore and main topmasts and the main yard. More than a third of her crew are dead or wounded. She drifts away to leeward.','Aus der Nähe verliert die Macedonian den Besanmast, Vor- und Großmarsstenge und die Großrah. Mehr als ein Drittel der Besatzung ist tot oder verwundet. Sie treibt nach Lee ab.']],
    ['11:00',['Decatur sails away','Decatur segelt davon'],['United States draws ahead and turns through the wind. The British cheer, because they think she is running. She is only coming back on the other tack.','Die United States zieht nach vorn und wendet. Die Briten jubeln, weil sie glauben, sie fliehe. Sie kommt nur auf dem anderen Bug zurück.']],
    ['11:15',['Under her lee','In Lee'],['United States comes up under the lee of the wreck, with hardly a rope cut. Carden asks his officers and strikes.','Die United States legt sich in Lee neben das Wrack, kaum ein Tau ist zerschnitten. Carden befragt seine Offiziere und ergibt sich.']],
    [['Two weeks later','Zwei Wochen später'],['A prize for Newport','Eine Prise für Newport'],['The Americans repair her on the open sea and bring her across the ocean. She is the only British frigate ever taken into an American port as a prize, and sails as USS Macedonian.','Die Amerikaner setzen sie auf offener See instand und bringen sie über den Ozean. Sie ist die einzige britische Fregatte, die je als Prise in einen amerikanischen Hafen kam, und fährt als USS Macedonian weiter.']]
  ],
  ships,fates,grapples:[],
  guns:`.95 1.3 UNI MAC;1 1.3 MAC UNI;1.4 3.6 UNI MAC;1.6 3.5 MAC UNI`,
  fights:[[1.9,3.7,490,460,['The Macedonian comes down','Die Macedonian kommt herunter'],'MAC UNI']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:6,wind:157,swell:160,ensigns:['red','usa'],nations:[0,1],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,33,130,.4,1,.25],[1,40,141,.4,1,.25],[2,44,149,.4,1,.3],[3,47,161,.4,1,.4],[5,48,169,.4,1,.35],[6,45,200,.4,.9,.25]],
    shots:[[0,'MAC',650,330,11],[1,'UNI',580,330,9],[2,'UNI',450,300,10],[3,'MAC',260,220,9],[4,'MAC',300,190,10],[5,'MAC',240,320,9],[6,'MAC',300,30,9]],
    views:[[['Whole battle','Ganze Schlacht'],[560,430],4200,330,28],['MAC'],['UNI']]
  },
  totals:[
    [['British','Briten'],['1 frigate with 301 men','1 Fregatte mit 301 Mann'],['43 killed and 61 wounded, the ship taken','43 Tote und 61 Verwundete, das Schiff erobert']],
    [['Americans','Amerikaner'],['1 frigate with 478 men','1 Fregatte mit 478 Mann'],['7 killed and 5 wounded','7 Tote und 5 Verwundete']]
  ],
  notes:[
    ['Times, wind and manoeuvres follow Roosevelt. Exact courses and distances are reconstructed, the approach is shortened.','Zeiten, Wind und Manöver folgen Roosevelt. Genaue Kurse und Abstände sind rekonstruiert, die Annäherung ist verkürzt.'],
    ['Roosevelt puts the strength of the ships at three to two and the losses at one to nine. He blames poor British gunnery.','Roosevelt schätzt das Kräfteverhältnis auf drei zu zwei und die Verluste auf eins zu neun. Er führt das auf das schlechte Schießen der Briten zurück.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 1','https://archive.org/details/navalwarof1812or01roosiala'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
