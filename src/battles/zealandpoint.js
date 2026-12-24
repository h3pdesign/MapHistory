import {seaBattle} from './build.js'
import ground,{shoals} from './zealandpoint-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
NAS|0|64|HMS Nassau|Capt Campbell|64|1|17||||yellow2|afloat
0 860 40 265; 1 640 60 248; 2 452 206 212; 2.6 470 330 171; 3 486 420 157; 3.4 548 510 139; 4 634 588 132; 5 716 662 100; 5.5 758 700 129; 6 804 734 121; 6.6 846 752 104; 6.9 868 750 60; 7.4 884 720 40; 7.88 890 706 20; 8 890 706 20
STA|0|64|HMS Stately|Capt Parker|64|4|31||||yellow1|afloat
0 920 20 267; 1 700 30 255; 2 500 130 219; 3 450 340 174; 3.6 530 440 140; 4 600 520 135; 5 690 600 110; 5.5 744 650 133; 6 788 690 126; 6.6 830 712 104; 7 852 706 70; 7.5 862 680 40; 7.88 866 668 20; 8 866 668 20
QUE|0|frigate|HMS Quebec||32||||||yellow1|afloat
0 60 860 10; 1 120 520 11; 1.5 160 330 19; 2 230 200 47; 2.6 300 200 117; 3 350 260 142; 4 470 420 142; 5 610 590 137; 5.6 700 670 131; 6 750 710 121; 6.6 794 726 80; 7 806 700 60; 7.5 816 676 40; 7.88 818 662 20; 8 818 662 20
LYN|0|frigate|HMS Lynx||18||||||black|afloat
0 30 880 12; 1 90 600 11; 1.5 120 400 13; 2 170 240 26; 2.6 230 170 73; 3 300 200 134; 4 430 360 139; 5 560 500 134; 6 690 610 122; 7 770 630 90; 7.88 782 624 60; 8 782 624 60
FAL|0|brig|HMS Falcon||16||||||black|afloat
0 100 880 349; 1 60 680 357; 1.5 80 470 10; 2 130 290 20; 2.6 190 170 47; 3 260 170 124; 4 380 300 137; 5 510 440 135; 6 640 560 126; 7 720 590 90; 7.88 732 584 60; 8 732 584 60
PCF|1|74|Prins Christian Frederik|Capt Jessen|74|55|88||mt6.3|6.96|yellow2|burnt
0 110 640 9; .5 140 440 12; 1 196 232 26; 1.4 262 190 115; 2 400 326 141; 2.5 446 420 148; 3 512 506 138; 3.5 578 568 129; 4 646 614 129; 5 726 690 133; 5.5 764 724 131; 6 798 752 130; 6.5 818 770 137; 6.88 826 782 125; 8 826 782 125`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  burnt:['Aground on the rocks, burnt by the British the next evening','Auf den Felsen gestrandet, am nächsten Abend von den Briten verbrannt']
}

export default seaBattle({
  id:'zealandpoint',title:['Battle of Zealand Point','Seeschlacht vor Sjællands Odde'],colours:['#a81f2d','#2459a8'],
  commands:['Parker','Jessen'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['British','Briten'],['Danes','Dänen']],
  phases:[
    ['14:00',['The last ship of the line','Das letzte Linienschiff'],['The British took the whole Danish fleet home in 1807. Only Prins Christian Frederik escaped, because she lay in Norway. She is to cover the crossing of a French army to Sweden. Now she draws a British frigate and two sloops away to the north, and there two ships of the line come into sight.','1807 haben die Briten die ganze dänische Flotte mitgenommen. Nur die Prins Christian Frederik entging ihnen, weil sie in Norwegen lag. Sie soll die Überfahrt eines französischen Heeres nach Schweden decken. Jetzt lockt sie eine britische Fregatte und zwei kleinere Schiffe nach Norden, und dort kommen zwei Linienschiffe in Sicht.']],
    ['17:30',['Round the reef','Um das Riff'],['Jessen holds a council with his officers and decides to run for the Sound and the guns of Kronborg. He gets round the reef of Sjællands Odde three miles ahead of the enemy. Then the wind veers against him.','Jessen berät sich mit seinen Offizieren und will in den Øresund, unter die Kanonen von Kronborg. Er kommt drei Meilen vor dem Gegner um das Riff von Sjællands Odde. Dann dreht der Wind gegen ihn.']],
    ['19:30',['The first shots','Die ersten Schüsse'],['It is dark. Jessen keeps close to the land, to run ashore if nothing else is left, and fires at Nassau over his stern. Nassau is an old Danish ship herself, taken at Copenhagen the year before.','Es ist dunkel. Jessen hält sich dicht unter Land, um notfalls zu stranden, und feuert über das Heck auf die Nassau. Sie war selbst ein dänisches Schiff und wurde im Jahr zuvor in Kopenhagen erbeutet.']],
    ['20:05',['Broadside to broadside','Breitseite gegen Breitseite'],['Nassau comes up between the Danes and the shore. The two ships fight side by side.','Die Nassau schiebt sich zwischen die Dänen und das Ufer. Die beiden Schiffe kämpfen Seite an Seite.']],
    ['20:45',['Stately joins in','Die Stately greift ein'],['Stately takes her place on the other quarter. Jessen has to serve the guns on both sides at once, with a crew weakened by typhus and new men who came aboard over the ice.','Die Stately setzt sich schräg hinter die andere Seite. Jessen muss die Geschütze auf beiden Seiten zugleich bedienen, mit einer vom Typhus geschwächten Besatzung und neuen Leuten, die über das Eis an Bord kamen.']],
    ['21:00',['A breath','Eine Atempause'],['The British draw off for a few minutes to repair their rigging. Lieutenant Peter Willemoes, the young hero of the battle of Copenhagen, is killed in this fight, aged 24.','Die Briten ziehen sich für einige Minuten zurück und flicken ihre Takelage. In diesem Gefecht fällt Leutnant Peter Willemoes, der junge Held der Schlacht von Kopenhagen, mit 24 Jahren.']],
    ['22:00',['Three against one','Drei gegen einen'],['The two return, and the frigate Quebec joins them. The Danish ship lies shot to pieces between three opponents, closer and closer to the rocks. Jessen hopes that the enemy will run aground with him.','Die beiden kommen zurück, dazu die Fregatte Quebec. Das dänische Schiff liegt zerschossen zwischen drei Gegnern, immer dichter an den Felsen. Jessen hofft, dass die Gegner mit ihm stranden.']],
    ['22:30',['Aground','Auf Grund'],['Jessen hauls down his flag. The British turn away in time. Prins Christian Frederik drives onto the rocks 300 metres from the beach and cannot be got off.','Jessen streicht die Flagge. Die Briten drehen rechtzeitig ab. Die Prins Christian Frederik treibt 300 Meter vor dem Strand auf die Felsen und ist nicht mehr freizubekommen.']],
    [['23 March 20:50','23. März 20:50'],['The end','Das Ende'],['All day boats have brought off the prisoners and the wounded. In the evening the British burn the ship, and she blows up. The dead lie in one grave at the church of Odden, with verses by the poet Grundtvig.','Den ganzen Tag haben Boote die Gefangenen und Verwundeten geholt. Am Abend verbrennen die Briten das Schiff, es explodiert. Die Toten liegen in einem Grab an der Kirche von Odden, mit Versen des Dichters Grundtvig.']]
  ],
  ships,fates,grapples:[],fire:{PCF:[7.4,7.8]},blast:{PCF:7.86},
  guns:`2 2.9 PCF NAS;2.9 4.7 NAS PCF;2.9 4.7 PCF NAS;3.9 4.75 STA PCF;3.95 4.75 PCF STA;5.25 6.85 NAS PCF;5.25 6.85 STA PCF;5.3 6.8 PCF NAS;5.3 6.7 PCF STA;5.6 6.8 QUE PCF`,
  fights:[[1.9,3.9,480,440,['Nassau catches up','Die Nassau holt auf'],'NAS PCF'],[3.9,6.9,740,680,['Prins Christian Frederik surrounded','Die Prins Christian Frederik umringt'],'PCF NAS STA QUE']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:8,wind:30,swell:20,moon:false,ensigns:['white','danish'],nations:[0,3],ground,shoals,lanterns:true,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,30,213,.5,.9,.5],[1,6,263,.5,.9,.6],[1.5,-3,275,.5,.9,.6],[2,-9.5,288,.45,.9,.6],[3,-9.5,295,.45,.9,.6],[6,-9.5,324,.45,.9,.6],[7,-9.5,332,.45,.9,.6],[8,-9.5,306,.45,.8,.6]],
    shots:[[0,'PCF',420,200,11],[1,'PCF',340,240,9],[2,'PCF',330,310,9],[3,'NAS',320,330,9],[4,'PCF',360,20,9],[5,'PCF',360,30,9],[6,'PCF',360,20,9],[7,'PCF',340,30,9],[8,'PCF',560,340,9]],
    views:[[['Whole battle','Ganze Schlacht'],[560,460],4600,20,28],['PCF'],['NAS'],['STA'],['QUE'],[['Coast of Odden','Küste von Odden'],[810,790],1100,20,14]]
  },
  totals:[[['British','Briten'],['2 ships of the line, a frigate and 2 sloops','2 Linienschiffe, eine Fregatte und 2 Korvetten'],['5 killed and 48 wounded, no ship lost','5 Tote und 48 Verwundete, kein Schiff verloren']],
    [['Danes','Dänen'],['1 ship of the line','1 Linienschiff'],['55 killed and 88 wounded, the ship burnt','55 Tote und 88 Verwundete, das Schiff verbrannt']]],
  notes:[
    ['Times and positions of the ships follow Anderson, who used Danish accounts, and the British logs. They differ by up to half an hour. The courses are reconstructed.','Zeiten und Stellungen der Schiffe folgen Anderson, der dänische Berichte benutzte, und den britischen Logbüchern. Sie weichen um bis zu eine halbe Stunde voneinander ab. Die Kurse sind rekonstruiert.'],
    ['The place where the ship ran aground is known. The coast is that of today, the reef is drawn roughly. The third British ship of the line, Vanguard, was not there in time.','Die Stelle, an der das Schiff strandete, ist bekannt. Die Küste ist die von heute, das Riff grob gezeichnet. Das dritte britische Linienschiff, die Vanguard, war nicht rechtzeitig da.'],
    ['The night had no moon and is shown lighter than it was. 3D ships are typical of their rate, the colours of their sides are assumed.','Die Nacht war mondlos und ist heller gezeigt, als sie war. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],['Battle of Zealand Point','https://en.wikipedia.org/wiki/Battle_of_Zealand_Point']]
})
