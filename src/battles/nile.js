import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. Before the first phase given here the British sail along `track`.
const ships=`
GOL|0|74|HMS Goliath|Capt Foley|74|21|41||||yellow2|won
1.66 650 335 160; 1.9 688 400 145; 2.03 704 436 140; 2.14 728 456 110; 2.32 765 461 138; 8.8 765 461 138; 9.35 860 585 150; 11 862 588 150
ZEA|0|74|HMS Zealous|Capt Hood|74|1|7||||red1|won
1.74 644 322 160; 2 684 396 145; 2.15 700 422 138; 9.7 700 422 138; 10.5 1000 440 95; 10.8 1070 470 100; 11 1060 500 250
ORI|0|74|HMS Orion|Capt Saumarez|74|13|29||||yellow2|won
1.79 636 322 165; 2.05 668 420 160; 2.3 716 486 110; 2.6 800 506 95; 2.85 852 508 105; 3 877 511 138; 11 877 511 138
AUD|0|74|HMS Audacious|Capt Gould|74|1|35||||yellow2|won
1.85 650 318 145; 2.1 724 390 125; 2.3 747 426 138; 11 747 426 138
THE|0|74|HMS Theseus|Capt Miller|74|5|30||||yellow2|won
1.9 640 318 155; 2.2 690 404 150; 2.4 714 456 130; 2.6 762 488 95; 2.8 799 463 100; 2.9 799 461 138; 8.8 799 461 138; 9.3 950 632 130; 11 952 634 130
VAN|0|74|HMS Vanguard|Capt Berry · Rear-Admiral Nelson|74|30|75||||yellow2|won
1.95 646 300 145; 2.4 740 368 118; 2.65 796 402 122; 2.8 828 434 138; 11 828 434 138
MIN|0|74|HMS Minotaur|Capt Louis|74|23|64||||yellow2|won
2 640 280 145; 2.5 752 360 118; 2.75 830 412 125; 2.9 867 453 138; 11 867 453 138
DFE|0|74|HMS Defence|Capt Peyton|74|4|11||ft6.5||yellow2|won
2.1 634 266 145; 2.6 770 360 116; 3 860 424 125; 3.3 915 488 138; 11 915 488 138
BLP|0|74|HMS Bellerophon|Capt Darby|74|49|148||z4.6 m4.8 f5.25||yellow2|won
2.2 630 252 145; 2.8 790 350 114; 3.3 930 436 124; 3.7 1012 542 138; 5 1012 542 138; 5.4 1092 588 130; 6 1150 640 120; 7 1182 676 110; 11 1182 676 110
MAJ|0|74|HMS Majestic|Capt Westcott|74|50|143||m8.6 z8.65||yellow2|won
2.3 624 238 145; 2.9 800 338 112; 3.5 980 446 124; 3.9 1046 565 145; 4.4 1078 594 138; 4.7 1102 620 138; 11 1102 620 138
ALE|0|74|HMS Alexander|Capt Ball|74|14|58||||yellow2|won
2.7 475 21 90; 3.1 556 38 130; 3.6 630 236 150; 4.4 880 400 118; 4.8 1034 538 155; 5.05 1012 574 225; 5.25 988 577 138; 8.9 988 577 138; 9.4 1010 612 138; 11 1010 612 138
SWI|0|74|HMS Swiftsure|Capt Hallowell|74|7|22||||yellow2|won
2.7 440 18 90; 3.1 520 30 110; 3.7 624 214 150; 4.5 880 420 118; 4.95 991 525 138; 11 991 525 138
LEA|0|50|HMS Leander|Capt Thompson|50|0|14||||yellow2|won
2 556 40 130; 2.9 566 60 160; 3.8 660 280 145; 4.6 880 440 118; 4.95 924 490 125; 5.1 936 508 60; 11 936 508 60
CUL|0|74|HMS Culloden|Capt Troubridge|74|0|0||||yellow2|aground
2.4 530 28 100; 2.7 507 62 150; 8.4 507 62 150; 9 560 50 60; 11 620 90 140
MUT|0|brig|HMS Mutine|Lieut Hardy|16||||||black|won
2.4 505 23 95; 2.9 540 46 140; 9 540 46 140; 11 640 60 140
GUE|1|74|Guerrier|Capt Trullet|74||||f2.1 m3.6 z3.9|6.05|yellow1|broken
0 723 428 318; 11 723 428 318
CNQ|1|74|Conquérant|Capt Dalbarade|74||||f2.7 z3|3.2|yellow1|prize
0 775 436 318; 11 775 436 318
SPT|1|74|Spartiate|Capt Emeriau|74||||z4 m4.2 f4.6|6.1|red1|prize
0 815 446 318; 11 815 446 318
AQU|1|74|Aquilon|Capt Thévenard|74||||m4.3 z4.5 f5|6.4|yellow1|prize
0 852 466 318; 11 852 466 318
PSV|1|74|Peuple Souverain|Capt Raccord|74||||f4.6 m4.8|8|red1|prize
0 900 501 318; 4.75 900 501 318; 5.1 926 552 318; 5.6 945 602 318; 11 945 602 318
FRA|1|80|Franklin|Capt Gilet · Rear-Admiral Blanquet du Chayla|80||||m7.4 z7.45|7.8|yellow2|prize
0 960 528 318; 11 960 528 318
LOR|1|120|L’Orient|Capt Casabianca · Vice-Admiral Brueys|120||||||yellow2|orient
0 997 555 318; 11 997 555 318
TON|1|80|Tonnant|Commodore Dupetit Thouars|80||||m7.5 z7.6 f8|10.8|yellow2|prize
0 1030 580 318; 7.2 1030 580 318; 7.8 1084 684 318; 10 1088 700 318; 11 1088 700 318
HEU|1|74|Heureux|Capt Etienne|74|||||9.7|yellow1|burnt
0 1060 605 318; 7.1 1060 605 318; 7.8 1040 690 250; 8.7 925 800 235; 11 925 800 235
MER|1|74|Mercure|Capt Cambon|74|||||9.75|red1|burnt
0 1087 633 318; 7.1 1087 633 318; 7.9 1070 716 240; 8.8 967 806 225; 11 967 806 225
GTE|1|80|Guillaume Tell|Capt Saulnier · Rear-Admiral Villeneuve|80||||||yellow2|away
0 1115 667 318; 9.9 1115 667 318; 10.2 1140 640 50; 10.8 1190 540 35
GEN|1|74|Généreux|Capt Le Joille|74||||||yellow1|away
0 1150 700 318; 9.9 1150 700 318; 10.3 1168 672 40; 10.8 1191 590 25
TIM|1|74|Timoléon|Capt Trullet|74||||f10.35 m10.36||yellow1|ashore
0 1175 735 318; 9.9 1175 735 318; 10.3 1022 842 245; 11 1022 842 245
SER|1|frigate|Sérieuse|Capt Martin|36||||f2.62 m2.64 z2.66|2.7|black|sunk
0 793 582 318; 11 793 582 318
ART|1|frigate|Artémise|Capt Standelet|40|||||9.1|black|artemise
0 885 625 318; 11 885 625 318
DIA|1|frigate|Diane|Capt Soleil · Rear-Admiral Decrès|40||||||black|away
0 1034 717 318; 9.9 1034 717 318; 10.4 1140 670 60; 10.8 1190 640 45
JUS|1|frigate|Justice|Capt Villeneuve|40||||||black|away
0 1107 752 318; 9.9 1107 752 318; 10.4 1160 730 60; 10.8 1190 690 40`

