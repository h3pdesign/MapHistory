import {seaBattle} from './build.js'
import ground from './lissa-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
AMP|0|frigate|HMS Amphion|Capt Hoste|32|15|47||||yellow1|afloat
0 640 420 275; 1 500 424 275; 2 405 424 272; 2.6 350 424 268; 2.85 335 440 200; 3.1 348 455 105; 3.5 395 450 86; 4 440 444 85; 5 500 440 88; 5.5 516 446 95; 6 520 452 92; 7 540 450 80; 8 580 440 80
ACT|0|frigate|HMS Active|Capt Gordon|38|4|24||||yellow1|afloat
0 653 419 275; 1 513 423 275; 2 418 423 272; 2.6 363 423 268; 2.83 350 437 200; 3.1 367 450 98; 3.5 416 444 84; 4 470 436 82; 5 545 424 80; 6 664 394 70; 6.6 766 350 72; 7 814 342 80; 7.5 818 344 90; 8 790 360 200
VOL|0|frigate|HMS Volage|Capt Hornby|22|13|33||||yellow1|afloat
0 666 418 275; 1 526 422 275; 2 431 422 272; 2.6 377 422 268; 2.8 367 434 195; 3.1 389 446 90; 3.5 440 438 82; 4 500 428 82; 5 575 420 84; 6 615 420 85; 7 640 424 85; 8 660 426 85
CER|0|frigate|HMS Cerberus|Capt Whitby|32|13|41||||yellow1|afloat
0 679 417 275; 1 539 421 275; 2 444 421 272; 2.6 391 421 268; 2.77 384 432 195; 3.1 411 442 88; 3.5 462 434 82; 4 525 422 82; 5 602 414 82; 6 642 408 72; 7 790 364 74; 8 750 390 230
FAV|1|frigate|Favorite|Capt La Marre La Meillerie · Commodore Dubourdieu|44|||over 150~über 150|||yellow1|burnt
0 620 90 205; 1 502 310 208; 2 424 400 222; 2.3 385 404 252; 2.6 335 406 250; 2.8 305 430 205; 3.1 289 484 180; 3.3 289 494 178; 8 289 494 178
FLO|1|frigate|Flore|Capt Péridier|44|||||5|yellow1|flore
0 645 75 205; 1 532 285 208; 2 462 380 218; 2.6 425 390 240; 2.95 362 398 245; 3.2 316 428 190; 3.45 332 468 100; 3.8 395 468 84; 4 425 464 85; 5 497 458 88; 5.3 530 450 65; 5.8 590 385 45; 7 800 250 60; 8 980 180 66
DAN|1|frigate|Danaé|Capt Villon|44||||||yellow1|away
0 740 110 212; 1 602 310 216; 2 512 392 240; 2.6 446 402 262; 2.9 430 390 330; 3.2 440 398 60; 3.5 466 414 80; 4 510 406 82; 5 585 398 80; 6 690 362 70; 7 870 284 66; 8 1060 215 66
BEL|2|frigate|Bellona|Capt Duodo|32|||70||6|yellow1|prize
0 668 60 205; 1 556 262 208; 2 490 362 218; 2.6 455 376 240; 3 400 388 252; 3.35 318 414 225; 3.65 318 452 130; 4 404 450 84; 5 468 450 82; 5.5 492 462 84; 6 496 466 84; 8 540 462 84
CRN|2|frigate|Corona|Capt Pasqualigo|44|||over 200~über 200||7|yellow1|prize
0 765 95 212; 1 628 292 216; 2 535 380 238; 2.6 474 396 262; 2.9 460 384 330; 3.2 470 395 60; 3.5 497 408 80; 4 538 401 82; 5 618 393 80; 6 712 366 70; 7 820 328 80; 7.5 826 330 90; 8 796 346 200
CRL|2|frigate|Carolina|Capt Baratovich|32||||||yellow1|away
0 790 80 212; 1 654 275 216; 2 562 364 235; 2.6 525 380 262; 3 520 372 40; 4 566 384 80; 5 652 372 78; 6 770 322 68; 7 930 250 66; 8 1100 190 66
PRA|2|brig|Principessa Augusta|Commander Bolognini|18||||||black|away
0 690 48 205; 1 580 245 208; 2 522 342 218; 3 446 374 240; 3.6 400 392 200; 4.2 404 402 60; 5 455 378 55; 6 610 310 62; 7 760 230 66; 8 910 160 66
PBO|2|brig|Principessa di Bologna|Commander Raggio|10||||||black|away
0 815 70 212; 1 682 258 216; 2 604 340 230; 2.8 585 350 60; 4 640 342 75; 5 720 318 72; 6 840 275 66; 7 990 210 66; 8 1140 150 66
LOD|2|schooner|Lodola|Commander Cotta|2||||||black|away
0 838 62 200; 1 740 235 195; 2 800 360 150; 3 880 440 165; 3.6 880 555 190; 4 866 592 210; 4.6 884 556 15; 5.5 920 460 25; 7 1040 290 50; 8 1160 200 60
EUG|2|schooner|Eugenia||6||||||black|away
0 860 54 212; 1 728 240 214; 2 640 326 230; 2.8 625 334 60; 4 685 322 75; 5 770 294 72; 6 885 248 66; 7 1030 186 66; 8 1170 126 66`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  burnt:['Runs on the rocks and is set on fire by her crew','Läuft auf die Felsen und wird von der eigenen Besatzung angezündet'],
  flore:['Strikes, but nobody takes possession of her. Slips away to Lesina (Hvar)','Streicht die Flagge, wird aber nicht besetzt. Stiehlt sich nach Lesina (Hvar) davon'],
  prize:['Taken into the Royal Navy','Erobert und in die Royal Navy übernommen'],
  away:['Escapes','Entkommt']
}

export default seaBattle({
  id:'lissa',title:['Battle of Lissa','Seeschlacht bei Lissa'],colours:['#a81f2d','#2459a8','#2c7a45'],
  commands:['Hoste','Dubourdieu'],
  plan:{height:720,drawn:true,coast:true},
  armies:[['British','Briten'],['French','Franzosen'],['Italian','Italiener']],
  phases:[
    ['06:00',['Two divisions before the wind','Zwei Divisionen vor dem Wind'],['Dubourdieu comes from Ancona with six frigates, small craft and about 500 soldiers to take the island of Lissa, today Vis. Hoste has four frigates, one of them small. He forms them in a tight line that sails west close along the northern coast.','Dubourdieu kommt mit sechs Fregatten, kleinen Fahrzeugen und rund 500 Soldaten aus Ancona, um die Insel Lissa zu erobern, heute Vis. Hoste hat vier Fregatten, eine davon klein. Er bildet eine enge Linie, die dicht an der Nordküste nach Westen segelt.']],
    ['08:50',['“Remember Nelson”','„Remember Nelson“'],['In a light wind it takes three hours until the enemy is in range. Hoste, who served under Nelson, hoists the signal “Remember Nelson”. The crews cheer.','Bei leichtem Wind dauert es drei Stunden, bis der Gegner in Schussweite ist. Hoste, der unter Nelson gedient hat, setzt das Signal „Remember Nelson“, denkt an Nelson. Die Besatzungen jubeln.']],
    ['09:10',['The boarders on the bow','Die Enterer am Bug'],['Dubourdieu wants to break the line in two places and take Amphion with his soldiers. As they crowd the bow of Favorite, a howitzer on Amphion fires 750 musket balls into them. Dubourdieu is killed, and with him almost every officer.','Dubourdieu will die Linie an zwei Stellen durchbrechen und die Amphion mit seinen Soldaten entern. Als sie sich am Bug der Favorite drängen, schießt eine Haubitze der Amphion 750 Musketenkugeln hinein. Dubourdieu fällt und mit ihm fast jeder Offizier.']],
    ['09:40',['Turned at the last moment','Im letzten Moment gewendet'],['Favorite tries to round the head of the line. Hoste lets his ships turn all together towards the shore and back to the east. Favorite, hardly under control, runs on the rocks of Lissa.','Die Favorite will um die Spitze der Linie herumlaufen. Hoste lässt alle Schiffe zugleich zur Küste hin wenden und zurück nach Osten laufen. Die kaum noch steuerbare Favorite läuft auf die Felsen von Lissa.']],
    ['10:15',['Fire from both sides','Feuer von beiden Seiten'],['Flore and Bellona pass behind the line and attack Amphion from the shore side. Danaé fires on little Volage, Corona on Cerberus. Both suffer badly until Active comes up from behind to help them.','Flore und Bellona laufen hinter der Linie durch und greifen die Amphion von der Landseite an. Die Danaé beschießt die kleine Volage, die Corona die Cerberus. Beide leiden schwer, bis ihnen die Active von hinten zu Hilfe kommt.']],
    ['11:20',['Flore strikes her flag','Die Flore streicht die Flagge'],['Flore surrenders to Amphion. But Bellona goes on raking Amphion, Hoste has no boat left to take possession, and turns on Bellona first.','Die Flore ergibt sich der Amphion. Doch die Bellona schießt weiter in deren Heck, Hoste hat kein heiles Boot für ein Prisenkommando und wendet sich erst gegen die Bellona.']],
    ['12:00',['Bellona surrenders','Die Bellona ergibt sich'],['Bellona strikes. The ships to windward turn away to the east, and Active and Cerberus follow. Flore has meanwhile quietly set sail again. Hoste protests for years that she was his.','Die Bellona streicht die Flagge. Die Schiffe an der Windseite drehen nach Osten ab, Active und Cerberus folgen. Die Flore hat inzwischen still wieder Segel gesetzt. Hoste besteht noch lange darauf, dass sie ihm gehört.']],
    ['15:00',['Corona overtaken','Die Corona eingeholt'],['Active catches Corona, the last of the fugitives, and forces her to surrender after a hard fight. Later fire breaks out on the prize and costs more lives.','Die Active holt die Corona ein, die letzte der Fliehenden, und zwingt sie nach hartem Kampf zur Aufgabe. Auf der Prise bricht später Feuer aus, das weitere Leben kostet.']],
    ['16:00',['Favorite blows up','Die Favorite explodiert'],['The crew of Favorite set her on fire and she blows up on the rocks. Two hundred of them march to the port and surrender to two British midshipmen. Lissa stays British, and the Adriatic with it.','Die Besatzung steckt die Favorite in Brand, sie explodiert auf den Felsen. Zweihundert Mann ziehen zum Hafen und ergeben sich dort zwei britischen Seekadetten. Lissa bleibt britisch und mit ihm die Adria.']]
  ],
  ships,fates,grapples:[],
  guns:`1.7 2.3 AMP FAV;1.8 2.6 ACT FAV;1.95 2.5 FAV AMP;1.8 2.6 VOL DAN;1.9 2.6 CER CRN;2 2.6 DAN VOL;2.1 2.6 CRN CER;2.1 2.6 FLO ACT;2.2 2.6 BEL ACT;2.4 2.75 AMP FLO
