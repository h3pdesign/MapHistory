import {seaBattle} from './build.js'
import ground from './maltaconvoy-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
ALE|0|74|HMS Alexander|Lieut Harrington|74|0|0||||yellow2|afloat
0 690 690 48; .5 754 632 42; 1 816 552 37; 1.3 850 505 23; 2 880 400 356; 3 838 330 324; 4 800 290 306; 5 744 262 296; 5.8 700 242 294; 6 698 241 294
SUC|0|frigate|HMS Success|Capt Peard|32|1|9||mt4.3||yellow1|damaged
0 860 120 243; 1 760 170 233; 2 690 250 197; 2.6 730 268 83; 3 768 240 15; 3.5 760 214 330; 4 735 200 300; 4.6 712 184 290; 5 700 176 285; 5.85 688 170 285; 6 688 170 285
FOU|0|80|HMS Foudroyant|Rear-Admiral Nelson · Capt Berry|80|0|0||||yellow2|afloat
0 440 60 114; 1 520 96 115; 2 590 130 129; 3 610 170 159; 4 622 214 162; 4.6 632 236 137; 5 646 240 80; 5.5 672 226 60; 5.88 684 214 50; 6 684 214 50
NOR|0|74|HMS Northumberland|Capt Martin|74|0|0||||yellow1|afloat
0 390 50 105; 1 474 72 106; 2 545 95 123; 3 578 140 142; 4 606 172 132; 4.6 636 192 118; 5 652 196 90; 5.88 668 194 80; 6 668 194 80
AUD|0|74|HMS Audacious|Capt Gould|74|0|0||||yellow1|afloat
0 340 80 117; 1 420 120 118; 2 490 160 126; 3 530 200 137; 4 560 236 132; 5 600 262 113; 5.88 640 270 101; 6 640 270 101
QCH|0|100|HMS Queen Charlotte|Vice-Admiral Lord Keith · Capt Todd|100|0|0||||yellow2|harbour
0 170 150 110; 6 170 150 110
GEN|1|74|Généreux|Rear-Admiral Perrée|74|||1||5.85|yellow2|prize
0 1010 320 234; 1 870 420 245; 1.35 850 395 330; 2 830 318 339; 2.6 802 270 316; 3 776 262 300; 3.5 744 246 290; 4 722 234 294; 5 690 222 300; 5.88 680 230 290; 6 680 230 290
BAD|1|frigate|Badine||28||||||yellow1|toulon
0 960 290 233; 1 826 390 243; 1.35 820 360 340; 2 806 290 12; 2.5 850 220 60; 3 930 190 71; 4 1050 150 71; 5 1130 120 70; 5.88 1164 108 71; 6 1164 108 71
FAU|1|frigate|Fauvette||20||||||black|toulon
0 1040 270 234; 1 900 370 243; 1.35 890 345 340; 2 862 280 4; 2.5 900 210 60; 3 976 170 63; 4 1080 118 63; 5 1146 84 64; 5.88 1172 74 69; 6 1172 74 69
SPA|1|frigate|Sans Pareille||20||||||black|toulon
0 1070 320 238; 1 940 400 252; 1.35 920 370 340; 2 900 300 7; 2.5 936 236 60; 3 1010 210 71; 4 1100 180 70; 5 1150 160 69; 5.88 1174 152 72; 6 1174 152 72
VIL|1|frigate|Ville de Marseille|||||||.95|black|prize2
0 1040 420 240; .6 938 480 240; .9 890 508 240; 1.15 868 520 250; 2 852 512 280; 6 850 506 280`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  damaged:['Rigging shot up by one broadside, drifts','Von einer Breitseite in der Takelage getroffen, treibt'],
  harbour:['Watches the harbour of Valletta','Bewacht den Hafen von Valletta'],
  prize:['Taken, sails later for Britain','Erobert, fährt später für Großbritannien'],
  prize2:['Transport with food, taken at eight in the morning','Transporter mit Lebensmitteln, um acht Uhr morgens erobert'],
  toulon:['Escapes to Toulon','Entkommt nach Toulon']
}

export default seaBattle({
  id:'maltaconvoy',title:['Battle of the Malta Convoy','Gefecht um den Malta-Geleitzug'],colours:['#a81f2d','#2459a8'],
  commands:['Nelson','Perrée'],
  plan:{height:760,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['06:45',['A convoy at dawn','Ein Geleitzug im Morgengrauen'],['French troops have been shut up in Valletta for a year and a half and are starving. Rear-Admiral Perrée is bringing them 3,000 soldiers and food from Toulon. Alexander sees his ships off the coast at first light and gives chase.','In Valletta sind französische Truppen seit anderthalb Jahren eingeschlossen und hungern. Konteradmiral Perrée bringt ihnen aus Toulon 3.000 Soldaten und Lebensmittel. Die Alexander sieht seine Schiffe beim ersten Licht vor der Küste und nimmt die Jagd auf.']],
    ['08:00',['The food is lost','Die Lebensmittel sind verloren'],['Alexander forces the transport Ville de Marseille to stop. Nelson is beating up against the south-east wind with Foudroyant, Northumberland and Audacious. Lord Keith stays in front of the harbour with Queen Charlotte.','Die Alexander zwingt den Transporter Ville de Marseille zum Halten. Nelson kreuzt mit Foudroyant, Northumberland und Audacious gegen den Südostwind heran. Lord Keith bleibt mit der Queen Charlotte vor dem Hafen.']],
    ['13:30',['Perrée is left alone','Perrée bleibt allein'],['The three smaller French warships tack and run for the open sea. Généreux cannot follow them without passing Alexander. Perrée turns away before the wind, straight towards the other British ships.','Die drei kleineren französischen Kriegsschiffe wenden und laufen aufs offene Meer. Die Généreux kann ihnen nicht folgen, ohne an der Alexander vorbeizumüssen. Perrée dreht vor den Wind ab, genau auf die übrigen Briten zu.']],
    ['14:30',['A frigate in her way','Eine Fregatte im Weg'],['The little Success lies down across the bows of the ship of the line and fires along her whole length. A splinter blinds Perrée’s left eye. “It is nothing, my friends, let us go on with our work,” he calls.','Die kleine Success legt sich vor den Bug des Linienschiffs und feuert der Länge nach hindurch. Ein Splitter trifft Perrée ins linke Auge. „Es ist nichts, meine Freunde, machen wir weiter“, ruft er.']],
    ['15:30',['Perrée falls','Perrée fällt'],['The next broadside takes off Perrée’s right leg. He dies that evening. Généreux has turned and fires once at Success, killing one man and wounding nine. The frigate drifts away with torn rigging.','Die nächste Breitseite reißt Perrée das rechte Bein ab. Er stirbt am Abend. Die Généreux hat gedreht und feuert einmal auf die Success, ein Mann fällt, neun werden verwundet. Die Fregatte treibt mit zerfetzter Takelage ab.']],
    ['16:30',['Nelson arrives','Nelson ist da'],['Foudroyant and Northumberland come up on both sides. Foudroyant fires two shots.','Foudroyant und Northumberland kommen auf beiden Seiten heran. Die Foudroyant gibt zwei Schüsse ab.']],
    ['17:30',['One broadside for honour','Eine Breitseite für die Ehre'],['Généreux fires a last broadside and hauls down her flag. She was one of only two French ships of the line to escape from the Nile. Valletta gets nothing, and gives up in September.','Die Généreux feuert eine letzte Breitseite und streicht die Flagge. Sie war eines von nur zwei französischen Linienschiffen, die der Schlacht am Nil entkommen waren. Valletta bekommt nichts und gibt im September auf.']]
  ],
  ships,fates,grapples:[],
  guns:`.75 .95 ALE VIL;2.7 4.2 SUC GEN;3.5 4 GEN SUC;5 5.3 FOU GEN;5.55 5.85 GEN FOU;5.6 5.85 GEN NOR`,
  fights:[[.7,1.2,860,520,['The transport is stopped','Der Transporter wird gestoppt'],'ALE VIL'],[2.6,4.3,755,238,['Success against Généreux','Success gegen Généreux'],'SUC GEN'],[4.9,5.9,672,220,['Nelson comes up','Nelson kommt heran'],'FOU NOR GEN']],
  sea:{
    printed:0,keep:[[0,0,1200,760]],
    metres:14,wind:135,swell:130,moon:false,ensigns:['white','french'],jack:'oldJack',nations:[0,1],flags:{FOU:'blue',QCH:'red'},approach:[-1,0],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,1,105,.4,.8,.6],[1,14,116,.35,.8,.4],[2,39,204,.35,.9,.3],[3,33,221,.35,.9,.3],[4,24,234,.35,.9,.3],[5,13,245,.4,.8,.4],[6,2,254,.45,.8,.5]],
    shots:[[0,'GEN',420,290,12],[1,'ALE',330,60,10],[2,'GEN',360,200,10],[3,'GEN',320,330,9],[4,'SUC',300,60,10],[5,'GEN',340,20,10],[6,'GEN',360,320,9]],
    views:[[['Whole battle','Ganze Schlacht'],[720,300],6500,20,28],['ALE'],['SUC'],['FOU'],['GEN'],[['Coast near Valletta','Küste bei Valletta'],[240,230],2200,40,16]]
  },
  totals:[[['British','Briten'],['5 ships of the line and a frigate','5 Linienschiffe und eine Fregatte'],['1 killed and 9 wounded, all in Success','1 Toter und 9 Verwundete, alle auf der Success']],
    [['French','Franzosen'],['1 ship of the line, 3 corvettes and a transport','1 Linienschiff, 3 Korvetten und ein Transporter'],['Généreux and the transport taken, Perrée killed','Généreux und der Transporter erobert, Perrée gefallen']]],
  notes:[
    ['Times and the course of the fight follow Clowes. No source gives the exact positions: Alexander came from the south-east side of the island, Nelson’s ships from the lee side. All courses are reconstructed.','Zeiten und Ablauf folgen Clowes. Genaue Positionen nennt keine Quelle: Die Alexander kam von der Südostseite der Insel, Nelsons Schiffe von der windabgewandten Seite. Alle Kurse sind rekonstruiert.'],
    ['The time of Perrée’s death wound is estimated. The transports that got away and the British ship Lion, on guard near Gozo, are left out. The corvettes and the transport are drawn as small frigates.','Der Zeitpunkt von Perrées tödlicher Verwundung ist geschätzt. Die entkommenen Transporter und die britische Lion, die bei Gozo wachte, fehlen. Korvetten und Transporter sind als kleine Fregatten gezeichnet.'],
    ['The coast is that of today, with the breakwaters of the modern harbours. 3D ships are typical of their rate, the colours of their sides are assumed.','Die Küste ist die von heute, mit den Molen der modernen Häfen. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Battle of the Malta Convoy','https://en.wikipedia.org/wiki/Battle_of_the_Malta_Convoy']]
})