const fates={
  won:['Stays afloat','Bleibt flott'],
  aground:['Runs aground and takes no part. Afloat again at about two in the morning','Läuft auf Grund und nimmt nicht teil. Gegen zwei Uhr morgens wieder flott'],
  prize:['Taken and brought into the Royal Navy or home as a prize','Erobert und als Prise mitgenommen'],
  broken:['Taken, too badly damaged to keep and burnt','Erobert, zu schwer beschädigt und verbrannt'],
  burnt:['Runs aground, surrenders and is burnt by the British','Läuft auf Grund, ergibt sich und wird von den Briten verbrannt'],
  orient:['Burns and blows up at about 22:00','Brennt und fliegt gegen 22 Uhr in die Luft'],
  away:['Escapes on 2 August','Entkommt am 2. August'],
  ashore:['Runs ashore and is burnt by her own crew on 3 August','Läuft auf den Strand und wird am 3. August von der eigenen Besatzung verbrannt'],
  sunk:['Sunk by Orion','Von der Orion versenkt'],
  artemise:['Surrenders, is set on fire by her crew and blows up','Ergibt sich, wird von der Besatzung angezündet und explodiert']
}

// The British come from the west and round the end of the shoals in one line. Places in the line, then the way.
const line={GOL:0,ZEA:1,ORI:2,AUD:3,THE:4,VAN:5,MIN:6,DFE:7,BLP:8,MAJ:9,LEA:10,CUL:11,MUT:12,ALE:14,SWI:15}
const track=[[12,16],[430,18],[540,28],[584,70],[600,150],[620,240],[650,340]]
const codes=ships.trim().split(/\n(?=[A-Z]{3}\|)/).map(s=>s.slice(0,3))
function onTrack(far){
  for(let i=1;;i++){
    const [a,b]=track[i-1],[c,d]=track[i],l=Math.hypot(c-a,d-b)
    if(far<=l||i===track.length-1)return [a+(c-a)*far/l,b+(d-b)*far/l,(Math.atan2(c-a,b-d)*180/Math.PI+360)%360]
    far-=l
  }
}
function course(path,{army,fate,i}){
  if(army===0){
    const back=line[codes[i]]*24
    path.unshift(...[0,.25,.5,.75,1,1.3].map(t=>[t,340+t*300]).map(([t,far])=>[t,...onTrack(Math.max(2,far-back))]))
  }
  if(fate==='away')return 10.8
}

