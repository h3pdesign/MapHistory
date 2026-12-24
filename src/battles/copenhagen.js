import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. A ship of `line` begins at its station; `course` finds the way there and the time.
const ships=`
ELE|0|74|HMS Elephant|Capt Foley · Vice-Admiral Nelson|74|10|13||||yellow2|afloat
3.1 470 622 57; 7.15 470 622 57; 7.6 560 580 57; 7.9 660 562 80; 9 660 562 80
DFI|0|74|HMS Defiance|Capt Retalick · Rear-Admiral Graves|74|24|51||||yellow2|afloat
3.7 602 562 57; 7.3 602 562 57; 7.7 690 548 80; 9 690 548 80
EDG|0|74|HMS Edgar|Capt Murray|74|31|111||||yellow2|afloat
2.3 329 703 57; 7.4 329 703 57; 8.4 600 592 65; 9 880 520 80
MON|0|74|HMS Monarch|Capt Mosse|74|56|164||||yellow2|afloat
3.6 566 575 57; 7.1 566 575 57; 7.5 640 570 75; 8.2 800 540 80; 9 960 500 80
BLN|0|74|HMS Bellona|Capt Thompson|74|11|72||||yellow2|stuck
2.8 390 742 57; 7.8 390 742 57; 8.5 520 660 57; 9 640 600 60
GAN|0|74|HMS Ganges|Capt Fremantle|74|7|1||||yellow2|afloat
3.5 501 607 57; 7.1 501 607 57; 7.7 610 590 70; 8.3 790 566 80; 9 940 530 80
RUS|0|74|HMS Russell|Capt Cuming|74|0|6||||yellow2|stuck
2.95 358 768 57; 8.2 358 768 57; 9 520 676 57
AGA|0|64|HMS Agamemnon|Capt Fancourt|64|0|0||||yellow2|stuck
0 470 846 270; 1 470 846 270; 2 425 845 290; 2.2 407 832 320; 9 407 832 320
ARD|0|64|HMS Ardent|Capt Bertie|64|30|64||||yellow2|afloat
3.2 380 668 57; 7.3 380 668 57; 8.2 580 604 65; 9 850 545 80
POL|0|64|HMS Polyphemus|Capt Lawford|64|6|25||||yellow2|afloat
2.35 249 785 57; 7.5 249 785 57; 8.4 440 690 57; 9 610 620 57
GLA|0|54|HMS Glatton|Capt Bligh|54|18|37||mt5.4||yellow2|afloat
3.3 427 643 57; 7.1 427 643 57; 7.8 590 598 65; 8.4 760 575 80; 9 900 560 80
ISI|0|50|HMS Isis|Capt Walker|50|33|88||||yellow2|afloat
2.6 273 763 57; 7.4 273 763 57; 8.4 470 672 57; 9 660 588 65
DES|0|frigate|HMS Désirée|Capt Inman|40|0|4||||yellow1|stuck
2.55 212 778 327; 7.3 212 778 327; 7.8 330 762 57; 9 334 764 57
AMA|0|frigate|HMS Amazon|Capt Riou|38|14|23||||yellow1|afloat
3.5 664 545 57; 5.1 664 545 57; 5.7 760 570 98; 9 900 590 98
BLA|0|frigate|HMS Blanche|Capt Hamond|36|7|9||||yellow1|afloat
3.6 693 532 57; 5.05 693 532 57; 5.6 800 545 98; 9 930 570 98
ALC|0|frigate|HMS Alcmene|Capt Sutton|32|5|19||||yellow1|afloat
3.7 720 540 57; 5 720 540 57; 5.6 830 575 98; 9 870 570 98
ARR|0|brig|HMS Arrow|Capt Bolton|30||||||black|afloat
3.75 742 522 57; 5.1 742 522 57; 5.7 850 525 98; 9 960 550 98
DAR|0|brig|HMS Dart|Capt Devonshire|30|3|1||||black|afloat
3.8 768 512 57; 5.1 768 512 57; 5.7 870 505 98; 9 990 530 98
ZEP|0|brig|HMS Zephyr|Commander Upton|14||||||black|afloat
3.85 690 562 57; 5 690 562 57; 5.6 780 597 98; 9 820 600 98
OTT|0|brig|HMS Otter|Commander McKinley|14||||||black|afloat
3.9 720 566 57; 5 720 566 57; 5.6 810 612 98; 9 850 615 98
DIS|0|brig|HMS Discovery|Commander Conn|16||||||black|afloat
4.1 466 668 57; 9 466 668 57
EXP|0|brig|HMS Explosion|Commander Martin|8||||||black|afloat
4.15 488 656 57; 9 488 656 57
HEC|0|brig|HMS Hecla|Commander Hatherill|10||||||black|afloat
4.2 510 645 57; 9 510 645 57
SUL|0|brig|HMS Sulphur|Commander Whitter|10||||||black|afloat
4.25 532 635 57; 9 532 640 57
TER|0|brig|HMS Terror|Commander Rowley|10||||||black|afloat
4.3 554 626 57; 9 554 632 57
VOL|0|brig|HMS Volcano|Commander Watson|8||||||black|afloat
4.35 576 618 57; 9 576 640 57
ZEB|0|brig|HMS Zebra|Commander Clay|16||||||black|afloat
4.4 598 610 57; 9 598 645 57
JAM|0|frigate|HMS Jamaica|Capt Rose|26||||||yellow1|kept
0 760 862 270; 1.2 760 862 270; 3 420 862 275; 4 360 845 290; 9 360 845 290
LON|0|98|HMS London|Capt Domett · Admiral Parker|98||||||yellow2|reserve
0 1105 825 278; 2 1105 822 278; 6 1010 640 300; 9 980 600 280
STG|0|98|HMS St George|Capt Hardy|98||||||yellow2|reserve
0 1152 755 278; 2 1152 755 278; 6 1080 600 300; 9 1060 560 280
WAR|0|74|HMS Warrior|Capt Tyler|74||||||yellow2|reserve
0 1165 690 278; 2 1165 690 278; 6 1110 540 300; 9 1090 520 280
DEF|0|74|HMS Defence|Capt Paulet|74||||||yellow2|reserve
0 1010 672 278; 2 1010 672 278; 6 860 560 262; 7 800 530 262; 9 800 525 262
SAT|0|74|HMS Saturn|Capt Lambert|74||||||yellow2|reserve
0 1135 705 278; 2 1135 712 278; 6 1040 520 300; 9 1020 510 280
RAM|0|74|HMS Ramillies|Capt Dixon|74||||||yellow2|reserve
0 1045 632 278; 2 1045 632 278; 6 910 530 262; 7 840 500 262; 9 840 498 262
RAI|0|64|HMS Raisonnable|Capt Dilkes|64||||||yellow2|reserve
0 1100 735 278; 2 1100 735 278; 6 990 550 300; 9 1000 555 280
VET|0|64|HMS Veteran|Capt Dickson|64||||||yellow2|reserve
0 1057 757 278; 2 1057 757 278; 6 940 580 262; 7 900 550 262; 9 910 478 262
PRO|1|74|Prøvestenen|Capt Lassen|56|||||6.4|hulk|left
0 228 757 237; 9 228 757 237
WAG|1|64|Wagrien|Capt Risbrich|48|||||6.3|hulk|left
0 250 735 237; 9 250 735 237
REN|1|raft|Rendsborg|Lieut Egede|20|||||5.9|yellow1|shore
0 272 713 237; 4.6 272 713 237; 5.4 258 700 237; 9 258 700 237
NYB|1|raft|Nyborg|Lieut Rothe|20||||||yellow1|sunk
0 291 694 237; 5 291 694 237; 6.2 405 566 57; 7.4 520 480 57; 9 526 476 57
JYL|1|64|Jylland|Capt Branth|48|||||6.1|hulk|burnt
0 312 676 237; 9 312 676 237
SVA|1|raft|Sværdfisken|Lieut Sommerfeldt|20|||||5.7|black|burnt
0 334 656 237; 9 334 656 237
KRO|1|frigate|Kronborg|Lieut Hauch|22|||||5.75|hulk|burnt
0 352 643 237; 9 352 643 237
HAJ|1|raft|Hajen|Lieut Müller|20|||||5.8|black|burnt
0 372 628 237; 9 372 628 237
DAN|1|64|Dannebrog|Capt Bruun · Commodore Fischer|62|||||6.2|hulk|blown
0 415 604 237; 6.3 415 604 237; 7 480 545 200; 7.6 540 508 150; 8 566 494 120
ELV|1|brig|Elven|Lieut Holsten|6||||||black|away
0 424 580 237; 5.3 424 580 57; 6.4 520 480 57; 7 560 452 57; 9 560 452 57
GER|1|raft|Floating battery no. 1|Lieut Willemoes|24||||||hulk|away
0 438 592 237; 5.4 438 592 237; 6.6 500 510 57; 7.4 540 466 57; 9 540 466 57
AGG|1|raft|Aggershus|Lieut Fasting|20||||||hulk|sunk
0 452 569 237; 5.2 452 569 237; 6.2 436 552 57; 9 436 552 57
SJA|1|74|Sjælland|Capt Harboe|74|||||6.4|bare|shore
0 469 579 237; 9 469 579 237
CHA|1|50|Charlotte Amalie|Capt Kofoed|26|||||6.35|bare|burnt
0 494 567 237; 9 494 567 237
SOH|1|raft|Søhesten|Lieut Middelboe|18|||||6.3|black|burnt
0 518 556 237; 9 518 556 237
HOL|1|60|Holsten|Capt Arenfelt|60|||||6.6|yellow1|navy
0 545 546 237; 9 545 546 237
IND|1|64|Indfødsretten|Capt Thurah|64|||||6.5|hulk|burnt
0 576 534 237; 9 576 534 237
HJA|1|frigate|Hjælperen|Lieut Lillienskjold|20||||||black|away
0 609 515 237; 6 609 515 237; 6.7 640 460 330; 7.4 600 420 290; 9 600 420 290
ELF|1|70|Elephanten||70||||||hulk|harbour
0 573 440 237; 9 573 440 237
MAR|1|74|Mars||74||||||hulk|harbour
0 614 447 237; 9 614 447 237
DMK|1|74|Danmark||74||||||yellow1|harbour
0 645 428 237; 9 645 428 237
TRE|1|74|Trekroner||74||||||yellow1|harbour
0 685 433 237; 9 685 433 237
IRI|1|frigate|Iris||40||||||yellow1|harbour
0 722 440 237; 9 722 440 237
SAR|1|brig|Sarpen||18||||||black|harbour
0 748 452 237; 9 748 452 237
NID|1|brig|Nidelven||18||||||black|harbour
0 612 424 237; 9 612 424 237
FTK|1|fort|Trekroner battery~Batterie Trekroner||68||||||black|fort
0 637 490 65; 9 637 490 65
FLY|1|fort|Lynetten battery~Batterie Lynetten||||||||black|fort
0 523 452 40; 9 523 452 40`

