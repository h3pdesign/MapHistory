import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
CHI|0|schooner|Chippeway|Master’s Mate Campbell|1|||||6.92|black|chased
0 477 403 225; 1 471 409 225; 2 465 415 225; 3 457 420 225; 4 446 425 225; 4.6 433 428 225; 5 417 426 240; 5.5 373 422 270; 6 292 432 280; 6.6 225 457 265; 7 208 467 250
DET|0|corvette|Detroit|Capt Barclay|19||||mt4.85 zt5 ft5.15|5.85|yellow1|prize
0 500 380 225; 4 475 405 225; 4.6 470 407 232; 5 467 408 250; 6 459 410 255; 7 454 412 255
HUN|0|brig|General Hunter|Lieut Bignell|10|||||5.9|black|prize
0 521 359 225; 2 508 372 225; 2.6 504 370 225; 3 506 362 225; 4 501 364 225; 5 494 367 225; 6 486 369 225; 7 479 372 225
QCH|0|corvette|Queen Charlotte|Capt Finnis|17||||m5.05|5.85|yellow1|prize
0 542 338 225; 2 530 350 225; 2.4 506 346 225; 2.8 490 363 225; 3.1 489 379 225; 3.5 491 387 225; 4 489 391 225; 4.6 478 394 235; 5 471 398 245; 6 466 400 250; 7 458 402 250
LAD|0|schooner|Lady Prevost|Lieut Buchan|13|||||5.9|yellow1|prize
0 565 315 225; 1.6 555 325 225; 2.5 538 325 225; 3.3 512 320 225; 4 489 321 225; 5 458 328 225; 6 439 328 225; 7 430 328 225
LIT|0|schooner|Little Belt||3|||||6.92|black|chased
0 586 294 225; 1.8 575 305 225; 3 557 309 225; 4 538 311 225; 5 508 304 235; 5.5 444 295 270; 6 356 284 280; 6.6 260 281 285; 7 231 285 280
SCO|1|schooner|USS Scorpion|Sailing Master Champlin|2|2|0||||black|chaser
0 776 528 262; 1 593 500 250; 1.6 529 478 240; 2 501 466 225; 3 484 464 225; 4 475 471 225; 5 455 473 240; 5.5 400 452 280; 6 327 448 285; 6.6 257 464 270; 7 236 468 250
ARI|1|schooner|USS Ariel|Lieut Packet|4|1|3||||black|held
0 804 526 262; 1 622 501 250; 1.6 559 479 240; 2 528 465 225; 3 506 458 225; 4 497 462 225; 5 474 463 225; 6 455 459 225; 7 446 463 225
LAW|1|brig|USS Lawrence|Capt Perry|20|22|61||ft2.9 mt3.3||yellow1|flagship
0 827 509 262; 1 644 485 252; 1.6 562 448 250; 2 518 427 235; 3 504 425 225; 3.8 503 428 225; 4 506 428 225; 4.5 522 423 220; 5 542 417 215; 6 564 396 215; 7 569 382 215
CAL|1|brig|USS Caledonia|Lieut Turner|3|0|3||||black|held
0 859 496 262; 1 676 475 252; 1.6 603 441 248; 2 571 425 235; 3 542 412 225; 4 535 415 225; 4.6 520 416 225; 5 508 409 225; 6 493 407 225; 7 487 410 225
NIA|1|brig|USS Niagara|Capt Elliott|20|2|25||||yellow1|breaker
0 892 483 262; 1 710 464 252; 2 637 449 240; 3 605 458 232; 3.6 576 471 230; 4 558 478 232; 4.4 529 473 260; 4.7 491 451 300; 4.95 461 427 312; 5.15 438 403 300; 5.4 427 385 220; 5.8 432 386 210; 6 434 387 215; 7 427 391 220
SOM|1|schooner|USS Somers|Lieut Conklin|2|0|2||||black|held
0 924 471 262; 1 744 453 252; 2 668 435 240; 3 631 433 235; 4 591 420 225; 5 552 393 225; 6 524 381 225; 7 515 385 225
POR|1|schooner|USS Porcupine|Acting Master Serrat|1|0|0||||black|held
0 957 458 262; 1 776 440 252; 2 699 421 240; 3 661 420 235; 4 616 408 225; 5 571 379 225; 6 530 359 225; 7 518 362 225
TIG|1|schooner|USS Tigress|Sailing Master Almy|1|0|0||||black|held
0 989 445 262; 1 809 427 252; 2 731 407 240; 3 690 408 235; 4 641 397 225; 5 591 365 225; 6 541 339 225; 7 526 343 225
TRI|1|schooner|USS Trippe|Lieut Holdup|1|0|2||||black|chaser
0 1022 432 262; 1 842 415 252; 2 762 393 240; 3 720 395 235; 4 665 381 235; 4.6 614 351 250; 5 562 318 265; 5.5 490 302 285; 6 398 289 285; 6.6 300 286 285; 7 262 285 285
PER|1|boat|Perry’s boat~Perrys Boot|Capt Perry|||||||black|rowed
0 834 516 262; 1 651 492 252; 1.6 569 455 250; 2 525 434 235; 3 511 432 225; 3.8 510 435 225; 3.95 514 437 150; 4.1 530 451 140; 4.3 541 470 140; 4.42 538 480 200; 4.7 517 457 300; 4.95 500 437 300; 5.4 543 436 215; 6 569 407 215; 7 574 393 215`

const fates={
  chased:['Tries to escape, caught in the afternoon','Will fliehen, wird am Nachmittag eingeholt'],
  prize:['Taken','Erobert'],
  chaser:['Catches one of the two that flee','Holt eines der beiden fliehenden Schiffe ein'],
  held:['Stays with the fleet','Bleibt bei der Flotte'],
  flagship:['Gives up when Perry has left her, raises her flag again at the end','Ergibt sich, als Perry sie verlassen hat, setzt am Ende die Flagge wieder'],
  breaker:['Breaks the British line under Perry','Durchbricht unter Perry die britische Linie'],
  rowed:['Carries Perry to Niagara','Bringt Perry zur Niagara']
}

export default seaBattle({
  id:'erie',title:['Battle of Lake Erie','Schlacht auf dem Eriesee'],colours:['#a81f2d','#2459a8'],
  commands:['Barclay','Perry'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    ['10:00',['Two home-made fleets','Zwei selbst gezimmerte Flotten'],['Both squadrons were built in the forest on the shore, with guns dragged through the wilderness. Barclay must fight, because his army has nothing left to eat. He lies in a closed line. The light wind has just turned in Perry’s favour.','Beide Geschwader wurden im Wald am Ufer gebaut, die Kanonen durch die Wildnis geschleppt. Barclay muss kämpfen, denn sein Heer hat nichts mehr zu essen. Er liegt in geschlossener Linie. Der schwache Wind hat sich gerade zu Perrys Gunsten gedreht.']],
    ['11:45',['The first shot','Der erste Schuss'],['A long gun of Detroit opens fire at more than a mile. Perry’s blue flag says “Don’t give up the ship”, the last words of his friend Lawrence. His slow line hangs far apart.','Eine lange Kanone der Detroit eröffnet auf mehr als eine Meile das Feuer. Auf Perrys blauer Flagge steht „Don’t give up the ship“, die letzten Worte seines Freundes Lawrence. Seine langsame Linie hängt weit auseinander.']],
    ['12:30',['Lawrence alone','Die Lawrence allein'],['Lawrence has reached canister range and is hit by almost every British gun. Elliott in the equally strong Niagara stays back. Queen Charlotte sees that she cannot reach him, passes Hunter and turns on Lawrence too.','Die Lawrence ist auf Kartätschenweite heran und wird von fast allen britischen Kanonen getroffen. Elliott auf der gleich starken Niagara bleibt zurück. Die Queen Charlotte kann ihn nicht erreichen, überholt die Hunter und wendet sich ebenfalls gegen die Lawrence.']],
    ['13:30',['Two hours of slaughter','Zwei Stunden Gemetzel'],['Of a little over a hundred fit men in Lawrence more than eighty are hit. Balls go through the cabin where the wounded lie. On the British side the first and second officers of almost every ship have fallen.','Von gut hundert dienstfähigen Männern der Lawrence sind über achtzig getroffen. Kugeln schlagen durch den Raum, in dem die Verwundeten liegen. Bei den Briten sind auf fast allen Schiffen der erste und der zweite Offizier gefallen.']],
    ['14:30',['Perry changes ships','Perry wechselt das Schiff'],['The last gun of Lawrence is silent. Perry takes his flag, climbs into a boat with his young brother and four sailors and is rowed through the shot to the fresh Niagara. Behind him Lawrence gives up.','Die letzte Kanone der Lawrence schweigt. Perry nimmt seine Flagge, steigt mit seinem jungen Bruder und vier Matrosen in ein Boot und lässt sich durch das Feuer zur unversehrten Niagara rudern. Hinter ihm ergibt sich die Lawrence.']],
    ['14:45',['Through the line','Durch die Linie'],['Niagara sails right through the British line and fires both broadsides. Detroit and Queen Charlotte want to turn, run into each other and hang together, unable to defend themselves.','Die Niagara segelt mitten durch die britische Linie und feuert nach beiden Seiten. Detroit und Queen Charlotte wollen drehen, laufen ineinander und hängen wehrlos zusammen.']],
    ['15:00',['We have met the enemy','Wir haben den Feind getroffen'],['Four ships strike, two small ones try to escape. Perry writes on the back of an old letter: We have met the enemy and they are ours.','Vier Schiffe ergeben sich, zwei kleine wollen fliehen. Perry schreibt auf die Rückseite eines alten Briefs: Wir haben den Feind getroffen, und er ist unser.']],
    [['Afternoon','Nachmittag'],['A whole squadron','Ein ganzes Geschwader'],['Scorpion and Trippe bring back the last two. Never before has a complete British squadron been taken. The British have to leave Detroit and the west of Upper Canada.','Scorpion und Trippe holen die beiden letzten zurück. Nie zuvor wurde ein vollständiges britisches Geschwader erobert. Die Briten müssen Detroit und den Westen Oberkanadas räumen.']]
  ],
  ships,fates,grapples:[[4.85,6.2,'QCH','DET',11,-27,10]],
  guns:`.98 1.9 DET LAW;1.05 2 SCO DET;1.1 2 ARI CHI;1.1 2 CHI LAW;1.15 1.9 LAW DET;1.9 3.9 LAW DET;1.9 3.95 DET LAW;2 3.9 SCO CHI;2 3.8 CHI SCO;2 4.6 ARI DET;1.5 2.2 HUN CAL;1.5 4.2 CAL HUN;1.5 2.2 NIA QCH;3 3.95 QCH LAW;2.7 3.8 HUN CAL;1.6 4 SOM LAD;1.8 4 POR LIT;1.8 3.8 TIG LAD;2 3.6 LAD SOM;2 3.6 LIT TRI;4.75 5.8 NIA DET;4.85 5.8 NIA QCH;4.7 5.6 DET NIA;4.9 5.8 CAL DET;4.9 5.85 SOM LAD;6.3 6.85 SCO CHI;6.3 6.85 TRI LIT`,
  fights:[[1.9,4,490,430,['Lawrence alone','Die Lawrence allein'],'LAW DET QCH CHI'],[4.7,5.95,470,410,['Niagara breaks through','Die Niagara bricht durch'],'NIA DET QCH HUN']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:6,wind:135,swell:140,ensigns:['white','usa'],nations:[0,1],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,45,137,.3,.18,.3],[1,53,175,.3,.18,.3],[2,52,194,.3,.18,.4],[3,46,216,.3,.18,.5],[4,40,234,.3,.18,.5],[5,38,237,.3,.18,.5],[6,35,241,.3,.2,.45],[7,24,255,.3,.2,.35]],
    shots:[[0,'LAW',900,110,12],[1,'LAW',520,150,10],[2,'LAW',330,60,10],[3,'LAW',300,200,9],[4,'PER',210,140,11],[5,'NIA',330,30,11],[6,'DET',330,300,10],[7,'DET',600,250,11]],
    views:[[['Both lines','Beide Linien'],[560,440],3400,130,28],['LAW'],['NIA'],['DET'],['QCH'],['PER']]
  },
  totals:[
    [['British','Briten'],['2 ships, a brig, 2 schooners and a sloop','2 Vollschiffe, eine Brigg, 2 Schoner und eine Slup'],['41 killed and 94 wounded, all 6 taken','41 Tote und 94 Verwundete, alle 6 erobert']],
    [['Americans','Amerikaner'],['3 brigs, 5 schooners and a sloop','3 Briggs, 5 Schoner und eine Slup'],['27 killed and 96 wounded','27 Tote und 96 Verwundete']]
  ],
  notes:[
    ['Order of the lines, times and losses follow Roosevelt. He names a north-east wind, but also says that it came over the port side of the Americans. This fits only the south-east wind of other accounts, which is shown here. The places between the known moments are reconstructed.','Reihenfolge, Zeiten und Verluste folgen Roosevelt. Er nennt Nordostwind, schreibt aber auch, dass er bei den Amerikanern von Backbord kam. Das passt nur zum Südostwind anderer Berichte, der hier gezeigt ist. Die Orte zwischen den bekannten Momenten sind rekonstruiert.'],
    ['The losses of the single British ships are not known. The one-masted sloops Little Belt and Trippe are shown as schooners.','Die Verluste der einzelnen britischen Schiffe sind nicht bekannt. Die einmastigen Slups Little Belt und Trippe sind als Schoner gezeigt.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 1','https://archive.org/details/navalwarof1812or01roosiala'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