export default seaBattle({
  course,up:17,
  id:'nile',title:['Battle of the Nile','Seeschlacht bei Abukir'],colours:['#a81f2d','#154e9e'],
  commands:['Nelson','Brueys'],
  plan:{height:877,sheet:'RUMSEY~8~1~317640~90086491'},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['14:00',['Sails in the north-west','Segel im Nordwesten'],['Lookouts in Aboukir Bay sight the British fleet. Brueys lies at anchor in a long line behind shoals. Many of his men are ashore fetching water, and he does not expect an attack before morning. The British are still much further off than the map can show.','Ausgucke in der Bucht von Abukir sichten die britische Flotte. Brueys liegt in langer Linie hinter Untiefen vor Anker. Viele seiner Männer holen an Land Wasser, und vor dem Morgen rechnet er nicht mit einem Angriff. Die Briten stehen noch viel weiter entfernt, als die Karte zeigen kann.']],
    ['17:30',['Straight into the attack','Sofort zum Angriff'],['Nelson has no good chart of the bay, but the wind blows straight down the French line. He forms his ships on the move and attacks the van and the centre. The ships to leeward will hardly be able to help.','Nelson hat keine gute Karte der Bucht, aber der Wind weht genau die französische Linie entlang. Er ordnet seine Schiffe in Fahrt und greift Spitze und Mitte an. Die Schiffe in Lee werden kaum helfen können.']],
    ['18:30',['Goliath goes inside','Die Goliath läuft innen vorbei'],['Foley rounds the head of the French line in Goliath and anchors between it and the shore, where the French guns are not cleared for action. Zealous takes up her place at the bow of Guerrier and shoots away her foremast.','Foley umrundet mit der Goliath die Spitze der französischen Linie und ankert auf der Landseite, wo die französischen Geschütze nicht gefechtsklar sind. Die Zealous legt sich vor den Bug der Guerrier und schießt ihr den Fockmast weg.']],
    ['18:50',['Between two fires','Zwischen zwei Feuern'],['Orion, Audacious and Theseus follow on the inside. Orion sinks the frigate Sérieuse, which had dared to fire at her. Nelson anchors Vanguard on the outer side, within 80 yards of Spartiate. Culloden is stuck on the shoal at the entrance and warns the ships behind her.','Orion, Audacious und Theseus folgen auf der Innenseite. Die Orion versenkt die Fregatte Sérieuse, die auf sie zu feuern wagte. Nelson ankert mit der Vanguard außen, keine 75 Meter von der Spartiate. Die Culloden sitzt an der Einfahrt auf der Untiefe fest und warnt die Nachfolgenden.']],
    ['19:15',['Bellerophon and the giant','Die Bellerophon und der Riese'],['In the dark Bellerophon anchors beside L’Orient of 120 guns, far stronger than herself. Majestic runs into the ships astern and her captain Westcott is killed. The British carry four lights in a row to know each other.','Im Dunkeln ankert die Bellerophon neben der weit stärkeren L’Orient mit 120 Geschützen. Die Majestic gerät an die Schiffe dahinter, ihr Kapitän Westcott fällt. Die Briten führen vier Lichter in einer Reihe, um sich zu erkennen.']],
    ['20:20',['A gap in the line','Eine Lücke in der Linie'],['Bellerophon drifts away with her masts going over the side. Peuple Souverain has dropped out of the line, and little Leander slips into the gap and rakes the ships on both sides. Swiftsure and Alexander close on L’Orient. Brueys is killed. Nelson, hit on the forehead, has been carried below.','Die Bellerophon treibt ab, ihre Masten gehen über Bord. Die Peuple Souverain ist aus der Linie gefallen, und die kleine Leander schiebt sich in die Lücke und feuert den Schiffen auf beiden Seiten der Länge nach durch den Rumpf. Swiftsure und Alexander legen sich an die L’Orient. Brueys fällt. Nelson ist an der Stirn verwundet und unter Deck gebracht.']],
    ['21:00',['L’Orient burns','Die L’Orient brennt'],['Fire breaks out in the stern of the flagship, and the British aim at the flames so that nobody can put them out. The French van has fallen silent. Guerrier has held out for almost three hours without a mast.','Im Heck des Flaggschiffs bricht Feuer aus, und die Briten zielen in die Flammen, damit niemand löschen kann. Die französische Spitze ist verstummt. Die Guerrier hat fast drei Stunden lang ausgehalten, zuletzt ohne Masten.']],
    ['22:00',['The explosion','Die Explosion'],['L’Orient blows up. The blast is felt miles away, burning wreckage falls on ships all around, and for several minutes nobody fires. Boats save about 70 of her crew. Captain Casabianca and his young son are lost.','Die L’Orient fliegt in die Luft. Die Druckwelle ist meilenweit zu spüren, brennende Trümmer fallen auf die Schiffe ringsum, und minutenlang schießt niemand. Boote retten etwa 70 Mann. Kapitän Casabianca und sein junger Sohn kommen um.']],
    [['Midnight','Mitternacht'],['Tonnant fights on','Die Tonnant kämpft weiter'],['Franklin has surrendered with two thirds of her men killed or wounded. Dupetit Thouars, mortally wounded, has urged the crew of Tonnant never to give up the ship. The ships of the rear cut their cables. Exhausted gun crews fall asleep beside their guns.','Die Franklin hat sich ergeben, zwei Drittel ihrer Männer sind tot oder verwundet. Der tödlich verwundete Dupetit Thouars hat die Besatzung der Tonnant beschworen, das Schiff nie zu übergeben. Die Schiffe der Nachhut kappen ihre Ankertaue. Erschöpfte Geschützmannschaften schlafen neben ihren Kanonen ein.']],
    [['2 Aug. 04:00','2. Aug. 04:00'],['Firing begins again','Das Feuer beginnt von neuem'],['Before sunrise Alexander and Majestic open fire on the French rear, and Goliath and Theseus join them. The frigate Artémise surrenders, is set on fire by her crew and blows up. Heureux and Mercure lie aground and give up.','Noch vor Sonnenaufgang eröffnen Alexander und Majestic das Feuer auf die französische Nachhut, Goliath und Theseus kommen hinzu. Die Fregatte Artémise ergibt sich, wird von der Besatzung angezündet und explodiert. Heureux und Mercure sitzen fest und geben auf.']],
    [['2 Aug. noon','2. Aug. mittags'],['Four ships escape','Vier Schiffe entkommen'],['Villeneuve gets away with Guillaume Tell, Généreux and the frigates Diane and Justice. Only Zealous is able to chase them, and Nelson calls her back. Timoléon runs ashore.','Villeneuve entkommt mit Guillaume Tell, Généreux und den Fregatten Diane und Justice. Nur die Zealous kann ihnen folgen, Nelson ruft sie zurück. Die Timoléon läuft auf den Strand.']],
    [['3 August','3. August'],['The bay is British','Die Bucht ist britisch'],['The crew of Timoléon burn their ship. Tonnant surrenders last of all, a wreck without masts. Of 13 French ships of the line 11 are lost, and Bonaparte’s army is cut off in Egypt.','Die Besatzung der Timoléon verbrennt ihr Schiff. Als Letzte ergibt sich die Tonnant, ein Wrack ohne Masten. Von 13 französischen Linienschiffen sind 11 verloren, und Bonapartes Heer ist in Ägypten abgeschnitten.']]
  ],
  ships,fates,grapples:[],
  guns:`1.85 2.1 GUE GOL;1.85 2.1 CNQ GOL;1.95 2.12 GOL GUE;2.1 6 ZEA GUE;2.15 5 GUE ZEA;2.25 3.2 GOL CNQ;2.25 3.2 CNQ GOL;2.3 3.2 AUD CNQ;2.35 3.1 CNQ AUD;3.2 5.6 AUD GUE;2.35 2.6 SER ORI;2.5 2.68 ORI SER
2.85 5.6 THE SPT;2.85 4.4 SPT THE;2.8 6.05 VAN SPT;2.8 5.8 SPT VAN;2.75 3.6 AQU VAN;2.92 6.35 MIN AQU;2.95 6.1 AQU MIN;3.05 4.9 ORI PSV;3.05 4.9 PSV ORI;3.35 4.9 DFE PSV;3.35 4.9 PSV DFE
5.1 6.9 DFE FRA;5.1 6.9 FRA DFE;5.1 6.9 ORI FRA;5.12 7 LEA FRA;5.12 6.8 FRA LEA;3.7 5 BLP LOR;3.65 5.05 LOR BLP;3.8 4.5 MAJ TON;3.8 4.6 TON MAJ;4 5 HEU MAJ;4.4 5 MAJ HEU;4.7 7 MAJ MER;4.7 7 MER MAJ
4.95 6.9 SWI LOR;4.98 6.5 LOR SWI;5 6.9 FRA SWI;5.25 6.9 ALE LOR;5.2 6.4 LOR ALE;5.4 6.9 TON ALE;7.15 7.75 FRA DFE;7.15 7.75 DFE FRA;7.15 7.75 SWI FRA;7.2 8.3 TON ALE;7.2 8.3 ALE TON;7.3 8.5 MAJ TON;7.3 8.4 TON MAJ
9 9.9 ALE TON;9 9.7 TON ALE;9 9.7 MAJ TON;9.02 9.1 GOL ART;8.98 9.08 ART GOL;9.2 9.65 THE HEU;9.2 9.6 HEU THE;9.25 9.7 THE MER;9.25 9.8 GTE MAJ;9.25 9.9 MAJ GTE;9.3 9.9 GEN MAJ;10.35 10.6 ZEA JUS;10.35 10.6 JUS ZEA`,
  fire:{LOR:[5.95,7],ART:[9.1,9.4],TIM:[10.7,11]},blast:{LOR:7.02,ART:9.42},sinking:{SER:[2.68,3.4]},
  fights:[[1.9,6,745,440,['The van between two fires','Die Spitze zwischen zwei Feuern'],'GOL ZEA AUD THE VAN GUE CNQ SPT'],[2.95,6.9,892,488,['Middle of the line','Mitte der Linie'],'MIN ORI DFE LEA AQU PSV FRA'],
    [3.7,7,1000,552,['Around L’Orient','Um die L’Orient'],'BLP SWI ALE LOR'],[3.8,8.4,1078,612,['Majestic against the rear','Die Majestic gegen die Nachhut'],'MAJ TON HEU MER'],[9,9.9,1040,680,['Firing at dawn','Gefecht im Morgengrauen'],'ALE GOL THE TON HEU MER ART']],
  sea:{
    printed:5,keep:[[0,0,488,877],[488,92,140,466],[488,558,198,319],[884,62,232,156],[628,285,512,32],[684,745,112,132],[846,784,218,93]],
    metres:4.75,wind:337,swell:350,anchored:true,lanterns:true,ensigns:['oldWhite','french'],jack:'oldJack',nations:[0,1],flags:{VAN:'blue'},flight:[9.9,10.9],
    // The moon rose at about a quarter to ten.
    moon:[[6,4,88],[7,5,93],[8,27,110],[9,58,183]],
    sky:[[0,60,254,.12,.5,.2],[1,17,281,.12,.5,.25],[2,4,288,.14,.45,.3],[3,.5,290,.14,.45,.35],[4,-6,294,.15,.4,.35],[5,-16,304,.15,.4,.35],[8,-30,358,.15,.35,.3],[9,-13,59,.15,.35,.35],[9.5,3,71,.15,.35,.35],[10,72,150,.12,.4,.25],[11,60,250,.12,.45,.2]],
    shoals:[[[400,62],[470,62],[492,55],[510,75],[500,130],[470,200],[455,250],[400,300],[345,345],[325,425],[270,445],[245,455],[225,490],[230,560],[190,585],[130,580],[115,545],[125,510],[170,480],[190,440],[210,410],[250,380],[262,325],[290,322],[320,310],[330,270],[355,245],[350,215],[370,165],[395,130],[395,80]],
      [[0,667],[40,655],[70,620],[130,580],[160,590],[140,620],[75,665],[90,700],[130,715],[142,730],[120,760],[60,830],[0,870]],
      [[425,557],[435,535],[475,525],[482,505],[515,495],[545,505],[580,535],[608,557]],[[685,750],[700,775],[760,815],[785,845],[788,877],[685,877]],[[850,872],[880,825],[925,787],[980,790],[1010,830],[1055,860],[1060,877],[850,877]]],
    land:[{at:[[250,436],[246,425],[262,402],[280,378],[287,364],[298,362],[304,372],[296,392],[283,405],[275,420],[262,434]],high:3.4,top:[.42,.36,.23]},{at:[[283,415],[290,395],[310,372],[325,352],[337,350],[337,362],[322,395],[318,420],[305,431],[290,425]],high:4.6,top:[.42,.36,.23]},
      {at:[[0,712],[40,712],[52,728],[45,745],[8,790],[0,790]],high:5,top:[.42,.36,.23]},{at:[[6,728],[34,717],[46,728],[36,748],[12,762]],low:4,high:17,slope:1.5,top:[.4,.35,.25],side:[.5,.43,.3]}],
    shots:[[0,[950,560],2500,215,12],[1,'ZEA',420,70,8],[2,'GOL',300,60,9],[3,'SPT',300,300,11],[4,'BLP',300,215,9],[5,'LEA',300,215,10],[6,'LOR',330,235,8],[7,'LOR',760,240,9],[8,'TON',320,20,9],[9,'ALE',420,150,9],[10,'ZEA',330,70,7],[11,'TON',230,300,7]],
    views:[[['Whole battle','Ganze Schlacht'],[920,540],2900,200,28],['VAN'],['GOL'],['BLP'],['LEA'],['LOR'],['TON'],['GUE']]
  },
  totals:[[['British','Briten'],['14 ships of the line of 50 to 74 guns and a brig','14 Schiffe mit 50 bis 74 Geschützen und eine Brigg'],['218 killed and 677 wounded, no ship lost','218 Tote und 677 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['13 ships of the line and 4 frigates','13 Linienschiffe und 4 Fregatten'],['11 ships of the line and 2 frigates lost. Killed, wounded and drowned: estimates from 2,000 to 5,000','11 Linienschiffe und 2 Fregatten verloren. Tote, Verwundete und Ertrunkene: Schätzungen von 2.000 bis 5.000']]],
  notes:[
    ['The scale follows the length of the French line, about 2,850 yards. The plan of 1852 sets the British ships apart from their opponents so that all can be read; the moving ships lie closer, as the accounts say.','Der Maßstab folgt der Länge der französischen Linie, etwa 2.600 Meter. Der Plan von 1852 rückt die britischen Schiffe von ihren Gegnern ab, damit alle lesbar sind; die beweglichen Schiffe liegen näher, wie die Berichte es sagen.'],
    ['Times follow Clowes; logs differ by up to an hour. The courses into the bay, the places of the ships that drifted, ran aground or escaped on 2 August, and the hour at which many masts fell are reconstructed.','Die Zeiten folgen Clowes; die Logbücher weichen bis zu einer Stunde ab. Die Kurse in die Bucht, die Orte der abgetriebenen, gestrandeten und entkommenen Schiffe am 2. August und die Stunde, in der viele Masten fielen, sind rekonstruiert.'],
    ['No reliable French losses per ship are known. The British figures follow Clowes.','Verlässliche französische Verluste je Schiff sind nicht bekannt. Die britischen Zahlen folgen Clowes.'],
    ['The sun and the moon stand where they stood that night. The moon rose only at about a quarter to ten; the darkness before is shown lighter than it was. Ships are typical of their rate, and most colours of their sides are assumed.','Sonne und Mond stehen wie in jener Nacht. Der Mond ging erst gegen Viertel vor zehn auf; die Dunkelheit davor ist heller dargestellt, als sie war. Die Schiffe sind typisch für ihre Größe, die Farben der meisten Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft']]
})