const fates={
  afloat:['Stays afloat. Elephant and Defiance touch ground on the way out','Bleibt flott. Elephant und Defiance berühren beim Auslaufen den Grund'],
  stuck:['Runs aground on the Middle Ground, later freed','Läuft auf den Middelgrund auf, später wieder flott'],
  kept:['With six gun-brigs kept off by the current','Mit sechs Kanonenbriggs von der Strömung abgehalten'],
  reserve:['Parker’s division, not engaged','Parkers Abteilung, nicht im Gefecht'],
  left:['Abandoned by her crew, taken and burnt','Von der Besatzung verlassen, erobert und verbrannt'],
  shore:['Driven ashore, taken and burnt','Auf Grund getrieben, erobert und verbrannt'],
  sunk:['Leaves the line, but sinks','Verlässt die Linie, sinkt aber'],
  burnt:['Taken and burnt','Erobert und verbrannt'],
  blown:['Burns, drifts away and blows up','Brennt, treibt ab und explodiert'],
  away:['Escapes to the harbour','Entkommt in den Hafen'],
  navy:['Taken into the Royal Navy, the only prize kept','In die Royal Navy übernommen, als einzige Prise'],
  harbour:['Guards the harbour mouth, not taken','Schützt die Hafeneinfahrt, nicht erobert'],
  fort:['Never silenced','Wird nie zum Schweigen gebracht']
}