3.55 5 FLO AMP;3.6 4.95 AMP FLO;3.9 5.95 BEL AMP;5.05 5.95 AMP BEL;3.4 5.2 DAN VOL;3.4 5.2 VOL DAN;3.4 5.3 CRN CER;3.4 5.3 CER CRN;3.7 4.6 ACT FLO;4.5 5.7 ACT DAN;4.6 5.4 CRL CER;3.9 4.5 PRA AMP
6.4 7 ACT CRN;6.4 6.97 CRN ACT;6.7 7 CER CRN`,
  fire:{FAV:[7,7.85],CRN:[7.35,7.75]},blast:{FAV:7.88},
  fights:[[1.7,2.6,418,412,['The attack on Amphion','Der Angriff auf die Amphion'],'AMP ACT FAV FLO'],[3.5,5.95,470,452,['Amphion between two frigates','Die Amphion zwischen zwei Fregatten'],'AMP FLO BEL'],[3.4,5.6,550,410,['Volage and Cerberus','Volage und Cerberus'],'VOL CER ACT DAN CRN CRL'],[6.4,7,810,336,['The pursuit of Corona','Die Verfolgung der Corona'],'ACT CER CRN']],
  sea:{
    printed:0,keep:[[0,0,1200,720]],
    metres:10,wind:337,swell:335,ensigns:['white','french','italy'],nations:[0,1,1],approach:[-1,1.3],flight:[5.2,9],ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,3,94,.3,.6,.3],[1,29,126,.25,.6,.2],[2,32,131,.25,.6,.2],[3,37,139,.25,.6,.25],[4,41,150,.25,.65,.3],[5,44,170,.25,.7,.3],[6,44,184,.25,.7,.2],[7,27,235,.28,.7,.2],[8,16,249,.32,.7,.25]],
    shots:[[0,[690,250],3600,175,13],[1,'AMP',330,140,8],[2,'FAV',240,160,8],[3,'FAV',330,170,9],[4,'AMP',260,150,8],[5,'VOL',300,150,9],[6,'BEL',260,170,8],[7,'CRN',280,200,8],[8,'BEL',420,262,7]],
    views:[[['Whole battle','Ganze Schlacht'],[560,400],4200,170,24],['AMP'],['ACT'],['VOL'],['CER'],['FAV'],['BEL'],['CRN']]
  },
  totals:[[['British','Briten'],['4 frigates of 22 to 38 guns with 886 men','4 Fregatten mit 22 bis 38 Geschützen und 886 Mann'],['45 killed and 145 wounded, no ship lost','45 Tote und 145 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['3 frigates of 44 guns','3 Fregatten mit 44 Geschützen'],['Favorite wrecked and burnt, over 150 killed and wounded in her alone','Die Favorite gestrandet und verbrannt, allein auf ihr über 150 Tote und Verwundete']],
    [['Italian','Italiener'],['3 frigates and 4 small craft. With the French at least 2,500 men','3 Fregatten und 4 kleine Fahrzeuge. Mit den Franzosen mindestens 2.500 Mann'],['Corona and Bellona taken, over 270 killed and wounded in them','Corona und Bellona erobert, auf ihnen über 270 Tote und Verwundete']]],
  notes:[
    ['Order, times and who fought whom follow Clowes and Hoste’s letter printed there. Other accounts put Active at the head of the line instead of Amphion. All courses and the place where Favorite ran ashore are reconstructed; the accounts only say that the British sailed west within half a mile of the northern coast.','Reihenfolge, Zeiten und wer gegen wen kämpfte folgen Clowes und dem dort abgedruckten Brief Hostes. Andere Berichte setzen die Active statt der Amphion an die Spitze. Alle Kurse und die Stelle, an der die Favorite strandete, sind rekonstruiert; die Berichte sagen nur, dass die Briten keine halbe Meile vor der Nordküste nach Westen segelten.'],
    ['Losses of Flore, Danaé, Carolina and the small craft are not known.','Die Verluste von Flore, Danaé, Carolina und den kleinen Fahrzeugen sind nicht bekannt.'],
    ['The Italian ships came from Venice and flew the flag of Napoleon’s Kingdom of Italy. Its use at the stern here, the British white ensign and the colours of the ships’ sides are assumed. 3D ships are typical of their size.','Die italienischen Schiffe kamen aus Venedig und führten die Flagge des napoleonischen Königreichs Italien. Ihre Form am Heck, die weiße britische Flagge und die Farben der Bordwände sind angenommen. Die 3D-Schiffe sind typisch für ihre Größe.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Battle of Lissa (1811)','https://en.wikipedia.org/wiki/Battle_of_Lissa_(1811)']]
})
