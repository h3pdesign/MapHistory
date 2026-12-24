import {seaBattle} from './build.js'
import ground from './lyngor-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
DIC|0|64|HMS Dictator|Capt Stewart|64|5|24||||yellow2|afloat
0 90 740 70; .5 200 700 57; .8 262 630 48; 1.1 332 580 49; 1.5 420 492 52; 2 540 418 57; 2.4 640 350 63; 2.7 720 326 90; 2.86 756 350 160; 3 772 394 160; 3.1 776 402 160; 6.3 776 402 160; 6.45 766 384 340; 6.6 758 348 345; 6.8 784 296 40; 7.05 836 246 65; 7.4 910 236 82; 7.88 1010 222 80; 8 1010 222 80
CAL|0|brig|HMS Calypso|Commander Weir|18|3|1||||black|afloat
0 130 732 60; .5 226 676 52; .8 286 612 45; 1.1 356 548 53; 1.5 458 484 56; 2 580 398 55; 2.3 652 350 59; 2.5 676 340 60; 2.9 690 330 90; 3.15 736 326 100; 3.3 756 356 160; 3.4 758 372 165; 6.1 758 372 165; 6.25 757 344 350; 6.45 784 298 50; 6.7 834 244 58; 7 890 232 77; 7.88 1060 190 65; 8 1060 190 65
POD|0|brig|HMS Podargus|Commander Robilliard|14|0|9||||black|afloat
0 170 718 48; .5 262 636 50; .8 318 594 51; 1 346 568 40; 6 346 568 40; 6.4 300 604 230; 6.8 226 676 234; 7.4 120 736 250; 7.88 40 744 260; 8 40 744 260
FLA|0|brig|HMS Flamer|Lieut England|12|1|1||||black|afloat
0 60 744 82; .5 160 730 61; .9 262 634 49; 1.2 312 596 40; 6 312 596 40; 6.4 262 634 230; 6.8 190 704 238; 7.4 90 740 255; 7.88 14 752 260; 8 14 752 260
NAJ|1|frigate|Najaden|Capt Holm|42|127|88||m3.08 z3.3 f3.5||yellow1|sunk
0 420 492 59; .6 560 408 57; 1.1 680 326 67; 1.4 746 330 120; 1.55 760 366 160; 1.75 777 402 120; 1.95 800 394 100; 2 803 393 250; 8 803 393 250
KIE|1|brig|Kiel|Lieut Rasch|18|3|7|||3.96|black|left
0 452 474 59; .5 578 398 58; .95 692 326 70; 1.2 750 334 130; 1.4 760 366 160; 1.55 779 403 110; 1.75 812 391 70; 1.95 826 387 60; 8 826 387 60
LOL|1|brig|Lolland|Lieut Krieger|18|1|2|||4.05|black|left
0 484 460 58; .4 590 394 58; .8 696 326 72; 1.05 754 340 140; 1.25 760 366 160; 1.4 779 403 110; 1.65 822 388 60; 1.9 846 372 45; 8 846 372 45
SAM|1|brig|Samsø|Lieut Grodtschilling|18|2|5||||black|east
0 516 442 59; .3 604 390 58; .65 700 326 73; .9 756 344 150; 1.08 760 366 155; 1.2 779 403 110; 1.5 836 380 50; 1.8 868 356 40; 3.2 868 356 40; 3.6 896 332 51; 4 922 312 56; 5 1000 262 62; 5.88 1090 222 66; 8 1092 221 66
GUA|1|schooner|Gunboat 1~Kanonenboot 1||2||||||black|gun
0 560 470 32; 1 640 344 39; 2 700 300 59; 2.9 720 296 180; 3.6 712 304 160; 5 700 300 150; 5.88 716 312 140; 6.3 712 306 140; 6.7 780 294 64; 7.1 836 246 72; 7.88 930 244 89; 8 930 244 89
GUB|1|schooner|Gunboat 2~Kanonenboot 2||2||||||black|gun
0 1140 182 0; 4 1140 182 226; 5 1080 240 239; 5.88 890 334 230; 6.4 886 338 230; 7 896 330 60; 7.88 960 288 57; 8 960 288 57
GUC|1|schooner|Gunboat 3~Kanonenboot 3||2||||||black|gun
0 1140 156 0; 4 1140 156 230; 4.6 1080 206 251; 5.4 900 238 257; 5.88 806 270 230; 6.3 800 276 230; 6.8 830 246 60; 7.88 960 230 83; 8 960 230 83`

const fates={
  afloat:['Gets out to sea','Kommt aufs offene Meer'],
  sunk:['Burns, blows up and sinks. The wreck still lies in the harbour','Brennt, explodiert und sinkt. Das Wrack liegt noch im Hafen'],
  left:['Surrenders, runs aground when she is towed off and is left behind','Ergibt sich, läuft beim Abschleppen auf Grund und bleibt zurück'],
  east:['Slips out by the eastern entrance','Entkommt durch die östliche Einfahrt'],
  gun:['Rowed gunboat with one heavy gun at each end','Gerudertes Kanonenboot mit einem schweren Geschütz an jedem Ende']
}

export default seaBattle({
  id:'lyngor',title:['Battle of Lyngør','Seeschlacht von Lyngør'],colours:['#a81f2d','#2459a8'],
  commands:['Stewart','Holm'],
  plan:{height:780,drawn:true,coast:true},
  armies:[['British','Briten'],['Danes and Norwegians','Dänen und Norweger']],
  phases:[
    ['19:30',['Into the skerries','In die Schären'],['Norway is starving, because the British stop the grain ships from Denmark. The new frigate Najaden protects them. Captain Holm feels safe among the rocks of the Norwegian coast. After dinner he climbs a hill and sees four British ships sailing in. He cuts his cables.','Norwegen hungert, weil die Briten die Getreideschiffe aus Dänemark abfangen. Die neue Fregatte Najaden schützt sie. Kapitän Holm fühlt sich zwischen den Felsen der norwegischen Küste sicher. Nach dem Essen steigt er auf einen Hügel und sieht vier britische Schiffe einlaufen. Er kappt die Ankertaue.']],
    ['20:00',['Podargus on the rocks','Die Podargus auf den Felsen'],['A man in Podargus knows these waters and leads the way, and she of all ships runs aground. Stewart leaves Flamer to help her and goes on with Dictator, a ship of the line, through channels hardly wider than she is long.','Ein Mann auf der Podargus kennt die Gewässer und führt, und ausgerechnet sie läuft auf Grund. Stewart lässt die Flamer zur Hilfe zurück und fährt mit der Dictator, einem Linienschiff, weiter durch Rinnen, die kaum breiter sind als ihre Länge.']],
    ['20:30',['The harbour of Lyngør','Der Hafen von Lyngør'],['Holm anchors in the narrow sound between the islands. No big ship can follow him here, he believes, so he turns his guns to the north, where he expects the small ones. The three brigs lie behind him.','Holm ankert im engen Sund zwischen den Inseln. Hierher kann ihm kein großes Schiff folgen, glaubt er, und richtet seine Geschütze nach Norden, wo er die kleinen erwartet. Die drei Briggs liegen hinter ihm.']],
    ['21:30',['Dictator is there','Die Dictator ist da'],['Stewart lets his bow run gently onto the rock, a line ashore holds the ship across the sound, and more than twenty heavy guns point at Najaden about a hundred metres away. She can answer only with the guns in her bow. The mainmast falls at once.','Stewart lässt den Bug sacht auf den Fels laufen, eine Leine an Land hält das Schiff quer im Sund, und über zwanzig schwere Geschütze zeigen aus etwa hundert Metern auf die Najaden. Sie kann nur mit den Kanonen im Bug antworten. Der Großmast fällt sofort.']],
    ['21:47',['The brigs give up','Die Briggs geben auf'],['Najaden burns, and her upper deck has fallen onto the guns below. Calypso has come up too. Kiel strikes, Krieger leaves Lolland with his crew, and Samsø slips out to the east.','Die Najaden brennt, ihr Oberdeck ist auf die Geschütze darunter gestürzt. Auch die Calypso ist heran. Die Kiel ergibt sich, Krieger verlässt mit seinen Leuten die Lolland, und die Samsø entkommt nach Osten.']],
    ['22:10',['Najaden is gone','Die Najaden ist nicht mehr'],['The fire reaches the powder. Of about 315 men 127 are dead. Holm is thrown into the water and survives, but drowns a few months later.','Das Feuer erreicht das Pulver. Von etwa 315 Männern sind 127 tot. Holm wird ins Wasser geschleudert und überlebt, ertrinkt aber wenige Monate später.']],
    [['7 July 01:00','7. Juli 01:00'],['Gunboats in the bright night','Kanonenboote in der hellen Nacht'],['Norwegian gunboats row in from both sides and fire from behind the rocks, where no British gun can reach them. Far to the south-west Podargus comes off at last.','Norwegische Kanonenboote rudern von beiden Seiten heran und feuern hinter den Felsen hervor, wo kein britisches Geschütz sie erreicht. Weit im Südwesten kommt die Podargus endlich frei.']],
    ['03:30',['The prizes are left','Die Beute bleibt zurück'],['Stewart tries to tow Kiel and Lolland out. Both run aground, and because wounded men lie in them he does not burn them.','Stewart will Kiel und Lolland hinausschleppen. Beide laufen auf Grund, und weil Verwundete an Bord liegen, verbrennt er sie nicht.']],
    ['05:00',['The end of a navy','Das Ende einer Flotte'],['The British reach the open sea. Denmark has lost her last large warship, and two years later she loses Norway. The wreck of Najaden still lies on the bottom of the harbour.','Die Briten erreichen das offene Meer. Dänemark hat sein letztes großes Kriegsschiff verloren und zwei Jahre später auch Norwegen. Das Wrack der Najaden liegt noch auf dem Grund des Hafens.']]
  ],
  ships,fates,grapples:[],fire:{NAJ:[3.4,4.9]},blast:{NAJ:4.97},
  guns:`.4 1 KIE DIC;3.03 4.4 DIC NAJ;3.05 3.7 NAJ DIC;3.4 4 DIC KIE;3.4 3.95 KIE DIC;3.5 4.05 DIC LOL;3.5 4.05 LOL CAL;3.5 4.1 CAL KIE;2.9 4.5 GUA CAL;5.8 6.3 GUB DIC;5.7 6.2 GUC CAL;5.7 6.3 GUA DIC;5.8 6.2 CAL GUA;6.6 7.4 GUB DIC;6.6 7.5 GUC DIC;6.6 7.3 DIC GUC`,
  fights:[[2.95,4.97,792,394,['Dictator against Najaden','Dictator gegen Najaden'],'DIC NAJ KIE LOL'],[5.7,6.4,764,360,['The gunboats attack','Die Kanonenboote greifen an'],'DIC CAL GUA GUB GUC']],
  sea:{
    printed:0,keep:[[0,0,1200,780]],
    metres:6,wind:337,swell:150,anchored:true,moon:false,ensigns:['white','danish'],nations:[0,3],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,9,300,.35,.25,.35],[1,6,306,.35,.2,.35],[2,3,313,.35,.15,.4],[3,-1,323,.35,.15,.4],[4,-4,328,.35,.15,.4],[5,-5,334,.35,.15,.4],[6,-8,13,.4,.15,.4],[7,1,45,.4,.2,.4],[8,11,65,.35,.25,.35]],
    shots:[[0,'NAJ',420,230,12],[1,'POD',360,200,12],[2,'NAJ',260,290,14],[3,'DIC',300,20,16],[4,'NAJ',320,250,14],[5,'NAJ',420,300,16],[6,'DIC',420,340,16],[7,'DIC',420,140,14],[8,'DIC',480,240,12]],
    views:[[['Whole battle','Ganze Schlacht'],[600,420],3600,170,34],['DIC'],['CAL'],['NAJ'],['POD'],[['Harbour of Lyngør','Hafen von Lyngør'],[805,392],500,200,30]]
  },
  totals:[[['British','Briten'],['1 ship of the line and 3 brigs','1 Linienschiff und 3 Briggs'],['9 killed, 35 wounded and 2 missing, no ship lost','9 Tote, 35 Verwundete und 2 Vermisste, kein Schiff verloren']],
    [['Danes and Norwegians','Dänen und Norweger'],['1 frigate, 3 brigs and gunboats','1 Fregatte, 3 Briggs und Kanonenboote'],['133 killed and 102 wounded, Najaden blown up','133 Tote und 102 Verwundete, Najaden explodiert']]],
  notes:[
    ['The course of the battle follows Clowes, Anderson and the Norwegian encyclopedia SNL. The place of the wreck of Najaden is known, the anchorages of the others follow from the accounts. Coast and islands are those of today; they are measured every thirty metres, so the narrowest channels are only roughly right.','Der Ablauf folgt Clowes, Anderson und dem norwegischen Lexikon SNL. Der Ort des Wracks der Najaden ist bekannt, die Ankerplätze der anderen ergeben sich aus den Berichten. Küste und Inseln sind die von heute; sie sind im Abstand von dreißig Metern vermessen, die engsten Rinnen stimmen darum nur ungefähr.'],
    ['Three gunboats stand for five that fought here, others attacked Podargus and Flamer and are left out, as are the batteries on Borøya. Where Podargus ran aground is estimated. The distance between Dictator and Najaden is given as 35 to 100 metres.','Drei Kanonenboote stehen für fünf, die hier kämpften; andere griffen Podargus und Flamer an und fehlen, ebenso die Batterien auf Borøya. Wo die Podargus auflief, ist geschätzt. Der Abstand zwischen Dictator und Najaden wird mit 35 bis 100 Metern angegeben.'],
    ['The gunboats are drawn as small sailing ships. The colours of the ships’ sides are assumed, houses are left out.','Die Kanonenboote sind als kleine Segler gezeichnet. Die Farben der Bordwände sind angenommen, Häuser fehlen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],['Store norske leksikon','https://snl.no/slaget_ved_Lyng%C3%B8r']]
})