// How each Danish vessel was rigged, after Clowes, vol. 4, p. 431.
const none=['An old hull without masts. The pole for signals is assumed','Ein alter Rumpf ohne Masten. Der Signalmast ist angenommen'],rigs={
  PRO:['Once a three-decker, cut down and without masts. The pole for signals is assumed','Einst ein Dreidecker, abgeschnitten und ohne Masten. Der Signalmast ist angenommen'],
  WAG:none,JYL:none,KRO:none,IND:none,ELF:none,MAR:none,
  DAN:['An old two-decker, dismantled. The pole for signals is assumed','Ein alter, abgetakelter Zweidecker. Der Signalmast ist angenommen'],
  GER:['A raft-like battery without masts, shown as a flat hull','Eine floßartige Batterie ohne Masten, als flacher Rumpf dargestellt'],
  AGG:['A cavalry transport without masts','Ein Pferdetransporter ohne Masten'],
  REN:['A cavalry transport with masts','Ein Pferdetransporter mit Masten'],NYB:['A cavalry transport with masts','Ein Pferdetransporter mit Masten'],
  SVA:['A floating battery with masts','Eine schwimmende Batterie mit Masten'],HAJ:['A floating battery with masts','Eine schwimmende Batterie mit Masten'],SOH:['A floating battery with masts','Eine schwimmende Batterie mit Masten'],
  SJA:['Not rigged for sea, so only her lower masts are shown','Nicht aufgetakelt, daher nur mit Untermasten dargestellt'],
  CHA:['An old East Indiaman. Nothing is said about her masts, the lower ones are assumed','Ein alter Ostindienfahrer. Über die Masten ist nichts überliefert, die Untermasten sind angenommen'],
  HOL:['Fully rigged','Voll getakelt'],HJA:['Fully rigged','Voll getakelt'],ELV:['Fully rigged','Voll getakelt'],DMK:['Fully rigged','Voll getakelt'],TRE:['Fully rigged','Voll getakelt'],IRI:['Fully rigged','Voll getakelt'],SAR:['Fully rigged','Voll getakelt'],NID:['Fully rigged','Voll getakelt']
}

