import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. Before the first phase given here the British sail in line along `track`.
const ships=`
CUL|0|74|HMS Culloden|Capt Troubridge|74|10|47||||yellow2|afloat
5.15 760 436 105; 5.4 806 452 105; 5.8 850 470 110; 6.4 878 508 110; 7 890 548 120; 8 905 590 120; 10 900 640 270
BLE|0|98|HMS Blenheim|Capt Frederick|98|12|49||||yellow2|afloat
5 672 404 105; 5.5 782 462 110; 6 868 522 110; 7 975 577 110; 8 1050 604 110; 9 1062 622 160; 10 1000 660 270
PRG|0|98|HMS Prince George|Capt Irwin · Rear-Admiral Parker|98|8|7||||yellow2|afloat
5 606 372 105; 5.6 720 452 110; 6.1 816 512 110; 6.9 896 560 110; 8 916 566 115; 9 930 640 180; 10 940 680 270
ORI|0|74|HMS Orion|Capt Saumarez|74|0|9||||yellow2|afloat
5.1 552 348 105; 6 736 462 110; 7 850 546 110; 8 1030 610 105; 9 1040 640 160; 10 960 650 270
COL|0|74|HMS Colossus|Capt Murray|74|0|5||ft3.5||yellow2|afloat
5.1 490 322 105; 6 640 418 115; 7 780 524 120; 8.5 860 610 130; 10 860 660 270
IRR|0|74|HMS Irresistible|Capt Martin|74|5|14||||yellow2|afloat
5.1 430 304 100; 5.9 700 422 110; 6.3 812 438 115; 6.65 822 442 115; 7.4 960 500 105; 8 1030 536 105; 9 1050 570 180; 10 920 690 270
VIC|0|100|HMS Victory|Capt Calder · Admiral Jervis|100|1|5||||yellow2|afloat
6 626 398 115; 6.55 758 452 130; 6.8 774 500 150; 7.6 830 570 130; 9 876 626 200; 10 840 640 270
EGM|0|74|HMS Egmont|Capt Sutton|74|0|0||||yellow2|afloat
6 560 372 115; 7 740 520 125; 8.5 800 610 130; 10 800 630 270
GOL|0|74|HMS Goliath|Capt Knowles|74|0|8||||yellow2|afloat
6 500 345 110; 7 690 490 125; 8.5 760 590 130; 10 760 620 270
BAR|0|98|HMS Barfleur|Capt Dacres · Vice-Admiral Waldegrave|98|0|7||||yellow2|afloat
6 440 322 105; 6.9 700 440 120; 7.4 790 530 135; 9 836 610 180; 10 820 680 270
BRI|0|100|HMS Britannia|Capt Foley · Vice-Admiral Thompson|100|0|1||||yellow2|afloat
6 380 306 95; 7 580 420 120; 8.5 720 560 130; 10 720 600 270
NAM|0|90|HMS Namur|Capt Whitshed|90|2|5||||yellow2|afloat
6 320 304 95; 7 650 462 120; 8.5 700 606 130; 10 690 650 270
CAP|0|74|HMS Captain|Capt Miller · Commodore Nelson|74|24|56||ft7.1||yellow2|afloat
4.18 612 526 220; 4.34 628 552 120; 4.7 756 528 65; 5 848 474 60; 5.4 872 480 100; 6 908 540 110; 6.7 926 556 110; 7.15 944 560 60; 7.3 940 555 60; 8.8 950 560 100; 10 1000 610 120
DIA|0|64|HMS Diadem|Capt Towry|64|0|2||||yellow2|afloat
4.75 420 470 230; 4.95 432 500 120; 5.6 620 530 80; 6.1 748 516 60; 6.35 782 498 100; 6.7 786 500 105; 8 850 600 130; 10 880 700 270
EXC|0|74|HMS Excellent|Capt Collingwood|74|11|12||||yellow2|afloat
4.4 654 540 330; 4.6 664 520 50; 5.3 756 504 70; 5.8 798 484 60; 6 802 478 105; 6.12 812 484 110; 6.25 846 507 112; 6.42 854 511 112; 6.9 920 544 112; 7.05 950 546 110; 7.35 1000 562 110; 8 1062 582 110; 9 1080 610 180; 10 1030 640 270
LIV|0|frigate|HMS Lively|Capt Garlies|32||||||yellow1|afloat
0 1000 690 286; 1 900 620 286; 3 720 610 286; 4.6 640 610 200; 6 740 600 110; 8 800 560 110; 8.8 812 508 110; 10 800 510 290
NIG|0|frigate|HMS Niger|Capt Foote|32||||||yellow1|afloat
0 940 700 286; 1 820 610 286; 3 660 600 286; 4.6 600 620 200; 6 700 610 110; 8 780 590 110; 9 850 520 110; 10 840 524 290
MIN|0|frigate|HMS Minerve|Capt Cockburn|38||||||yellow1|afloat
0 1060 700 286; 1 960 640 286; 3 780 620 286; 4.6 700 610 200; 6 800 610 110; 8 900 620 60; 9 958 590 60; 10 960 588 290
SOU|0|frigate|HMS Southampton|Capt Macnamara|32||||||yellow1|afloat
0 1110 706 286; 1 1010 660 286; 3 840 640 286; 4.6 760 630 200; 6 850 640 110; 8 960 650 60; 9 900 560 300; 10 902 558 290
BON|0|brig|HMS Bonne Citoyenne|Commander Lindsay|20||||||black|afloat
0 720 600 286; 1 690 610 200; 3 700 650 286; 6 760 660 110; 10 780 700 270
SMA|1|136|Santísima Trinidad|Commodore Orozco · Admiral Córdoba|130|69|141||z7.6 f7.9||trinidad|away
4 870 362 112; 5 898 425 125; 6 988 516 115; 7 1015 534 108; 8 1072 558 100; 9 1120 548 70; 10 1180 520 60
SJO|1|112|San José|Capt Pineda · Rear-Admiral Winthuysen|112|46|96||z6.7 mt7.5|7.8|spanish3|prize
4 745 310 112; 5 800 392 130; 6 905 498 125; 7 928 514 115; 10 925 520 115
SAL|1|112|Salvador del Mundo|Commodore Yepes|112|42|124||ft6.2 mt6.3 zt6.55|6.62|spanish3|prize
4 600 268 112; 5 702 348 130; 6 792 456 125; 10 802 480 125
SNI|1|80|San Nicolás|Commodore Geraldino|80|144|59||ft6.9|7.6|yellow2|prize
4 808 332 112; 5 848 404 130; 6 938 520 115; 7 944 530 112; 10 944 536 112
SIS|1|74|San Isidro|Capt Argumosa|74|29|63||ft5.9 mt6 zt6.1|6.38|red1|prize
4 672 290 112; 5 750 372 130; 6 838 482 118; 10 850 500 118
MEX|1|112|Mexicano|Commodore Herrera · Rear-Admiral Cárdenas|112||||||spanish3|away
4 930 388 112; 5 952 440 125; 6 1036 498 105; 7 1090 500 95; 8 1130 480 60; 10 1186 440 60
SOB|1|74|Soberano|Capt Yáñez|74||||||yellow1|away
4 985 400 107; 5 1010 440 120; 6 1080 470 90; 7 1130 450 60; 10 1188 400 60
CON|1|112|Concepción|Commodore Morales|112||||||spanish3|away
4 1030 400 107; 5 1060 440 110; 6 1120 440 80; 10 1184 360 60
SAA|1|74|San Antonio|Capt Medina|74||||||yellow1|away
4 420 210 107; 5 640 276 107; 6 850 346 107; 7 1000 390 107; 10 1150 400 80
SJN|1|74|San Juan Nepomuceno|Capt Boneo|74||||||red1|away
4 480 228 107; 5 690 290 107; 6 900 360 107; 7 1040 400 107; 10 1160 440 80
GEN|1|74|San Genaro|Capt Villavicencio|74||||||yellow1|away
4 1055 350 107; 5 1090 380 107; 6 1130 390 90; 10 1186 320 60
NEP|1|80|Neptuno|Capt Goicoechea|80||||||yellow2|away
4 1115 405 107; 5 1140 440 115; 6.6 1160 450 200; 7.6 1090 500 250; 8.2 1104 532 80; 10 1186 480 60
CNQ|1|74|Conquistador|Capt Butler|74||||||yellow1|away
4 1090 340 107; 5 1125 350 107; 6.6 1180 420 200; 7.8 1130 512 230; 8.4 1140 526 80; 10 1190 550 60
ILD|1|74|San Ildefonso|Capt Maestre|74||||||yellow1|away
4 1140 350 107; 5 1160 360 107; 10 1188 280 60
GLO|1|74|Glorioso|Capt Aguirre|74||||||red1|away
4 1070 300 107; 5 1100 310 107; 10 1160 280 60
ATL|1|74|Atlante|Capt Vallejo|74||||||yellow1|away
4 1150 400 107; 5 1175 420 107; 10 1190 240 60
SDO|1|74|Santo Domingo||74||||||yellow1|away
4 1120 305 107; 5 1140 310 107; 10 1186 200 60
BAH|1|74|Bahama||74||||||yellow1|away
4 1000 310 107; 5 1050 330 107; 10 1130 240 60
TER|1|74|Terrible||74||||||red1|away
4 940 300 107; 5 1010 320 107; 10 1120 330 60
PRI|1|112|Príncipe de Asturias|Commodore Escaño · Rear-Admiral Moreno|112||||||spanish3|away
0 190 70 150; 1 240 240 165; 1.6 262 430 165; 2.4 250 545 150; 3.2 196 545 330; 4 196 456 40; 4.35 214 424 60; 4.6 262 440 130; 5.5 380 590 110; 7 720 716 100; 8.3 1000 690 70; 9 1090 650 50; 10 1180 590 50
REG|1|112|Conde de Regla|Commodore Bravo · Rear-Admiral Amblimont|112||||||spanish3|away
0 150 40 150; 1 200 210 165; 1.6 225 420 165; 2.4 205 560 150; 3.2 150 560 330; 4 160 500 40; 4.4 200 470 70; 5.5 340 620 110; 7 670 750 100; 8.3 950 730 70; 9 1050 690 50; 10 1160 640 50
ORT|1|74|Oriente|Capt Suárez|74||||||yellow1|away
0 120 80 150; 1 165 245 165; 1.6 190 440 165; 2.4 230 600 150; 3.2 260 600 60; 4 300 520 60; 4.6 410 540 100; 5 540 580 95; 6 900 660 90; 7 1100 600 50; 8 1160 480 40; 10 1190 160 30
FER|1|74|San Fermín|Capt Torres|74||||||yellow1|away
0 60 640 60; 1 90 620 60; 2 110 590 60; 3.4 130 545 50; 4.4 170 510 60; 5.5 300 640 110; 7 620 770 100; 8.3 900 770 70; 10 1130 690 50
FIR|1|74|Firme|Capt Ayala|74||||||red1|away
0 100 720 60; 1 120 690 60; 2 135 660 60; 3.4 145 628 50; 5.5 180 640 60; 7 300 680 80; 10 700 780 80
PAU|1|74|San Francisco de Paula||74||||||yellow1|away
0 150 740 60; 1 170 720 60; 2 190 690 60; 3.4 233 645 50; 4.4 250 560 60; 5.5 260 660 110; 7 560 790 100; 8.3 850 800 70; 10 1100 740 50
PEL|1|74|Pelayo|Capt Valdés|74||||||yellow1|away
0 470 14 140; 3 560 30 120; 5 740 90 125; 6.5 920 240 130; 7.5 1010 420 140; 8 1050 526 110; 8.6 1092 520 90; 10 1168 480 60
PAB|1|74|San Pablo|Capt Cisneros|74||||||red1|away
0 430 14 140; 3 510 28 120; 5 690 70 125; 6.5 880 210 130; 7.5 980 380 140; 8.2 1060 500 110; 8.8 1110 496 90; 10 1160 440 60
MER|1|frigate|Mercedes||34||||||black|away
0 60 100 150; 2 200 60 110; 4 640 200 107; 6 980 400 107; 8 1100 440 120; 9 1150 510 60; 10 1186 500 60`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  prize:['Taken and brought into Lagos','Erobert und nach Lagos gebracht'],
  away:['Escapes to Cádiz with the fleet','Entkommt mit der Flotte nach Cádiz']
}

