import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below, by squadron.
const ships=`
ROC|0|90|Royal Charles|Admiral the Duke of Albemarle|82||||ft11.2 mt11.3||oak|tired
OAK|0|80|Royal Oak|Vice-Admiral Jordan|76||||||oak|tired
TRI|0|72|Triumph|Capt Terne|72||||mt5.3||oak|captain
VAN|0|60|Vanguard|Capt Whitty|60||||zt9.4||oak|captain
PLY|0|56|Plymouth|Capt Miller|56||||||oak|rupertcap
PRC|0|54|Princess|Capt Mootham|54||||ft10||oak|rupertcap
HNR|0|50|Henrietta|Capt Wood|50||||||oak|rupertcap
GEO|0|66|St George|Capt Coppin|66||||mt11.4||oak|captain
PRI|0|90|Royal Prince|Admiral Ayscue|92|||about 150 killed~etwa 150 Tote||7.45|oak|prince
SWI|0|66|Swiftsure|Vice-Admiral Berkeley|66||||f2.9 mt2.8 zt2.7|3.4|oak|swiftsure
LGE|0|50|Loyal George||44||||mt3.1|3.5|oak|prize
SEV|0|50|Seven Oaks||52||||m3.2|3.55|oak|prize
HEN|0|72|Henry|Rear-Admiral Harman|72||||m2.8 z3||oak|henry
SWE|0|70|House of Sweeds|Capt Dare|70||||||oak|captain
EAG|0|50|Black Eagle||48||||mt5.2||oak|eagle
KAT|0|90|Royal Katherine|Vice-Admiral Teddiman|76||||||oak|tired
CLO|0|62|Clove Tree|Capt Chappel|62||||m11.1|11.6|oak|taken4
ESS|0|56|Essex|Capt Reeves|58||||ft11.2|11.7|oak|taken4
CVT|0|50|Convertine||54||||f11.1|11.55|oak|taken4
BUL|0|50|Black Bull||40||||mt11.1|11.65|oak|bull
PAU|0|50|St Paul||48||||m5.5||oak|paul
JAM|0|90|Royal James|Admiral Prince Rupert|82||||mt11.05 z11.08||oak|rupert
VIC|0|80|Victory|Vice-Admiral Myngs|76||||mt9.2 f9.5||oak|myngs
DEF|0|64|Defiance|Capt Holmes|64||||||oak|holmes
RUP|0|64|Rupert|Capt Utber|64||||z11.4||oak|tired
DRE|0|60|Dreadnought|Capt Spragge|58||||||oak|rupert
MNK|0|60|Monck|Capt Penrose|58||||||oak|tired
REV|0|60|Revenge|Capt Elliot|58||||||oak|rupert
BRS|0|50|Bristol|Capt Bacon|50||||||oak|captain
LIE|1|66|Liefde|Capt Salomonszoon|66||||z5 mt5.2||oakGreen|liefde
HOL|1|80|Hollandia|Lieutenant-Admiral Tromp|82||||b2.65 f2.7 m2.9 z3.1||oakGreen|hollandia
CAL|1|66|Calantsoog|Capt de Haan|66||||mt5.1||oakGreen|home
REI|1|70|Reiger|Capt Adriaensz|70||||||oakGreen|escort
BES|1|50|Beschermer|Capt van der Zaan|50||||||oakGreen|escort
DUI|1|50|Duivenvoorde|Capt van Treslong|46||||||oakGreen|burnt
SPI|1|74|Spieghel|Vice-Admiral van der Hulst|74||||m5.1 z5.3 f5.5||oakGreen|spieghel
GOU|1|72|Gouda|Rear-Admiral Sweers|72||||||oakGreen|gouda
PUT|1|60|Provincie Utrecht|Capt Jacob Cornelisz Swart|60||||mt5.2||oakGreen|province
LAN|1|50|Landman|Capt Uitenhout|46||||||oakGreen|landman
ZEV|1|80|De Zeven Provinciën|Lieutenant-Admiral de Ruyter|80||||mt5.55||oakGreen|won
EEN|1|74|Eendracht|Lieutenant-Admiral Aert van Nes|76||||mt10.4||oakGreen|won
RID|1|66|Ridderschap van Holland|Vice-Admiral de Liefde|66||||m9.3 ft9.4||oakGreen|ridder
PAC|1|72|Pacificatie|Vice-Admiral Schram|73||||zt5.4||oakGreen|home
VRY|1|60|Vrijheid|Capt van Amstel|60||||||oakGreen|home
WUT|1|60|Wapen van Utrecht|Capt Gotskens|60||||mt10.6 f10.8||oakGreen|wapen
DEV|1|60|Deventer|Capt Jacob Andriesz Swart|60||||||oakGreen|escort
DEL|1|62|Delft|Rear-Admiral Jan van Nes|62||||f2.5||oakGreen|delft
DOM|1|50|Dom van Utrecht|Capt Broeder|46||||m10.5 z10.7||oakGreen|dom
WAL|1|68|Walcheren|Lieutenant-Admiral Evertsen|68||||||oakGreen|evertsen
HOF|1|50|Hof van Zeeland|Capt Blok|50||||||oakGreen|burnt
THO|1|60|Tholen|Vice-Admiral Banckert|60||||||oakGreen|won
FRI|1|72|Groot Frisia|Lieutenant-Admiral de Vries|72||||||oakGreen|won
WES|1|80|Westfriesland|Lieutenant-Admiral Meppel|78||||||oakGreen|won
GRO|1|70|Groningen|Vice-Admiral Coenders|70||||||oakGreen|groningen
ENK|1|72|Wapen van Enkhuizen|Rear-Admiral Stachouwer|72||||zt5.3||oakGreen|stachouwer
VRE|1|50|Vrede|Capt du Bois|46||||||oakGreen|won`