// The squadron anchors south-east of the Middle Ground, rounds its end and passes up the King’s Deep.
const line={EDG:0,POL:1,ISI:2,DES:3,BLN:4,RUS:5,ELE:6,ARD:7,GLA:8,GAN:9,MON:10,DFI:11,AMA:12,BLA:13,ALC:14,ARR:15,DAR:16,ZEP:17,OTT:18,DIS:19,EXP:20,HEC:21,SUL:22,TER:23,VOL:24,ZEB:25}
const track=[[1100,862],[330,862],[288,846],[258,812],[262,796],[304,767],[345,730],[405,688],[470,651],[549,621],[608,599],[694,577],[794,557]]
const codes=ships.trim().split(/\n(?=[A-Z]{3}\|)/).map(s=>s.slice(0,3))
const legs=track.slice(1).map(([x,y],i)=>Math.hypot(x-track[i][0],y-track[i][1]))
function onTrack(far){
  let i=0
  while(i<legs.length-1&&far>legs[i])far-=legs[i++]
  const [a,b]=track[i],[c,d]=track[i+1],k=far/legs[i]
  return [a+(c-a)*k,b+(d-b)*k,(Math.atan2(c-a,b-d)*180/Math.PI+360)%360]
}
function course(path,{i}){
  const place=line[codes[i]]
  if(place===undefined){
    if(codes[i]==='DAN')return 8
    return
  }
  const [,x,y]=path[0],from=752-place*27
  let to=770,least=Infinity
  for(let far=880;far<1500;far+=5){const [u,v]=onTrack(far),d=Math.hypot(u-x,v-y);if(d<least){least=d;to=far}}
  // All sail at one speed, one after the other, and then go to their stations.
  const start=1.3+place*.024,end=start+(to-12-from)/480,steps=Math.ceil((end-start)/.15),way=[[0,...onTrack(from)]]
  for(let k=0;k<=steps;k++)way.push([start+(end-start)*k/steps,...onTrack(from+(to-12-from)*k/steps)])
  path[0][0]=end+.14
  path.unshift(...way)
}