// The British column steers south-south-west through the gap in the Spanish fleet, then tacks after the larger part.
const track=[[1190,671],[175,380],[165,352],[200,320],[290,301],[377,302],[520,334],[660,394],[780,468],[877,535],[930,590]]
const column=['CUL','BLE','PRG','ORI','COL','IRR','VIC','EGM','GOL','BAR','BRI','NAM','CAP','DIA','EXC']
// Distance that the leader has sailed along the track, and room from ship to ship, by phase.
const lead=[[0,540],[1,650],[2,860],[3,1056],[4,1330],[5,1650],[6,1960]],room=[[0,44],[1,43],[2,48],[3,56],[4,62],[6,62]]
// The larger Spanish group from its last ship to its first, with the places that the plan gives.
const group={SAA:[293,195],SJN:[362,205],SAL:[507,240],SIS:[580,260],SJO:[650,280],SNI:[716,300],SMA:[780,328],MEX:[840,355],SOB:[902,380],CON:[960,385],GEN:[987,343],NEP:[1022,385],CNQ:[1050,330],ILD:[1082,373],GLO:[1010,290],ATL:[1122,342],SDO:[1080,285],BAH:[930,300],TER:[870,285]}
const codes=ships.trim().split(/\n(?=[A-Z]{3}\|)/).map(s=>s.slice(0,3))
const value=(rows,t)=>{const i=Math.min(rows.length-1,Math.max(1,rows.findIndex(r=>r[0]>t))),[a,p]=rows[i-1],[b,q]=rows[i];return p+(q-p)*(t-a)/(b-a)}
function onTrack(far){
  let i=1
  for(;;i++){
    const [a,b]=track[i-1],[c,d]=track[i],l=Math.hypot(c-a,d-b)
    if(far<=l||i===track.length-1)return [a+(c-a)*far/l,b+(d-b)*far/l,(Math.atan2(c-a,b-d)*180/Math.PI+360)%360]
    far-=l
  }
}
function course(path,{i}){
  const n=column.indexOf(codes[i]),slot=group[codes[i]]
  if(n>=0){
    const way=[],second=n>7
    for(let t=0;t<path[0][0]-.12;t+=.25){
      // At daybreak the fleet sails in two columns.
      const far=value(lead,t)-n*value(room,t),apart=second?Math.max(0,1-t):0,[x,y,h]=onTrack(Math.max(0,far+apart*8*44))
      way.push([t,x-apart*14,y+apart*50,h])
    }
    path.unshift(...way)
  }
  if(slot){
    const k=Object.keys(group).indexOf(codes[i]),[x,y]=slot
    path.unshift([0,26+k*21,24+k*53%170,185],[1,60+k*34+k*29%23,40+k*47%130,170],[2,(60+k*34)*.35+x*.6,60+k*31%70+y*.35,120],[3.4,x,y,107])
  }
}