const fates={
  tired:['Fights all four days and comes back to the Thames','Kämpft alle vier Tage und kehrt in die Themse zurück'],
  captain:['Returns to the Thames without her captain, who is killed','Kehrt ohne ihren Kapitän in die Themse zurück, er ist gefallen'],
  prince:['Runs aground on the Galloper on the third day, surrenders and is burnt. Admiral Ayscue is taken prisoner','Läuft am dritten Tag auf der Galloper-Bank auf, ergibt sich und wird verbrannt. Admiral Ayscue gerät in Gefangenschaft'],
  swiftsure:['Boarded and taken on the first day. Vice-Admiral Berkeley is killed','Am ersten Tag geentert und erobert. Vizeadmiral Berkeley fällt'],
  prize:['Cut off and taken on the first day','Am ersten Tag abgeschnitten und erobert'],
  henry:['Beats off three fireships and escapes to the English coast','Wehrt drei Brander ab und entkommt an die englische Küste'],
  eagle:['Sinks on the second day before boats can reach her','Sinkt am zweiten Tag, bevor Boote sie erreichen'],
  taken4:['Taken in De Ruyter’s last attack','Bei De Ruyters letztem Angriff erobert'],
  bull:['Taken in De Ruyter’s last attack, then sinks','Bei De Ruyters letztem Angriff erobert, sinkt danach'],
  paul:['Leaks too much to follow the retreat and is burnt by her own side','Zieht zu viel Wasser für den Rückzug und wird von den eigenen Leuten verbrannt'],
  rupert:['Joins the fleet on the evening of the third day','Stößt am Abend des dritten Tages zur Flotte'],
  rupertcap:['Joins with Prince Rupert on the evening of the third day. Her captain is killed on the fourth','Stößt am Abend des dritten Tages mit Prinz Rupert dazu. Ihr Kapitän fällt am vierten'],
  holmes:['Holmes’s flagstaff is shot down on the first day. She fights all four days and returns to the Thames','Holmes’ Flaggenstock wird am ersten Tag weggeschossen. Sie kämpft alle vier Tage und kehrt in die Themse zurück'],
  myngs:['Joins on the third day. Vice-Admiral Myngs is mortally wounded on the fourth','Stößt am dritten Tag dazu. Am vierten wird Vizeadmiral Myngs tödlich verwundet'],
  hollandia:['Tromp’s first flagship. Collides with another Dutch ship on the first day, loses all her masts and is towed home. Tromp goes on in the Provincie Utrecht','Tromps erstes Flaggschiff. Stößt am ersten Tag mit einem anderen niederländischen Schiff zusammen, verliert alle Masten und wird nach Hause geschleppt. Tromp kämpft auf der Provincie Utrecht weiter'],
  liefde:['Burnt by an English fireship on the second day. Captain Salomonszoon is killed','Am zweiten Tag von einem englischen Brander verbrannt. Kapitän Salomonszoon fällt'],
  province:['Tromp’s second flagship. Badly damaged on the second day and sent home','Tromps zweites Flaggschiff. Am zweiten Tag schwer beschädigt und nach Hause geschickt'],
  delft:['Loses her foremast on the first day. Rear-Admiral van Nes moves to another ship, the Delft goes home','Verliert am ersten Tag den Fockmast. Konteradmiral van Nes wechselt das Schiff, die Delft segelt nach Hause'],
  dom:['Strikes to Albemarle on the fourth day and is boarded for a short time, but gets away and returns home','Streicht am vierten Tag vor Albemarle die Flagge und wird kurz besetzt, kommt aber frei und kehrt nach Hause zurück'],
  stachouwer:['Rear-Admiral Stachouwer is killed. The ship returns home','Konteradmiral Stachouwer fällt. Das Schiff kehrt nach Hause zurück'],
  home:['Badly damaged and sent home on the second day','Schwer beschädigt und am zweiten Tag nach Hause geschickt'],
  escort:['Brings the English prizes home on the second day','Bringt am zweiten Tag die englischen Prisen nach Hause'],
  burnt:['Burns out on the first day. Her captain is killed, most of the crew are saved by Dutch ships','Brennt am ersten Tag aus. Ihr Kapitän fällt, die meisten Leute werden von niederländischen Schiffen gerettet'],
  spieghel:['Loses her masts on the second day and is towed. Vice-Admiral van der Hulst is killed','Verliert am zweiten Tag die Masten und wird geschleppt. Vizeadmiral van der Hulst fällt'],
  gouda:['Tromp receives the surrender of the Royal Prince on board. Badly damaged on the fourth day','Tromp nimmt an Bord die Übergabe der Royal Prince entgegen. Am vierten Tag schwer beschädigt'],
  landman:['Collides with another ship on the fourth day and is burnt. Captain Uitenhout is killed','Stößt am vierten Tag mit einem anderen Schiff zusammen und verbrennt. Kapitän Uitenhout fällt'],
  won:['Returns home','Kehrt nach Hause zurück'],
  ridder:['Loses masts against Myngs on the fourth day and is sent home','Verliert am vierten Tag im Kampf gegen Myngs Masten und wird nach Hause geschickt'],
  wapen:['Fights beside Tromp on the fourth day and is shot out of action','Kämpft am vierten Tag neben Tromp und wird außer Gefecht geschossen'],
  evertsen:['Lieutenant-Admiral Cornelis Evertsen is killed by the last shots of the Henry','Admiralleutnant Cornelis Evertsen fällt durch die letzten Schüsse der Henry'],
  groningen:['Captures the Clove Tree on the fourth day','Erobert am vierten Tag die Clove Tree']
}