export default seaBattle({
  course,up:262,
  id:'copenhagen',title:['Battle of Copenhagen','Seeschlacht von Kopenhagen'],colours:['#a81f2d','#1f7a4d'],
  commands:['Parker · Nelson','Fischer'],
  plan:{height:875,sheet:'RUMSEY~8~1~317651~90086504'},
  armies:[['British','Briten'],['Danes and Norwegians','Dänen und Norweger']],
  phases:[
    ['08:00',['Behind the Middle Ground','Hinter dem Middelgrund'],['Nelson has brought twelve ships of the line round the shoal that lies off Copenhagen. In the night Captain Hardy has measured the water close to the Danish ships with a pole. Now the wind has gone to the south-east, just as Nelson needs it. North is to the right on this plan.','Nelson hat zwölf Linienschiffe um die Untiefe vor Kopenhagen herumgeführt. In der Nacht hat Kapitän Hardy das Wasser dicht vor den dänischen Schiffen mit einer Stange vermessen. Nun kommt der Wind aus Südost, wie Nelson ihn braucht. Norden ist auf diesem Plan rechts.']],
    ['09:30',['The squadron weighs','Das Geschwader geht ankerauf'],['Edgar leads. Fischer’s line of old ships, most of them without masts, floating batteries and transports lies moored along the bank in front of the city. Many of the men on board are volunteers who have never served at sea.','Die Edgar führt. Fischers Linie aus alten Schiffen, die meisten ohne Masten, schwimmenden Batterien und Transportern liegt vor der Stadt am Rand der Sandbank vertäut. Viele Männer an Bord sind Freiwillige, die nie zur See gefahren sind.']],
    ['10:05',['Three ships aground','Drei Schiffe sitzen fest'],['Prøvestenen opens fire. Agamemnon cannot get round the end of the shoal, and Bellona and Russell keep too far from the Danes and run aground. Nelson has lost a quarter of his line and steers Elephant past them on the other side.','Die Prøvestenen eröffnet das Feuer. Die Agamemnon kommt nicht um das Ende der Untiefe herum, Bellona und Russell halten zu viel Abstand von den Dänen und laufen auf. Nelson fehlt ein Viertel seiner Linie, und er steuert die Elephant auf der anderen Seite vorbei.']],
    ['10:45',['A cable apart','Eine Kabellänge entfernt'],['One ship after another anchors by the stern opposite the Danish line, about 200 metres off. Captain Riou takes the frigates against the Trekroner battery at the harbour mouth, a task that was meant for ships of the line.','Ein Schiff nach dem anderen ankert mit dem Heckanker gegenüber der dänischen Linie, etwa 200 Meter entfernt. Kapitän Riou führt die Fregatten gegen die Batterie Trekroner an der Hafeneinfahrt, eine Aufgabe, die Linienschiffen zugedacht war.']],
    ['11:30',['Everyone is firing','Alle feuern'],['The battle has become general. Dannebrog catches fire and Fischer moves his pennant to Holsten. The 17-year-old Willemoes fights Nelson’s flagship from a raft with 24 guns.','Die Schlacht ist allgemein geworden. Die Dannebrog gerät in Brand, und Fischer setzt seinen Stander auf der Holsten. Der 17-jährige Willemoes kämpft von einem Floß mit 24 Geschützen gegen Nelsons Flaggschiff.']],
    ['13:00',['The blind eye','Das blinde Auge'],['Parker, four miles away, hoists the signal to break off. Nelson puts the glass to his blind eye and keeps his own signal for close action flying. Only Riou’s frigates obey. As Amazon turns away, a shot kills him.','Parker, vier Seemeilen entfernt, setzt das Signal zum Abbruch. Nelson hält das Fernrohr an sein blindes Auge und lässt sein eigenes Signal zum Nahkampf wehen. Nur Rious Fregatten gehorchen. Als die Amazon abdreht, tötet ihn ein Geschoss.']],
    ['14:00',['The line falls silent','Die Linie verstummt'],['The southern half of the Danish line has stopped firing. Fresh men keep coming from the shore, and ships that have struck shoot again. Nelson writes to the Crown Prince “to the brothers of Englishmen, the brave Danes” and seals the letter with wax.','Die südliche Hälfte der dänischen Linie feuert nicht mehr. Vom Ufer kommen immer neue Männer, und Schiffe, die sich ergeben haben, schießen wieder. Nelson schreibt dem Kronprinzen „an die Brüder der Engländer, die tapferen Dänen“ und siegelt den Brief mit Wachs.']],
    ['15:00',['Flag of truce','Die Parlamentärflagge'],['The Crown Prince sends his adjutant Lindholm, and Trekroner, still almost undamaged, ceases fire. The British ships leave the channel at once. Elephant and Defiance run aground within reach of the battery.','Der Kronprinz schickt seinen Adjutanten Lindholm, und die noch fast unversehrte Batterie Trekroner stellt das Feuer ein. Die britischen Schiffe verlassen sofort die Fahrrinne. Elephant und Defiance laufen in Reichweite der Batterie auf.']],
    ['15:30',['Dannebrog explodes','Die Dannebrog explodiert'],['The burning flagship has drifted north and blows up with more than 200 men. Danish accounts put this an hour later.','Das brennende Flaggschiff ist nach Norden getrieben und fliegt mit über 200 Männern in die Luft. Dänische Berichte nennen eine Stunde später.']],
    [['Evening','Abends'],['A truce of 24 hours','Waffenruhe für 24 Stunden'],['Nelson negotiates ashore on the following days. On 9 April Denmark agrees to an armistice and leaves the League of Armed Neutrality in practice. All prizes but Holsten are burnt.','In den folgenden Tagen verhandelt Nelson an Land. Am 9. April willigt Dänemark in einen Waffenstillstand ein und verlässt den Bund der bewaffneten Neutralität praktisch. Alle Prisen außer der Holsten werden verbrannt.']]
  ],
  ships,fates,rigs,grapples:[],
  guns:`1.95 6.4 PRO POL;1.9 2.35 PRO EDG;2.35 6.4 POL PRO;2.6 6.3 ISI WAG;2.55 6.3 WAG ISI;2.55 6.4 DES PRO;2.6 4.5 PRO DES;2.35 6.1 EDG JYL;2.3 6.1 JYL EDG;2.35 4.6 REN EDG;2.4 5 NYB EDG;2.9 5.7 SVA EDG
3.2 5.75 ARD KRO;3.2 5.7 KRO ARD;3.25 5.75 HAJ ARD;4.4 5.6 ARD SVA;3.3 6.2 GLA DAN;3.25 5.9 DAN GLA;3.1 6 ELE DAN;3.1 5.4 GER ELE;3.6 5.3 ELE GER;3.1 5.2 AGG ELE;3.2 5.2 ELV GLA;3.1 5.8 DAN ELE
3.5 6.3 GAN SJA;3.45 6.35 SJA GAN;3.6 6.3 CHA GAN;3.6 6.3 MON HOL;3.6 6.55 HOL MON;3.65 6.2 SOH MON;5 6.3 GAN SOH;3.7 6.45 DFI IND;3.7 6.45 IND DFI;3.8 6 HJA DFI;3.75 6.9 FTK DFI;4.6 6.9 DFI FTK;4 6.8 FTK MON
3.7 5.15 AMA FTK;3.6 5.4 FTK AMA;3.75 5.05 BLA FTK;3.7 5.1 FTK BLA;3.85 5 ALC FTK;3.95 5.1 ARR TRE;3.9 5.1 TRE ARR;4 5.1 DAR TRE;3.9 5.2 DMK ALC;2.85 6 BLN JYL;3 5.6 RUS WAG`,
  fire:{DAN:[4,8]},blast:{DAN:8.02},sinking:{NYB:[7.2,7.8],AGG:[6,6.6]},
  fights:[[2.1,6.4,262,752,['Southern end','Südliches Ende'],'POL ISI DES EDG PRO WAG JYL'],[3.2,6.2,412,626,['Around Dannebrog','Um die Dannebrog'],'ELE GLA ARD DAN GER KRO HAJ'],
    [3.6,6.6,540,566,['Northern half','Nördliche Hälfte'],'GAN MON DFI SJA CHA SOH HOL IND'],[3.4,5.2,668,520,['Riou against Trekroner','Riou gegen Trekroner'],'AMA BLA ALC ARR DAR FTK']],
  sea:{
    printed:6,keep:[[0,0,600,350],[600,0,600,325],[0,350,430,120],[0,470,300,110],[0,580,190,295],[890,325,310,210],[430,350,95,90],[515,690,430,130],[590,440,150,48]],
    metres:6,wind:157,swell:170,anchored:true,ensigns:['blueEnsign','danish'],nations:[0,3],flags:{ELE:'blue',LON:'blue'},
    sky:[[0,20,118,.3,.4,.45],[1,30,134,.3,.4,.4],[2,34,144,.32,.45,.4],[4,39,170,.34,.45,.45],[5,38,198,.36,.45,.45],[7,28,232,.38,.45,.45],[8,25,239,.38,.45,.45],[9,4,276,.35,.35,.4]],
    shoals:[[[375,457],[450,390],[560,448],[640,475],[600,500],[500,540],[400,585],[330,640],[230,735],[150,810],[60,870],[0,870],[0,800],[100,700],[230,590],[355,475]],
      [[445,310],[470,330],[560,375],[640,410],[700,418],[740,360],[770,320],[870,312],[1000,305],[1110,290],[1195,245],[1195,70],[868,75],[780,92],[720,118],[690,148],[640,195],[545,232],[512,245]],
      [[352,780],[365,755],[400,725],[470,690],[540,662],[620,650],[720,650],[820,670],[920,700],[1000,740],[1045,785],[1045,825],[1000,843],[860,838],[700,830],[560,828],[450,815],[380,805]]],
    land:[{at:[[95,0],[868,0],[868,75],[780,92],[720,118],[690,148],[655,185],[640,195],[600,212],[545,232],[512,245],[505,280],[480,300],[432,312],[300,300],[270,290],[250,260],[220,235],[205,215],[150,205],[105,170],[125,110],[80,75],[30,25]],high:3},
      {at:[[0,265],[85,280],[92,212],[150,210],[190,255],[215,300],[300,338],[425,338],[450,385],[425,410],[420,440],[375,457],[355,475],[230,590],[100,700],[0,800]],high:3},
      {at:[[398,258],[425,234],[447,220],[470,234],[506,240],[497,268],[492,296],[443,306],[425,284]],low:2,high:11,slope:12,top:[.2,.24,.1],side:[.24,.25,.12]}],
    towns:[{at:[[155,120],[215,68],[262,90],[300,110],[352,135],[400,170],[438,212],[390,250],[402,296],[300,288],[280,250],[235,240],[208,212],[225,190],[180,155]],step:30,spires:[[235,157,95],[237,197,48],[265,140,42]]},
      {at:[[115,285],[128,225],[190,262],[213,302],[175,338],[130,320]],step:30,spires:[[178,322,90],[154,264,66]]}],
    shots:[[0,'ELE',420,330,8],[1,'EDG',420,300,8],[2,'EDG',420,300,8],[3,'ELE',330,295,9],[4,'DAN',330,300,10],[5,'AMA',330,275,9],[6,'MON',330,280,10],[7,'ELE',380,280,10],[8,'DAN',560,280,10],[9,[620,480],2100,262,14]],
    views:[[['Whole battle','Ganze Schlacht'],[450,610],3200,275,26],['ELE'],['EDG'],['MON'],['AMA'],['DAN'],['GER'],['PRO'],['FTK']]
  },
  totals:[[['British','Briten'],['Nelson: 12 ships of the line, 7 frigates and sloops, 7 bomb vessels, 2 fireships. Parker: 8 ships of the line in reserve','Nelson: 12 Linienschiffe, 7 Fregatten und Korvetten, 7 Bombenschiffe, 2 Brander. Parker: 8 Linienschiffe als Reserve'],['255 killed and 688 wounded in the returns, slight wounds not counted','255 Tote und 688 Verwundete nach den Listen, ohne Leichtverletzte']],
    [['Danes and Norwegians','Dänen und Norweger'],['18 ships and batteries in the line, 7 ships at the harbour mouth, the Trekroner battery','18 Schiffe und Batterien in der Linie, 7 Schiffe an der Hafeneinfahrt, die Batterie Trekroner'],['12 ships taken, 2 sunk, 1 blown up. Fischer estimated 1,600 to 1,800 killed and wounded','12 Schiffe erobert, 2 gesunken, 1 explodiert. Fischer schätzte 1.600 bis 1.800 Tote und Verwundete']]],
  notes:[
    ['North is to the right on the plan of 1852. It sets the fleets far apart so that all ships can be read; the moving ships lie about a cable from each other, as the accounts say.','Auf dem Plan von 1852 liegt Norden rechts. Er rückt die Flotten weit auseinander, damit alle Schiffe lesbar sind; die beweglichen Schiffe liegen etwa eine Kabellänge voneinander, wie die Berichte es sagen.'],
    ['The order of the Danish line and the fate of its ships follow Clowes, the commanders later Danish lists. When each ship fell silent is known only roughly. Courses are reconstructed. The six gun-brigs with Jamaica are not shown one by one.','Die Reihenfolge der dänischen Linie und das Schicksal ihrer Schiffe folgen Clowes, die Kommandanten späteren dänischen Listen. Wann jedes Schiff verstummte, ist nur grob bekannt. Die Kurse sind rekonstruiert. Die sechs Kanonenbriggs bei der Jamaica sind nicht einzeln gezeigt.'],
    ['Which Danish ships had masts follows the list in Clowes. Eight old hulls, one battery and one transport had none, others were fully rigged. The card of each ship says what is known. Twelve small gunboats at the harbour mouth are left out, and Iris, Sarpen and Nidelven have assumed places there.','Welche dänischen Schiffe Masten hatten, folgt der Liste bei Clowes. Acht alte Rümpfe, eine Batterie und ein Transporter hatten keine, andere waren voll getakelt. Die Karte jedes Schiffs nennt, was bekannt ist. Zwölf kleine Kanonenboote an der Hafeneinfahrt fehlen, und Iris, Sarpen und Nidelven haben dort angenommene Plätze.'],
    ['Danish losses per ship were never fully counted. The British figures come from the official returns.','Die dänischen Verluste je Schiff wurden nie vollständig gezählt. Die britischen Zahlen stammen aus den amtlichen Listen.'],
    ['The outline of the city, its citadel and the church towers stand where the plan has them. The houses are invented and only fill the walled town. Danish batteries and transports share one simple hull.','Umriss der Stadt, Zitadelle und Kirchtürme stehen, wo der Plan sie hat. Die Häuser sind erfunden und füllen nur die ummauerte Stadt. Dänische Batterien und Transporter haben denselben einfachen Rumpf.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['History of War: Danish ships','https://www.historyofwar.org/articles/lists_copenhagen_danes.html'],['Lex.dk: Slaget på Reden','https://lex.dk/Slaget_på_Reden']]
})