export default seaBattle({
  course,up:276,
  id:'stvincent',title:['Battle of Cape St Vincent','Seeschlacht bei Kap St. Vincent'],colours:['#a81f2d','#1f7a4d'],
  commands:['Jervis','Córdoba'],
  plan:{height:882,sheet:'RUMSEY~8~1~317637~90086487'},
  armies:[['British','Briten'],['Spanish','Spanier']],
  phases:[
    ['06:30',['Sails in the mist','Segel im Dunst'],['Jervis waits off Cape St Vincent with 15 ships of the line in two columns. All night he has heard the signal guns of a Spanish fleet that an easterly gale has driven past Cádiz. Culloden reports the first sails. On this plan the west is at the top.','Jervis wartet vor Kap St. Vincent mit 15 Linienschiffen in zwei Kolonnen. Die ganze Nacht hat er die Signalschüsse einer spanischen Flotte gehört, die ein Oststurm an Cádiz vorbeigetrieben hat. Die Culloden meldet die ersten Segel. Auf diesem Plan ist Westen oben.']],
    ['11:00',['One line against two groups','Eine Linie gegen zwei Gruppen'],['The mist lifts and shows 27 Spanish ships of the line, but in two groups with a wide gap. Jervis forms a single line as his ships happen to lie and steers for the gap. “A victory to England is very essential at this moment”, he is reported to have said.','Der Dunst hebt sich und zeigt 27 spanische Linienschiffe, aber in zwei Gruppen mit einer breiten Lücke. Jervis bildet eine einzige Linie, wie die Schiffe gerade stehen, und hält auf die Lücke zu. „Ein Sieg ist für England in diesem Augenblick sehr nötig“, soll er gesagt haben.']],
    ['11:30',['Through the gap','Durch die Lücke'],['Troubridge in Culloden opens fire. Príncipe de Asturias, Conde de Regla and Oriente have slipped across to the smaller group. The larger one turns north and passes the British line on the opposite course.','Troubridge eröffnet mit der Culloden das Feuer. Príncipe de Asturias, Conde de Regla und Oriente sind noch zur kleineren Gruppe hinübergeschlüpft. Die größere dreht nach Norden und läuft auf Gegenkurs an der britischen Linie vorbei.']],
    ['12:08',['Tack in succession','Nacheinander wenden'],['Culloden has passed the last Spanish ship and turns at once to follow, the others behind her at the same spot. That takes time. Colossus loses yards and a topmast there, and Orion waits beside her as cover.','Die Culloden hat das letzte spanische Schiff passiert und wendet sofort, um zu folgen, die anderen hinter ihr an derselben Stelle. Das kostet Zeit. Die Colossus verliert dort Rahen und eine Stenge, und die Orion bleibt zur Deckung bei ihr.']],
    ['13:00',['Nelson leaves the line','Nelson verlässt die Linie'],['The leading Spaniards bear up to pass behind the British rear and join their other group. Nelson, third from the end, sees it. Without waiting for an order he wears Captain out of the line and steers across their bows. Príncipe de Asturias has meanwhile tried to break through ahead of Victory and is beaten off.','Die vordersten Spanier fallen ab, um hinter der britischen Nachhut vorbei zu ihrer anderen Gruppe zu gelangen. Nelson, Dritter von hinten, sieht es. Ohne auf einen Befehl zu warten, halst er mit der Captain aus der Linie und steuert ihnen vor den Bug. Die Príncipe de Asturias versucht unterdessen, vor der Victory durchzubrechen, und wird abgewiesen.']],
    ['13:30',['One against the giants','Einer gegen die Riesen'],['Captain, the smallest 74 of the fleet, opens fire on Santísima Trinidad and the ships around her. Culloden comes up beside her. Together they stop the Spanish movement.','Die Captain, das kleinste Schiff mit 74 Geschützen in der Flotte, eröffnet das Feuer auf die Santísima Trinidad und die Schiffe um sie herum. Die Culloden kommt ihr zu Hilfe. Zusammen halten sie die spanische Bewegung auf.']],
    ['14:35',['Collingwood closes in','Collingwood geht heran'],['Excellent fights Salvador del Mundo and then San Isidro at the closest range. San Isidro strikes at 14:53, Salvador del Mundo as Victory is about to pass under her stern.','Die Excellent kämpft aus nächster Nähe gegen die Salvador del Mundo und dann gegen die San Isidro. Die San Isidro streicht um 14:53 Uhr die Flagge, die Salvador del Mundo, als die Victory hinter ihrem Heck durchlaufen will.']],
    ['15:15',['Two ships entangled','Zwei Schiffe verhaken sich'],['Excellent passes San Nicolás within ten feet and fires. Turning away, the Spaniard runs into San José. Captain has lost her fore topmast and her wheel, so Nelson lays her against San Nicolás.','Die Excellent läuft auf drei Meter an der San Nicolás vorbei und feuert. Beim Ausweichen treibt das spanische Schiff in die San José. Die Captain hat ihre Vormarsstenge und das Steuerrad verloren, und Nelson legt sie an die San Nicolás.']],
    ['15:40',['Boarding','Entern'],['Berry and Nelson board San Nicolás and from her the still larger San José. The ship’s officers hand Nelson their swords on her deck. Both had already been shot to pieces by Prince George and others. Pelayo and San Pablo come to save Santísima Trinidad.','Berry und Nelson entern die San Nicolás und von ihr aus die noch größere San José. Auf deren Deck übergeben die Offiziere Nelson ihre Degen. Beide Schiffe waren schon von der Prince George und anderen zusammengeschossen. Pelayo und San Pablo eilen der Santísima Trinidad zu Hilfe.']],
    ['16:15',['Jervis breaks off','Jervis bricht ab'],['With fresh Spanish ships coming up from two sides, Jervis covers his four prizes. Santísima Trinidad, almost without masts, gets away.','Von zwei Seiten nähern sich frische spanische Schiffe, und Jervis deckt seine vier Prisen. Die fast entmastete Santísima Trinidad entkommt.']],
    ['17:00',['Evening','Abend'],['The British lie in line beside their prizes. Next day Córdoba’s captains advise against another fight. The Spanish fleet remains blockaded in Cádiz.','Die Briten liegen in Linie bei ihren Prisen. Am nächsten Tag raten Córdobas Kapitäne von einem weiteren Kampf ab. Die spanische Flotte bleibt in Cádiz blockiert.']]
  ],
  ships,fates,
  grapples:[[7.05,10.2,'SJO','SNI',-19,-8,14],[7.25,8.7,'CAP','SNI',17,-26,-24]],
  guns:`1.95 3.2 CUL SAL;2 3.2 SAL CUL;2.1 3.3 BLE SJO;2.1 3.3 SJO BLE;2.3 3.5 PRG SNI;2.3 3.5 SNI PRG;2.5 3.6 ORI SAL;2.5 3.6 SIS COL;2.6 3.7 IRR SIS;2.7 3.8 VIC SJO;2.7 3.8 SNI VIC;3 3.9 GOL SMA
3.3 4.3 PRI COL;3.3 4.2 IRR PRI;4 4.6 VIC PRI;4 4.5 PRI VIC;4.1 4.8 EGM REG;4.1 4.7 REG EGM;4.3 4.9 GOL ORT;4.3 4.9 ORT GOL
4.95 6.4 CAP SNI;4.95 6.5 SNI CAP;4.95 6 SMA CAP;5 5.8 SJO CAP;5 5.6 CAP SMA;5 5.9 CUL SIS;5 5.9 SIS CUL;5 5.7 SAL CUL;5.5 6.1 BLE SAL;5.5 6.1 SAL BLE;5.8 6.6 BLE SMA;5.8 6.5 SMA BLE;5.9 6.5 PRG SAL
5.97 6.12 EXC SAL;5.97 6.12 SAL EXC;6.22 6.38 EXC SIS;6.22 6.38 SIS EXC;6.3 6.6 IRR SAL;6.33 6.62 DIA SAL;6.3 6.55 SAL DIA;6.4 7 MEX BLE;6.85 7.05 EXC SNI;6.6 7.7 PRG SJO;6.6 7.5 SJO PRG;7 7.3 CAP SNI;7 7.25 SNI CAP
7.3 8.6 EXC SMA;7.3 8.3 SMA EXC;7 8.6 BLE SMA;7.5 8.7 ORI SMA;7.7 8.6 IRR SMA;7.9 8.8 PEL IRR;8 8.9 PAB IRR;8 8.9 NEP EXC;8.1 8.9 CNQ BLE;8.5 9.5 PRI ORI;8.6 9.4 ORI PRI;8.6 9.3 BLE PRI`,
  fights:[[2,3.4,430,330,['Passing the larger group','Vorbei an der größeren Gruppe'],'CUL BLE PRG SAL SJO SNI'],[3.3,4.8,205,400,['Where the line turns','Am Wendepunkt der Linie'],'COL ORI IRR VIC PRI REG'],[4.95,6,862,440,['Captain and Culloden','Captain und Culloden'],'CAP CUL SMA SNI SJO SIS'],
    [5.95,6.65,815,470,['Salvador del Mundo and San Isidro','Salvador del Mundo und San Isidro'],'EXC IRR DIA SAL SIS'],[6.8,8,936,540,['San Nicolás and San José','San Nicolás und San José'],'CAP PRG SNI SJO'],[7.2,8.9,1060,570,['Around Santísima Trinidad','Um die Santísima Trinidad'],'EXC BLE ORI IRR SMA PEL PAB']],
  sea:{
    printed:3.4,keep:[[822,6,374,228],[404,612,374,266]],
    metres:6,wind:258,swell:262,ensigns:['oldBlueEnsign','spanish'],jack:'oldJack',nations:[0,2],flags:{VIC:'blue',BAR:'blue',BRI:'blue',PRG:'red'},flight:[5,10.5],
    sky:[[0,2,107,.62,1.1,1],[1,36,158,.5,1.1,.6],[2,39,166,.42,1.1,.4],[4,39,194,.4,1.1,.35],[5,37,204,.4,1.1,.4],[6,30,220,.42,1.1,.4],[7,25,229,.45,1.1,.4],[8,20,236,.48,1.1,.4],[9,15,241,.5,1.1,.4],[10,6,249,.55,1.1,.5]],
    shots:[[0,'VIC',420,250,7],[1,'CUL',420,320,8],[2,'CUL',320,330,8],[3,'CUL',330,20,8],[4,'CAP',330,30,8],[5,'CAP',260,350,8],[6,'EXC',230,340,9],[7,'SNI',220,330,10],[8,'CAP',200,320,11],[9,'SMA',330,280,8],[10,'SNI',330,330,9]],
    views:[[['Whole battle','Ganze Schlacht'],[720,430],4200,350,28],['VIC'],['CAP'],['CUL'],['EXC'],['SMA'],['SNI'],['SAL']]
  },
  totals:[[['British','Briten'],['15 ships of the line and 7 smaller ships','15 Linienschiffe und 7 kleinere Schiffe'],['73 killed and 227 badly wounded, with slight wounds about 400 wounded','73 Tote und 227 Schwerverwundete, mit Leichtverletzten etwa 400 Verwundete']],
    [['Spanish','Spanier'],['27 ships of the line and frigates, many of the crews landsmen','27 Linienschiffe und Fregatten, viele Männer ohne Seeerfahrung'],['4 ships taken. Spanish lists count about 1,300 killed and wounded','4 Schiffe erobert. Spanische Listen zählen etwa 1.300 Tote und Verwundete']]],
  notes:[
    ['The west is at the top of the plan of 1852; only its small inset has north at the top. The plan shows the moment at which the British van has turned, and in its lower right corner the later fight.','Auf dem Plan von 1852 liegt Westen oben, nur die kleine Nebenkarte hat Norden oben. Er zeigt den Augenblick, in dem die britische Spitze gewendet hat, und unten rechts den späteren Kampf.'],
    ['For the four prizes, Santísima Trinidad, the ships that crossed to the smaller group and those that came to the rescue, places follow the accounts. Where the other Spanish ships sailed in the larger group is not recorded; their order here is assumed. All courses are reconstructed.','Für die vier Prisen, die Santísima Trinidad, die zur kleineren Gruppe gewechselten und die zu Hilfe kommenden Schiffe folgen die Plätze den Berichten. Wo die übrigen spanischen Schiffe in der größeren Gruppe segelten, ist nicht überliefert; ihre Reihenfolge ist hier angenommen. Alle Kurse sind rekonstruiert.'],
    ['British losses count only the badly wounded. The figures for the prizes follow Clowes, those for Santísima Trinidad the Spanish list printed by Fernández Duro.','Die britischen Verluste zählen nur Schwerverwundete. Die Zahlen für die Prisen folgen Clowes, die für die Santísima Trinidad der spanischen Liste bei Fernández Duro.'],
    ['3D ships are typical of their rate. The colours of most ships’ sides are assumed.','Die 3D-Schiffe sind typisch für ihre Größe. Die Farben der meisten Bordwände sind angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Fernández Duro, Armada Española, vol. 8','https://armada.defensa.gob.es/html/historiaarmada/tomo8/tomo_08_04.pdf']]
})