// A squadron sails in line behind its first ship: phase, place and heading of the first, distance between two ships.
const squadrons=[
  ['ROC TRI OAK VAN DEF RUP MNK GEO SWE',[[0,400,590,135,13],[1,655,800,135,13],[1.9,700,846,135,13],[2.5,690,800,315,-13],[3,590,695,315,-13],[3.6,470,570,315,-13],[4,560,560,135,13],[4.45,690,700,135,13],[5,745,636,60,14],[5.5,660,560,315,13],[6,500,470,300,13],[7,292,335,270,13],[7.6,320,300,60,-13],[8,400,305,95,-13],[8.5,545,420,130,-13],[9,710,560,290,13],[9.5,690,520,350,13],[10,740,430,10,13],[10.5,790,330,10,13],[11,660,320,270,13],[12,360,340,265,13]]],
  ['PRI EAG SWI LGE SEV HEN',[[0,310,500,135,13],[1,565,710,135,13],[1.9,690,800,135,13],[2.4,752,858,135,13]]],
  ['KAT CLO BRS CVT BUL PAU',[[0,240,410,135,13],[1,470,615,135,13],[1.9,520,680,135,13],[2.4,510,650,315,-13],[3,430,550,315,-13],[3.6,330,440,315,-13],[4,445,445,135,13],[4.6,560,600,135,13],[5,580,640,110,14],[5.5,540,560,315,13],[6,390,405,300,13],[7,190,305,270,13],[7.6,290,265,70,-13],[8,470,285,110,-13],[8.5,670,445,130,-13],[9,832,603,290,14],[9.5,800,560,350,14],[10,800,480,350,14],[10.6,860,380,320,14],[11,790,350,268,14],[12,470,350,268,14]]],
  ['JAM VIC PRC HNR DRE PLY REV ESS',[[0,122,846,20,12],[5.6,122,846,20,12],[6.4,130,780,10,12],[7,190,640,40,13],[8,330,600,85,-13],[8.5,455,570,60,-13],[9,590,520,285,13],[9.5,520,545,250,13],[10,590,560,100,13],[10.6,640,500,60,13],[11,560,470,300,13],[12,300,450,268,13]]],
  ['HOL LIE CAL REI BES DUI SPI GOU PUT LAN DEV',[[0,520,660,225,14],[.35,540,690,180,14],[1,682,778,135,13],[1.9,726,820,135,13],[2.5,755,820,110,14],[3,760,800,80,14],[3.6,790,740,20,14],[4,780,690,315,14],[4.5,680,590,315,14],[5,775,600,135,14],[5.5,790,590,100,16],[6,780,600,300,-14],[7,520,480,270,14],[8,650,475,180,14],[8.5,755,555,240,14],[9,835,645,290,13],[9.5,800,610,300,13],[10,770,450,5,14],[10.6,850,270,30,16],[11,890,240,60,16],[12,900,330,110,16]]],
  ['ZEV EEN RID PAC VRY WUT DEL DOM',[[0,640,540,225,14],[.4,650,560,180,14],[1,660,690,135,13],[1.9,600,700,135,13],[2.5,580,650,315,13],[3,520,560,315,13],[3.6,560,500,325,14],[4,520,440,315,13],[4.5,490,425,315,13],[5,642,565,100,14],[5.5,700,600,30,14],[6,640,500,300,14],[7,500,390,270,14],[8,640,560,170,14],[8.5,640,640,240,14],[9,575,560,290,13],[9.5,500,590,290,13],[10,520,640,110,13],[10.6,620,600,90,14],[11,730,430,50,14],[11.4,700,380,280,14],[12,700,460,110,14]]],
  ['WAL HOF THO FRI WES GRO ENK VRE',[[0,760,420,225,14],[.4,740,440,225,14],[1,550,450,215,14],[1.5,450,560,200,14],[1.9,470,690,135,13],[2.5,560,760,135,13],[3,600,690,20,14],[3.6,680,620,20,14],[4,620,530,315,13],[4.5,570,490,315,13],[5,560,540,160,-14],[5.5,650,660,315,14],[6,560,560,300,14],[7,500,320,270,14],[8,760,540,180,14],[8.5,760,660,260,14],[9,710,610,290,13],[9.5,640,640,290,13],[10,640,690,110,13],[10.6,735,535,50,14],[11,820,430,30,14],[11.4,790,400,280,14],[12,800,520,110,14]]]
]
// What single ships do on their own: from the first to the last phase given, instead of their place in the line.
const alone=`
PRI 2.4 7.5 2.4 690 795 300; 3 590 700 315; 3.6 440 580 315; 4 430 430 135; 4.45 560 570 135; 5 660 660 90; 5.5 770 640 340; 6 620 545 300; 6.6 505 452 272; 7 412 440 268; 7.5 412 440 268
EAG 2.4 7 2.4 676 782 300; 3 580 688 315; 3.6 428 566 315; 4 418 418 135; 4.45 546 556 135; 5 640 672 90; 5.35 590 690 330; 6.2 570 675 320
SWI 2.4 12 2.4 770 850 110; 2.8 800 830 60; 3.6 815 818 60; 4 905 764 70; 5.4 1185 690 75
LGE 2.4 12 2.4 752 835 110; 2.9 780 800 60; 3.6 790 792 60; 4 890 740 70; 5.4 1185 650 75
SEV 2.4 12 2.4 735 818 110; 3 745 775 60; 3.6 750 768 60; 4 870 712 70; 5.4 1185 615 75
HEN 2.4 12 2.4 700 780 300; 2.8 650 742 310; 3.35 635 725 320; 3.7 560 640 300; 4.4 340 560 285; 5.5 60 520 275; 12 40 516 275
SWE 6.9 7.5 7.2 330 330 270
CAL 2.6 3.7 2.8 818 842 60; 3.6 826 832 60
REI 2.6 12 2.8 790 847 60; 3.6 800 843 60; 4 905 800 70; 5.4 1185 720 75
BES 2.6 12 3 732 790 60; 3.6 742 776 60; 4 820 700 70; 5.4 1185 585 75
GOU 2.6 3.7 2.9 795 782 60; 3.6 802 776 60
GOU 6.6 8 6.8 470 470 285; 7.3 428 452 290; 7.7 432 455 290
LAN 9.9 12 10 790 500 340; 10.3 800 470 340; 11 806 456 340
LIE 4.6 6 5 776 606 135; 6 800 616 135
SPI 4.8 12 5 752 580 135; 5.6 762 584 120; 6.6 880 600 90; 7.6 1185 610 90
VRE 5.2 12 5.6 780 610 100; 6.6 905 608 90; 7.6 1172 626 90
HOL 3.7 12 4 960 700 80; 5 1180 720 85
CAL 5.1 12 5.6 850 560 80; 6.8 1180 540 85
PUT 5.1 12 5.6 830 620 80; 6.8 1180 660 85
PAC 5.2 12 5.6 860 590 80; 6.8 1180 580 85
VRY 5.2 12 5.7 870 640 80; 6.9 1180 695 85
DEV 2.6 12 3 735 822 60; 3.6 752 812 60; 4 862 775 70; 5.4 1185 755 80
DEL 2.6 12 3 670 620 60; 4 880 630 80; 5.4 1185 530 85
WAL 2.6 3.7 2.9 640 780 330; 3.3 662 738 330; 3.6 662 700 10
PAU 5.4 12 5.7 600 560 310; 6.2 560 520 300; 7 540 510 300
VIC 8.9 12 9 588 555 270; 9.3 572 572 280; 9.7 600 500 20; 10.3 660 330 10; 11 600 200 300; 12 340 220 270
DRE 9.2 12 9.4 612 545 330; 9.8 625 480 20; 10.4 680 310 10; 11 625 185 300; 12 365 205 270
REV 9.2 12 9.4 630 552 330; 9.8 645 490 20; 10.4 700 325 10; 11 645 210 300; 12 385 235 270
RID 8.9 12 9.2 590 580 290; 9.6 585 600 300; 10 640 740 110; 11 940 700 80; 12 1180 660 85
EEN 9.4 12 9.6 620 530 20; 10 690 400 20; 10.6 830 240 30; 11 870 220 60; 12 920 300 110
WUT 9.4 12 9.6 640 560 20; 10 730 440 20; 10.6 830 330 40; 11 900 290 70; 12 960 330 90
DOM 9.4 12 9.6 660 550 20; 10 715 420 20; 10.6 815 300 40; 11 870 280 70; 12 940 310 90
JAM 10.9 12 11 540 500 300; 11.5 460 480 275; 12 320 440 268
CLO 10.7 12 11 850 400 280; 11.4 830 400 275; 12 822 402 275
ESS 10.1 12 10.3 590 515 45; 10.6 700 425 50; 10.9 780 420 300; 11.15 776 423 272; 11.4 772 424 270; 12 766 426 270
CVT 10.7 12 11 815 455 290; 11.4 772 438 280; 12 768 438 280
BUL 10.7 12 11 760 440 280; 11.4 742 420 270; 11.9 738 420 270
GRO 10.7 12 11 826 462 20; 11.4 830 412 280; 12 824 412 280
FRI 10.7 12 11 790 470 20; 11.4 782 448 280; 12 780 450 280`
const codes=ships.trim().split('\n').map(line=>line.slice(0,3)),gone={SWI:5.4,LGE:5.4,SEV:5.4,HOF:2.95,DUI:2.95,LIE:5.95,EAG:6.2,PAU:6.95,PRI:8.98,LAN:10.95,REI:5.4,BES:5.4,DEV:5.4,DEL:5.4,HOL:5,CAL:6.8,PUT:6.8,PAC:6.8,VRY:6.9,SPI:7.6,VRE:7.6,RID:12,BUL:11.95}
const paths=Object.fromEntries(codes.map(code=>{
  const [names,keys]=squadrons.find(([list])=>list.includes(code)),k=names.split(' ').indexOf(code)
  let way=keys.map(([t,x,y,h,gap])=>{const a=h*Math.PI/180;return [t,x-Math.sin(a)*k*gap,y+Math.cos(a)*k*gap,h]})
  for(const line of alone.trim().split('\n').filter(l=>l.startsWith(code))){
    const [,from,to]=line.split(' ').map(Number),points=line.split(' ').slice(3).join(' ').split(';').map(p=>p.trim().split(' ').map(Number))
    way=[...way.filter(p=>p[0]<from),...points,...way.filter(p=>p[0]>to)].sort((a,b)=>a[0]-b[0])
  }
  return [code,way]
}))

