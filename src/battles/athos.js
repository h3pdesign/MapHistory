import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
TVE|0|74|Tverdyi~Twerdyj|Vice-Admiral Senyavin|74||||||yellow2|afloat
0 1010 300 270; 1 850 262 270; 2 730 222 272; 2.6 640 198 290; 3 584 180 285; 3.5 540 190 215; 4 520 246 190; 4.5 500 300 210; 5 440 330 280; 6 330 300 300; 7 280 260 330; 7.88 240 230 320; 8 240 230 320
SKO|0|64|Skoryi~Skoryj||60||||||yellow1|afloat
0 1050 280 270; 1 890 240 270; 2 770 200 272; 3 634 176 270; 3.6 596 214 200; 4 576 262 200; 5 500 330 270; 6 390 330 295; 7 350 300 320; 7.88 320 280 320; 8 320 280 320
RET|0|64|Retvizan~Retwisan|Rear-Admiral Greig|64||||||yellow1|chase
0 1060 330 270; 1 910 290 270; 2 800 246 272; 3 670 210 275; 3.6 640 260 200; 4 616 310 210; 5 540 360 280; 6 430 370 300; 7 330 330 320; 7.88 220 190 315; 8 220 190 315
ELE|0|74|Sviataia Yelena~Swjataja Jelena||74||||||yellow2|chase
0 1100 310 270; 1 950 266 270; 2 840 224 272; 3 716 190 270; 3.6 680 236 220; 4 660 290 215; 5 580 366 280; 6 470 390 300; 7 370 356 320; 7.88 260 220 315; 8 260 220 315
RAF|0|80|Rafail~Rafail|Capt Lukin|80||||zt2.6||yellow2|afloat
0 960 420 270; 1 780 404 270; 1.5 700 396 270; 2 628 392 272; 2.3 576 390 285; 2.7 520 352 330; 3.2 500 292 340; 3.8 470 250 280; 5 390 270 280; 6 300 270 300; 7 240 230 330; 7.88 200 250 320; 8 200 250 320
SIL|0|74|Silnyi~Silnyj||74||||||yellow2|chase
0 1000 420 270; 1 820 416 270; 1.6 720 420 272; 2 650 418 300; 2.3 628 396 350; 3 622 350 354; 3.6 604 318 330; 4 560 320 285; 5 450 372 285; 6 350 350 305; 7 290 310 325; 7.88 180 160 315; 8 180 160 315
SEL|0|74|Selafail~Selafail||74||||||yellow1|captor
0 960 460 270; 1 790 460 270; 1.6 700 458 272; 2 650 456 300; 2.3 630 438 350; 3 624 392 354; 3.6 620 372 340; 4 598 376 290; 5 520 420 285; 6 440 430 300; 6.5 388 396 310; 6.9 356 366 320; 7.2 348 358 320; 7.88 330 350 320; 8 330 350 320
URI|0|84|Uriil~Uriil||84||||||yellow2|chase
0 1000 470 270; 1 838 474 270; 1.6 750 476 272; 2 692 470 290; 2.5 660 420 345; 3 650 372 350; 3.6 640 340 335; 4 612 336 290; 5 536 390 285; 6 460 400 300; 6.5 400 368 310; 7 350 330 320; 7.88 280 160 315; 8 280 160 315
MOS|0|74|Moshchnyi~Moschtschnyj||74||||||yellow1|afloat
0 960 510 270; 1 796 516 270; 1.6 706 514 272; 2 652 506 300; 2.3 632 484 350; 3 626 440 354; 3.6 618 418 340; 4 594 420 290; 5 510 470 285; 6 420 470 300; 7 370 430 320; 7.88 350 410 320; 8 350 410 320
YAR|0|74|Yaroslav~Jaroslaw||74||||||yellow2|afloat
0 1000 530 270; 1 844 538 270; 1.6 756 538 272; 2 690 534 285; 2.6 650 512 330; 3 652 480 10; 3.5 690 470 80; 4 720 500 140; 4.5 690 540 230; 5 610 536 280; 6 500 510 295; 7 420 470 320; 7.88 390 450 320; 8 390 450 320
MES|1|120|Messudieh~Mesudije|Admiral Seydi Ali|120||||mt3.4||red1|afloat2
0 610 432 0; 1 606 408 0; 2 602 378 0; 3 594 338 352; 3.5 570 316 310; 4 520 330 275; 5 390 330 285; 6 290 250 315; 7 210 130 330; 7.88 180 60 340; 8 180 60 340
SED|1|84|Sedd al-Bahr~Sedd ül-Bahr|Vice-Admiral|84|230|160||mt3.3 f3.8 z4.4|7|red1|taken
0 612 470 0; 1 608 446 0; 2 604 416 0; 3 598 374 355; 3.5 588 358 330; 4 562 368 285; 5 478 396 285; 6 400 380 305; 7 372 350 320; 7.88 344 366 320; 8 344 366 320
ANK|1|84|Anka-yi Bahri~Anka-i Bahri||84||||||yellow2|afloat2
0 614 508 0; 1 610 484 0; 2 606 454 0; 3 600 412 356; 3.5 588 396 330; 4 556 408 285; 5 450 420 290; 6 350 320 315; 7 270 180 330; 7.88 230 100 340; 8 230 100 340
BIS|1|84|Bisharet~Bischaret||84||||||red1|burnt
0 608 394 0; 1 604 370 0; 2 600 340 0; 3 584 298 345; 3.5 556 282 300; 4 500 290 275; 5 380 230 300; 6 280 180 310; 7 190 120 300; 7.6 112 84 295; 7.88 104 80 295; 8 104 80 295
KIL|1|84|Kilid-i Bahri~Kilid-i Bahri||84||||||yellow1|afloat2
0 606 356 0; 1 602 332 0; 2 598 302 0; 3 572 262 335; 3.5 536 254 285; 4 470 266 275; 5 350 190 310; 6 260 120 320; 7 200 50 340; 7.88 190 30 340; 8 190 30 340
GUL|1|74|Gülbang-i Nusret~Gülbang-i Nusret||74||||zt3.3||red1|afloat2
0 604 318 0; 1 600 294 0; 2 596 264 0; 2.8 580 234 340; 3.3 546 226 290; 4 440 240 275; 5 320 150 315; 6 240 80 330; 7 220 30 350; 7.88 214 24 350; 8 214 24 350
SAY|1|74|Sayyad-i Bahri~Sayyad-i Bahri||74||||||yellow2|afloat2
0 616 546 0; 1 612 522 0; 2 608 492 0; 3 604 452 0; 4 572 450 300; 5 470 450 295; 6 380 370 320; 7 310 220 335; 7.88 270 130 340; 8 270 130 340
JEB|1|74|Jebel-endaz~Dschebel-endas||74||||||red1|afloat2
0 618 584 0; 1 614 560 0; 2 610 530 0; 3 606 490 0; 4 588 486 310; 5 500 480 300; 6 420 400 325; 7 350 260 335; 7.88 310 160 340; 8 310 160 340
TEV|1|84|Tevfik-numa~Tewfik-numa||84||||||yellow1|afloat2
0 620 622 0; 1 616 598 0; 2 612 568 0; 3 608 528 0; 4 594 520 320; 5 530 510 305; 6 460 430 330; 7 390 290 335; 7.88 350 190 340; 8 350 190 340
TAU|1|84|Tavus-i Bahri~Tawus-i Bahri||84||||||yellow2|burnt2
0 622 660 0; 1 618 636 0; 2 614 606 0; 3 610 566 0; 4 600 552 330; 5 560 540 310; 6 500 460 330; 7 430 330 335; 7.88 400 230 340; 8 400 230 340
MSK|1|frigate|Meskeni Ghazi~Meskeni Gasi||50||||||yellow1|afloat2
0 556 330 0; 1 552 306 0; 2 546 270 350; 3 476 220 300; 4 380 190 290; 5 270 130 310; 6 180 90 320; 7 130 40 330; 7.88 120 30 330; 8 120 30 330
BED|1|frigate|Bedr-i Zafer~Bedr-i Safer||50||||||yellow1|afloat2
0 556 400 0; 1 552 376 0; 2 546 346 350; 3 490 306 300; 4 400 270 285; 5 290 200 305; 6 200 130 320; 7 150 60 330; 7.88 144 50 330; 8 144 50 330
FAK|1|frigate|Fakih-i Zafer~Fakih-i Safer||50||||||yellow1|afloat2
0 558 470 0; 1 554 446 0; 2 550 416 0; 3 520 386 320; 4 450 390 285; 5 330 390 290; 6 230 330 310; 7 150 220 325; 7.88 110 150 330; 8 110 150 330
NES|1|frigate|Nessim~Nesim||50||||||red1|burnt
0 560 540 0; 1 556 516 0; 2 552 486 0; 3 534 446 330; 4 470 450 285; 5 350 460 290; 6 250 400 310; 7 130 190 320; 7.6 92 122 310; 7.88 84 118 310; 8 84 118 310
ISK|1|frigate|Iskenderiye~Iskenderije||44||||||yellow2|afloat2
0 562 610 0; 1 558 586 0; 2 554 556 0; 3 546 514 340; 4 500 500 295; 5 400 520 290; 6 290 460 310; 7 200 330 325; 7.88 160 240 330; 8 160 240 330
MET|1|brig|Metelin~Metelin||32||||||black|burnt
0 510 430 0; 1 506 406 0; 2 500 376 350; 3 440 350 300; 4 340 350 280; 5 230 270 300; 6 150 200 310; 7 90 170 320; 7.6 66 158 310; 7.88 60 156 310; 8 60 156 310
RAH|1|brig|Rehber-i Alem~Rehber-i Alem||28||||||black|afloat2
0 512 560 0; 1 508 536 0; 2 504 506 350; 3 470 470 310; 4 390 480 280; 5 270 500 290; 6 170 440 310; 7 90 340 325; 7.88 60 270 330; 8 60 270 330`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  chase:['Pursues the stragglers with Greig','Verfolgt mit Greig die Nachzügler'],
  captor:['Takes Sedd al-Bahr that night','Erobert in der Nacht die Sedd ül-Bahr'],
  taken:['Taken in the night','In der Nacht erobert'],
  burnt:['Run ashore and burnt by her crew on 3 July','Am 3. Juli von der Besatzung auf Strand gesetzt und verbrannt'],
  burnt2:['Escapes. One more ship of the line, name unknown, is burnt days later','Entkommt. Ein weiteres Linienschiff, Name unbekannt, wird Tage später verbrannt'],
  afloat2:['Escapes to the north','Entkommt nach Norden']
}

export default seaBattle({
  id:'athos',title:['Battle of Athos','Seeschlacht am Athos'],colours:['#2a4f9c','#a8262b'],
  commands:['Senyavin','Seydi Ali'],
  plan:{height:860,drawn:true},
  armies:[['Russians','Russen'],['Ottomans','Osmanen']],
  phases:[
    ['05:15',['Sails west of Lemnos','Segel westlich von Lemnos'],['Senyavin has blockaded the Dardanelles for months. Now the Ottoman fleet has come out, and he has got between it and the strait. At dawn he sees it off Lemnos: ten ships of the line and ten smaller vessels. He has ten ships of the line and the wind.','Senjawin blockiert seit Monaten die Dardanellen. Nun ist die osmanische Flotte ausgelaufen, und er hat sich zwischen sie und die Meerenge geschoben. Im Morgengrauen sieht er sie bei Lemnos: zehn Linienschiffe und zehn kleinere. Er hat zehn Linienschiffe und den Wind.']],
    ['07:45',['Two against each flagship','Zwei gegen jedes Flaggschiff'],['The Ottoman crews fight stubbornly as long as their admirals hold out. So Senyavin sends two ships against each of the three flagships. They come down in silence and may only fire at grapeshot range.','Die osmanischen Besatzungen kämpfen zäh, solange ihre Admirale standhalten. Also schickt Senjawin gegen jedes der drei Flaggschiffe zwei Schiffe. Sie laufen schweigend an und dürfen erst auf Kartätschenweite feuern.']],
    ['09:00',['Rafail goes through the line','Die Rafail durchbricht die Linie'],['Rafail’s sails are shot to pieces. She can no longer steer and slides through the line between the flagships Messudieh and Sedd al-Bahr, firing on both sides. Captain Lukin is killed. The other pairs take up their places.','Der Rafail sind die Segel zerschossen. Sie lässt sich nicht mehr steuern und gleitet zwischen den Flaggschiffen Mesudije und Sedd ül-Bahr durch die Linie, nach beiden Seiten feuernd. Kapitän Lukin fällt. Die anderen Paare nehmen ihre Plätze ein.']],
    ['09:30',['Senyavin blocks the way','Senjawin versperrt den Weg'],['With four ships Senyavin sails to the head of the line, crosses in front of the leading ship and stops all those behind. Then he turns to help Rafail.','Mit vier Schiffen läuft Senjawin zur Spitze der Linie, kreuzt vor dem ersten Schiff und hält so alle dahinter auf. Dann dreht er bei, um der Rafail zu helfen.']],
    ['10:00',['The flagship turns away','Das Flaggschiff dreht ab'],['Messudieh leaves the line and runs before the wind. The others follow her. Yaroslav’s rigging is cut to pieces and she drifts out of the fight.','Die Mesudije verlässt die Linie und läuft vor dem Wind davon. Die anderen folgen ihr. Der Jaroslaw ist die Takelage zerschossen, sie treibt aus dem Gefecht.']],
    ['11:00',['A crowd in flight','Ein fliehender Haufen'],['The Ottoman order has dissolved. The ships make for Mount Athos. Sedd al-Bahr, almost without masts, falls behind.','Die osmanische Ordnung hat sich aufgelöst. Die Schiffe halten auf den Berg Athos zu. Die Sedd ül-Bahr, fast ohne Masten, bleibt zurück.']],
    ['13:00',['The wind drops','Der Wind schläft ein'],['Both fleets lie scattered in a calm and cease fire. When a breeze comes up from the west, it helps the Ottomans to get away to the north.','Beide Flotten liegen verstreut in der Flaute, das Feuer verstummt. Als eine Brise aus Westen aufkommt, hilft sie den Osmanen, nach Norden zu entkommen.']],
    ['23:00',['Sedd al-Bahr is taken','Die Sedd ül-Bahr wird erobert'],['Selafail and Uriil have cut off the crippled flagship. She surrenders to Selafail in the night, with 230 dead and 160 wounded on board.','Selafail und Uriil haben dem lahmen Flaggschiff den Weg abgeschnitten. In der Nacht ergibt es sich der Selafail, mit 230 Toten und 160 Verwundeten an Bord.']],
    ['3 July~3. Juli'.split('~'),['Burning ships behind Athos','Brennende Schiffe hinter dem Athos'],['Greig drives a ship of the line, a frigate and a sloop into the gulf west of Athos. Their crews run them ashore and set them alight. Senyavin has to go back and save Tenedos. The peace of Tilsit soon takes away what he has won.','Greig treibt ein Linienschiff, eine Fregatte und eine Korvette in den Golf westlich des Athos. Die Besatzungen setzen sie auf Strand und zünden sie an. Senjawin muss umkehren und Tenedos retten. Der Friede von Tilsit nimmt ihm bald, was er gewonnen hat.']]
  ],
  ships,fates,grapples:[],
  guns:`1.6 2.6 RAF MES;1.5 2.7 MES RAF;1.9 2.6 RAF SED;1.9 3.9 SIL MES;1.8 3.8 MES SIL;1.8 4.2 SEL SED;1.8 4.1 SED SEL;1.8 3.9 MOS ANK;1.8 3.9 ANK MOS;2 3.3 YAR ANK;2.4 3.4 SAY YAR;2.3 3.6 URI MES;2.5 3.6 URI SED;2.6 3.6 TVE GUL;2.6 3.4 GUL TVE;2.8 3.8 SKO GUL;2.9 4 RET KIL;2.8 3.9 KIL RET;3 4 ELE BIS;3 4 BIS ELE;2.4 3.2 BED RAF;3.5 4.6 TVE BIS;4 5 SIL MES;4 5 MES SIL;4.1 5.4 URI ANK;4.2 5.2 TVE SED;4.2 5.6 SEL SAY;4.4 5.4 SAY SEL;4.4 5.6 RAF FAK;4.4 5.6 MOS JEB;4.5 5.5 JEB MOS;6.7 6.98 SEL SED`,
  fire:{BIS:[7.65,9],NES:[7.65,9],MET:[7.65,9]},
  fights:[[1.6,4,612,395,['Two against each flagship','Zwei gegen jedes Flaggschiff'],'RAF SIL SEL URI MOS YAR MES SED ANK'],[2.6,4,580,235,['The head of the line','Die Spitze der Linie'],'TVE SKO RET ELE GUL KIL BIS'],[6.6,7.2,370,360,['Sedd al-Bahr cut off','Die Sedd ül-Bahr abgeschnitten'],'SED SEL URI'],[7.6,8,95,115,['Ships on fire','Brennende Schiffe'],'BIS NES MET']],
  sea:{
    printed:0,keep:[[0,0,1200,860]],
    metres:10,wind:95,swell:80,moon:false,ensigns:['russian','ottoman'],jack:'russian',nations:[0,1],flags:{TVE:'russian',RET:'russian'},approach:[-1,1.7],flight:[3.8,9],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,7,64,.2,.7,.7],[1,34,87,.2,.7,.4],[2,46,98,.2,.7,.4],[3,52,104,.2,.7,.4],[4,59,114,.2,.6,.4],[5,68,137,.2,.5,.4],[6,60,240,.2,.25,.5],[7,-14,344,.25,.5,.5],[8,48,100,.2,.6,.4]],
    shots:[[0,'TVE',520,290,10],[1,'RAF',420,280,9],[2,'RAF',420,330,9],[3,'TVE',420,200,9],[4,'MES',420,40,9],[5,'SED',420,300,9],[6,'SED',900,320,12],[7,'SED',360,40,9],[8,'BIS',620,300,9]],
    views:[[['Whole battle','Ganze Schlacht'],[600,410],4800,320,28],['TVE'],['RAF'],['SEL'],['MES'],['SED'],['BIS']]
  },
  totals:[[['Russians','Russen'],['10 ships of the line','10 Linienschiffe'],['About 80 killed and 170 to 190 wounded, no ship lost','Etwa 80 Tote und 170 bis 190 Verwundete, kein Schiff verloren']],
    [['Ottomans','Osmanen'],['10 ships of the line, 5 frigates and 5 smaller ships','10 Linienschiffe, 5 Fregatten und 5 kleinere Schiffe'],['3 ships of the line, 3 or 4 frigates and 1 or 2 sloops lost, more than 1,000 killed and wounded, 774 prisoners','3 Linienschiffe, 3 oder 4 Fregatten und 1 oder 2 Korvetten verloren, über 1.000 Tote und Verwundete, 774 Gefangene']]],
  notes:[
    ['The plan of attack, the pairs, the break-through of Rafail and the capture of Sedd al-Bahr follow Russian accounts. No Ottoman account was at hand. The sources do not name the third flagship and do not agree on every time; Anka-yi Bahri is an assumption.','Angriffsplan, Paare, Durchbruch der Rafail und Eroberung der Sedd ül-Bahr folgen russischen Berichten. Ein osmanischer Bericht lag nicht vor. Das dritte Flaggschiff nennen die Quellen nicht, und nicht alle Uhrzeiten stimmen überein; Anka-i Bahri ist eine Annahme.'],
    ['The order of the other Ottoman ships, their courses and the spelling of their names are uncertain. Three small ships are left out. The ships burnt on 3 July lay many miles further west behind the mountain; they are moved to the edge of this map, without the coast.','Die Reihenfolge der übrigen osmanischen Schiffe, ihre Kurse und die Schreibweise der Namen sind unsicher. Drei kleine Schiffe fehlen. Die am 3. Juli verbrannten Schiffe lagen viele Meilen weiter westlich hinter dem Berg; sie sind an den Rand dieser Karte gerückt, ohne Küste.'],
    ['Losses per ship are only known for Sedd al-Bahr. 3D ships are typical of their rate, the colours of the ships’ sides and the falling masts are assumed. The dates are those of the modern calendar.','Verluste je Schiff sind nur für die Sedd ül-Bahr bekannt. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände und die fallenden Masten sind angenommen. Die Daten folgen dem heutigen Kalender.']
  ],
  links:[['RusNavy: Senyavin','https://rusnavy.com/history/b-senjavin.htm'],['The defeat of the Turkish fleet off Athos','https://orlova-center.ru/en/theatre/razgrom-tureckogo-flota-v-afonskom-srazhenii-afonskoe-morskoe-srazhenie/'],['Ship lists','https://en.wikipedia.org/wiki/Battle_of_Athos_order_of_battle']]
})