const guns=[]
const fight=(from,to,...couples)=>{for(const [i,pair] of couples.join(' ').split(' ').entries()){const [a,b]=pair.split('-'),f=(from+i%4*.06).toFixed(2);guns.push(`${f} ${to} ${a} ${b}`,`${f} ${to} ${b} ${a}`)}}
fight(.7,1.95,'ROC-HOL TRI-LIE OAK-CAL VAN-REI DEF-BES RUP-DUI MNK-SPI GEO-GOU SWE-PUT PRI-LAN')
fight(1.7,2.3,'KAT-ZEV CLO-EEN BRS-RID CVT-WAL BUL-THO PAU-FRI KAT-WES')
fight(2.6,3.3,'SWI-CAL SWI-REI LGE-GOU SEV-BES HEN-WAL ROC-ZEV TRI-EEN OAK-RID VAN-PAC DEF-VRY')
fight(3.95,4.6,'ROC-WAL TRI-THO OAK-FRI VAN-WES DEF-GRO RUP-ENK MNK-ZEV GEO-EEN SWE-RID KAT-PAC CLO-VRY BRS-WUT')
fight(4.8,5.45,'ROC-LIE TRI-SPI OAK-GOU VAN-PUT DEF-CAL ZEV-GEO RID-MNK EEN-KAT WAL-CLO THO-BRS')
fight(5.4,5.9,'SWE-ZEV GEO-WUT MNK-DOM PRI-WAL EAG-FRI')
fight(7,7.42,'PRI-GOU')
fight(8.85,9.6,'JAM-ZEV VIC-RID PRC-DOM PLY-EEN ESS-WUT ROC-WAL TRI-THO OAK-FRI VAN-WES DEF-GRO KAT-GOU CLO-LAN BRS-GOU')
fight(9.9,10.8,'ROC-GOU TRI-LAN OAK-WUT KAT-WUT VAN-DOM DEF-EEN VIC-EEN')
fight(10.9,11.5,'CLO-GRO ESS-FRI CVT-FRI BUL-ZEV KAT-ZEV GEO-THO RUP-WAL JAM-ZEV SWE-WES')

export default seaBattle({
  old:true,paths,gone,
  id:'fourdays',title:['Four Days’ Battle','Viertageschlacht'],colours:['#a81f2d','#b86a08'],
  commands:['Albemarle and Rupert','De Ruyter'],
  plan:{height:950,drawn:true},
  armies:[['English','Engländer'],['Dutch','Niederländer']],
  phases:[
    [['11 June 12:00','11. Juni 12:00'],['A fleet at anchor','Eine Flotte vor Anker'],['Charles II has sent Prince Rupert west with some 24 ships, on a false report of a French fleet. The Duke of Albemarle has only about 56 left when he finds De Ruyter’s 85 at anchor between Dunkirk and the Downs. Rough sea or not, he attacks the nearest squadron, Tromp’s. Rupert’s ships at the lower edge are in truth far off in the Channel.','Karl II. hat Prinz Rupert auf eine falsche Nachricht von einer französischen Flotte hin mit rund 24 Schiffen nach Westen geschickt. Dem Herzog von Albemarle bleiben nur etwa 56, als er zwischen Dünkirchen und den Downs De Ruyters 85 vor Anker findet. Trotz grober See greift er das nächste Geschwader an, das von Tromp. Ruperts Schiffe am unteren Rand sind in Wahrheit weit weg im Ärmelkanal.']],
    [['11 June 13:30','11. Juni 13:30'],['Tromp cuts his cables','Tromp kappt die Ankertaue'],['Tromp’s ships run off to the south-east, the English close beside them on the windward side. The wind heels their ships over so far that many cannot open the ports of their heaviest guns. De Ruyter and Evertsen follow.','Tromps Schiffe laufen nach Südosten ab, die Engländer dicht daneben auf der Windseite. Der Wind legt sie so weit über, dass viele die Pforten ihrer schwersten Geschütze nicht öffnen können. De Ruyter und Evertsen folgen.']],
    [['11 June 17:00','11. Juni 17:00'],['Two ships on fire','Zwei Schiffe in Flammen'],['Now all the Dutch are in action, and the last English squadron is attacked from both sides. Hof van Zeeland and Duivenvoorde burn out. The shoals of Flanders are near, and Albemarle turns back to the north-west.','Nun sind alle Niederländer im Gefecht, und das letzte englische Geschwader wird von beiden Seiten angegriffen. Hof van Zeeland und Duivenvoorde brennen aus. Die flandrischen Bänke sind nah, und Albemarle kehrt nach Nordwesten um.']],
    [['11 June 19:00','11. Juni 19:00'],['Swiftsure and Henry','Swiftsure und Henry'],['Tromp’s flagship Hollandia has collided with another ship and lost every mast, and he moves his flag. Swiftsure is boarded from several sides. Vice-Admiral Berkeley, about 27 years old, refuses to surrender and is killed. Loyal George and Seven Oaks are taken with her. Harman in the burning Henry fights off three fireships; his last broadside kills Lieutenant-Admiral Evertsen.','Tromps Flaggschiff Hollandia ist mit einem anderen Schiff zusammengestoßen und hat alle Masten verloren, er wechselt das Schiff. Die Swiftsure wird von mehreren Seiten geentert. Vizeadmiral Berkeley, etwa 27 Jahre alt, ergibt sich nicht und fällt. Mit ihr werden Loyal George und Seven Oaks erobert. Harman wehrt auf der brennenden Henry drei Brander ab; seine letzte Breitseite tötet Admiralleutnant Evertsen.']],
    [['12 June 07:30','12. Juni 07:30'],['On opposite courses','Auf Gegenkurs'],['Sunshine and a light south-westerly wind. The two fleets sail past each other again and again, firing. The Dutch prizes are on their way home.','Sonne und leichter Südwestwind. Beide Flotten segeln immer wieder feuernd aneinander vorbei. Die niederländischen Prisen sind auf dem Weg nach Hause.']],
    [['12 June 11:30','12. Juni 11:30'],['Tromp in the trap','Tromp in der Falle'],['Tromp has gone his own way and is cut off on the lee side with a few ships. Liefde burns, Spieghel loses her masts, Vice-Admiral van der Hulst is killed. De Ruyter breaks through the English line and gets him out. He receives him coldly.','Tromp ist eigene Wege gegangen und mit wenigen Schiffen in Lee abgeschnitten. Die Liefde brennt, die Spieghel verliert die Masten, Vizeadmiral van der Hulst fällt. De Ruyter bricht durch die englische Linie und holt ihn heraus. Er empfängt ihn kühl.']],
    [['12 June 18:00','12. Juni 18:00'],['Retreat','Rückzug'],['Black Eagle has gone down. Albemarle has some 40 ships left, short of powder, and turns for the Thames. St Paul cannot keep up and is burnt. De Ruyter’s flagship has lost her main topmast and drops behind.','Die Black Eagle ist gesunken. Albemarle hat noch etwa 40 Schiffe, das Pulver wird knapp, und er dreht zur Themse ab. Die St Paul kann nicht folgen und wird verbrannt. De Ruyters Flaggschiff hat die Großmarsstenge verloren und bleibt zurück.']],
    [['13 June 17:00','13. Juni 17:00'],['The Royal Prince runs aground','Die Royal Prince läuft auf'],['An easterly wind, and the Dutch behind them. The English steer towards Rupert’s sails in the south-west and cross the Galloper Sand. The Royal Prince, one of the largest ships of the fleet, is stuck. With fireships coming on, the crew strike the flag, and Admiral Ayscue is a prisoner.','Ostwind, und die Niederländer im Rücken. Die Engländer halten auf Ruperts Segel im Südwesten zu und queren die Galloper-Bank. Die Royal Prince, eines der größten Schiffe der Flotte, sitzt fest. Als Brander kommen, streicht die Besatzung die Flagge, Admiral Ayscue ist gefangen.']],
    [['13 June 20:00','13. Juni 20:00'],['Rupert is back','Rupert ist zurück'],['Tromp would like to bring the Royal Prince home, but De Ruyter has her burnt. The English fleets unite. They have about 60 ships again, many of them fresh.','Tromp möchte die Royal Prince nach Hause bringen, doch De Ruyter lässt sie verbrennen. Die englischen Flotten vereinigen sich. Sie haben wieder etwa 60 Schiffe, viele davon unverbraucht.']],
    [['14 June 07:30','14. Juni 07:30'],['Myngs breaks in','Myngs bricht ein'],['A fresh south-westerly wind, the Dutch to windward. Myngs forces his Victory into the squadron of Johan de Liefde and disables the Ridderschap van Holland. Hit in the throat, he stays on deck holding the wound shut with his fingers. He dies soon after.','Frischer Südwestwind, die Niederländer stehen in Luv. Myngs zwängt sich mit der Victory in das Geschwader von Johan de Liefde und schießt die Ridderschap van Holland zusammen. In den Hals getroffen, bleibt er an Deck und hält die Wunde mit den Fingern zu. Kurz darauf stirbt er.']],
    [['14 June 12:00','14. Juni 12:00'],['Tromp is beaten','Tromp ist geschlagen'],['Both lines are torn apart. Albemarle falls on the ships of Tromp and Van Nes, which are cut off in the north. Landman burns, Tromp’s ships are shot out of action. De Ruyter, three miles to windward, thinks that the battle is lost.','Beide Linien sind zerrissen. Albemarle stürzt sich auf die Schiffe von Tromp und Van Nes, die im Norden abgeschnitten sind. Die Landman brennt, Tromps Schiffe werden außer Gefecht geschossen. De Ruyter, drei Meilen in Luv, hält die Schlacht für verloren.']],
    [['14 June 16:00','14. Juni 16:00'],['The red flag','Die rote Flagge'],['Then the Royal James loses her mizzen mast and main topmast, and Rupert’s ships gather round her. De Ruyter hoists the red flag, the signal for everybody to attack, and runs before the wind into the English rear.','Da verliert die Royal James Besanmast und Großmarsstenge, und Ruperts Schiffe sammeln sich um sie. De Ruyter hisst die rote Flagge, das Zeichen zum Angriff für alle, und läuft vor dem Wind mitten in die englische Nachhut.']],
    [['14 June, evening','14. Juni, Abend'],['Fog','Nebel'],['Clove Tree, Essex, Convertine and Black Bull are lost. The English escape to the west, and fog ends the pursuit. It is one of the longest battles ever fought under sail. The Dutch have won, but seven weeks later the English beat them off North Foreland.','Clove Tree, Essex, Convertine und Black Bull sind verloren. Die Engländer entkommen nach Westen, Nebel beendet die Verfolgung. Es ist eine der längsten Schlachten der Segelschiffszeit. Die Niederländer haben gewonnen, doch sieben Wochen später werden sie vor North Foreland geschlagen.']]
  ],
  ships,fates,
  grapples:[[2.95,3.78,'REI','SWI',-17,2,0],[11.35,12,'CVT','ESS',17,-3,8]],
  guns:guns.join(';'),
  fire:{HOF:[1.95,2.95],DUI:[2,2.95],HEN:[3,3.35],LIE:[5,5.95],PAU:[6.1,6.95],PRI:[7.95,8.98],LAN:[10.15,10.95]},
  sinking:{HOF:[2.6,2.95],DUI:[2.6,2.95],LIE:[5.6,5.95],EAG:[5.7,6.2],PAU:[6.6,6.95],LAN:[10.6,10.95],BUL:[11.6,11.95]},
  fights:[[.7,2,640,750,['Albemarle against Tromp','Albemarle gegen Tromp'],'ROC OAK TRI HOL SPI GOU'],[2.6,3.7,800,830,['Berkeley is cut off','Berkeley wird abgeschnitten'],'SWI LGE SEV REI CAL BES'],[2.8,3.4,650,740,['Henry and the fireships','Die Henry und die Brander'],'HEN WAL'],[3.95,4.7,560,530,['Past each other','Aneinander vorbei'],'ROC ZEV KAT WAL'],[4.8,5.6,750,610,['Tromp cut off and rescued','Tromp abgeschnitten und gerettet'],'LIE SPI ZEV OAK'],[6.9,7.6,420,440,['Aground on the Galloper','Aufgelaufen auf der Galloper-Bank'],'PRI GOU'],[8.9,9.7,590,570,['Myngs against De Liefde','Myngs gegen De Liefde'],'VIC RID JAM ZEV'],[9.9,10.8,780,400,['Tromp driven off','Tromp wird vertrieben'],'ROC KAT WUT EEN LAN'],[10.9,11.7,790,420,['De Ruyter’s attack','De Ruyters Angriff'],'ZEV CLO ESS CVT BUL GRO']],
  sea:{
    printed:0,keep:[[0,0,1200,950]],
    metres:6,wind:225,winds:[[0,225],[6,225],[6.8,85],[8,85],[8.7,225]],swell:225,moon:false,ensigns:['redEnsign1660','dutch'],jack:'oldJack',nations:[0,0],flags:{ROC:'oldJack',JAM:'oldJack',OAK:'red',PRI:'bourbon',SWI:'bourbon',HEN:'bourbon',VIC:'bourbon',KAT:'blue'},approach:[-1,.6],
    shoals:[[[398,372],[418,366],[428,392],[430,440],[426,490],[414,520],[400,512],[396,470],[394,420]]],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,62,180,.5,1.7,.35],[1,57,215,.5,1.7,.35],[2,28,268,.5,1.6,.35],[3,10,292,.45,1.5,.4],[3.5,-8,320,.4,1.3,.4],[4,30,90,.2,.6,.3],[5,60,165,.2,.5,.3],[6,18,280,.25,.5,.35],[7,28,268,.3,.8,.35],[8,3,302,.35,.8,.4],[8.4,-9,330,.4,1,.4],[9,30,90,.65,1.5,.35],[10,62,180,.65,1.6,.35],[11,38,255,.7,1.6,.45],[12,9,293,.75,1.4,.85]],
    shots:[[0,[540,600],4200,200,16],[1,'ROC',460,220,9],[2,'HOF',420,60,9],[3,'SWI',330,20,10],[4,'ZEV',420,250,9],[5,'LIE',380,210,10],[6,'PAU',420,60,9],[7,'PRI',360,230,10],[8,'PRI',420,150,9],[9,'VIC',340,30,9],[10,'KAT',420,220,9],[11,'JAM',340,40,9],[12,'ESS',340,200,10]],
    views:[[['Whole battle','Ganze Schlacht'],[620,540],6800,200,28],['ROC'],['JAM'],['HEN'],['PRI'],['VIC'],['ZEV'],['HOL'],['LIE'],['EEN']]
  },
  totals:[[['English','Engländer'],['About 56 ships on the first day, some 60 on the fourth; 29 shown','Etwa 56 Schiffe am ersten Tag, rund 60 am vierten; 29 gezeigt'],['About 10 ships, 2 admirals killed, one taken prisoner. Around 5,000 men, 1,800 to 3,000 of them prisoners','Etwa 10 Schiffe, 2 Admirale gefallen, einer gefangen. Rund 5.000 Mann, davon 1.800 bis 3.000 Gefangene']],
    [['Dutch','Niederländer'],['About 85 ships; 27 shown','Etwa 85 Schiffe; 27 gezeigt'],['4 ships burnt, 3 admirals killed. About 2,000 killed and wounded','4 Schiffe verbrannt, 3 Admirale gefallen. Etwa 2.000 Tote und Verwundete']]],
  strengthNote:['Dutch guns by the list of 5 June 1666 in Brandt, those of the Beschermer estimated.','Niederländische Geschütze nach der Liste vom 5. Juni 1666 bei Brandt, die der Beschermer geschätzt.'],
  notes:[
    ['Around 140 ships fought here. The map shows 56 of them: the flagships, all ships lost and those whose fate the accounts tell. The dates follow the present calendar; in England the battle lasted from 1 to 4 June.','Rund 140 Schiffe kämpften hier. Die Karte zeigt 56 davon: die Flaggschiffe, alle verlorenen und die, von denen die Berichte erzählen. Die Daten folgen dem heutigen Kalender; in England dauerte die Schlacht vom 1. bis 4. Juni.'],
    ['In truth the fight moved over some hundred kilometres between Dunkirk and the Thames. Here everything lies on one small sea, and nights and pauses are skipped. The courses follow the text of the accounts and are reconstructed.','In Wirklichkeit zog der Kampf über gut hundert Kilometer zwischen Dünkirchen und der Themse. Hier liegt alles auf einem kleinen Meer, Nächte und Pausen sind übersprungen. Die Kurse folgen den Berichten und sind rekonstruiert.'],
    ['The English side follows Clowes, Charnock and letters of June 1666 in the Calendar of State Papers; which ships were with Rupert follows the database Three Decks; the Dutch side Brandt’s life of De Ruyter (1687) with its list of the fleet. English and Dutch writers name different losses. Tromp changed his ship several times. The places of ships within their squadrons and the times at which masts fell are assumed. Fireships are left out.','Die englische Seite folgt Clowes, Charnock und Briefen vom Juni 1666 im Calendar of State Papers; welche Schiffe zu Rupert gehörten, folgt der Datenbank Three Decks; die niederländische Brandts Leben De Ruyters (1687) mit seiner Flottenliste. Englische und niederländische Autoren nennen verschiedene Verluste. Tromp wechselte mehrmals das Schiff. Die Plätze der Schiffe in ihren Geschwadern und die Zeiten, zu denen Masten fielen, sind angenommen. Brander fehlen.'],
    ['3D ships are typical of the 17th century, not portraits. All English ships fly the red ensign here; the White and Blue squadrons had their own colours.','Die 3D-Schiffe sind typisch für das 17. Jahrhundert, keine Porträts. Alle englischen Schiffe führen hier die rote Flagge; das Weiße und das Blaue Geschwader hatten eigene Farben.']
  ],
  links:[['Clowes, The Royal Navy, vol. 2','https://archive.org/details/royalnavyhistory02clowuoft'],['Brandt, Leven van Michiel de Ruiter (1687)','https://archive.org/details/ned-kbn-all-00001665-001'],['Charnock, Biographia Navalis, vol. 1','https://archive.org/details/biographianaval05chargoog'],['Calendar of State Papers, 1665–1666','https://archive.org/details/sim_great-britain-public-record-papers-domestic-charles-ii_october-1665-july-1666'],['Three Decks: Four Days’ Battle','https://threedecks.org/index.php?display_type=show_battle&id=40']]
})
