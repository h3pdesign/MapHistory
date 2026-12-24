import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
AST|0|frigate|HMS Astraea|Capt Schomberg|36|2|16||||yellow1|afloat
0 330 500 68; .5 430 460 70; 1 520 430 70; 2 566 410 60; 2.6 580 396 20; 3 580 384 340; 3.5 566 366 318; 4 540 340 303; 5 372 238 303; 5.4 344 214 300; 6 334 200 310; 6.5 330 170 353; 7 322 96 354
PHO|0|frigate|HMS Phoebe|Capt Hillyar|36|7|24||||yellow2|afloat
0 280 526 65; .5 370 484 65; 1 446 448 61; 1.8 458 436 40; 2 452 416 350; 2.5 440 392 330; 2.9 450 392 60; 3.2 490 400 90; 3.6 530 392 20; 4 528 366 313; 5 392 264 308; 5.4 372 244 320; 6 362 230 310; 6.5 350 200 345; 7 336 130 349
GAL|0|frigate|HMS Galatea|Capt Losack|36|16|46||mt2.7 zt2.4||yellow1|away
0 230 552 64; .5 318 510 65; 1 400 472 62; 2 408 462 50; 2.6 400 466 300; 3 384 462 270; 4 250 452 275; 5 130 440 275; 5.88 60 434 275; 7 60 434 275
RAC|0|brig|HMS Racehorse|Commander de Rippe|18|0|0||mt5.5||black|afloat
0 170 580 71; .5 240 556 73; 1 300 540 68; 2 340 516 58; 3 410 470 53; 4 500 396 347; 5 362 268 312; 5.35 332 246 330; 6 316 230 320; 7 310 222 320
REN|1|frigate|Renommée|Commodore Roquebert|40|||93|ft5.6 mt5.5 z5.7|5.9|yellow2|prize
0 620 300 249; .4 540 330 243; .75 440 390 220; 1.1 392 440 190; 1.35 384 486 120; 2 398 492 90; 2.6 416 476 60; 3 432 446 20; 3.4 440 420 345; 4 400 330 324; 4.6 320 252 317; 4.9 290 214 330; 5.05 292 204 60; 5.4 322 214 120; 6 338 222 130; 7 344 228 130
CLO|1|frigate|Clorinde|Capt Saint-Cricq|40|1|6||||yellow1|brest
0 670 280 252; .4 590 306 246; .75 490 360 237; 1.1 432 410 200; 1.35 424 462 150; 2 436 470 70; 2.6 456 460 50; 3 466 430 10; 3.4 452 400 341; 4 420 300 327; 4.6 330 214 314; 4.95 296 182 316; 5.3 290 172 320; 5.8 284 150 0; 6 290 126 13; 6.5 300 80 10; 6.88 306 34 7; 7 306 32 7
NER|1|frigate|Néréide|Capt Lemaresquier|40|25|32||mt2.6 f2.75||yellow1|given
0 720 260 253; .4 640 284 250; .75 548 324 246; 1.2 490 350 241; 2 462 372 210; 2.6 436 364 270; 3 424 350 290; 4 366 296 302; 5 246 238 286; 6 150 236 263; 6.88 60 262 254; 7 58 263 254`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  away:['So badly damaged that she steers for Mauritius','So schwer beschädigt, dass sie nach Mauritius abläuft'],
  prize:['Taken, becomes the British Java','Erobert, wird zur britischen Java'],
  given:['Reaches Tamatave and is given up there on 26 May','Erreicht Tamatave und wird dort am 26. Mai übergeben'],
  brest:['Escapes to Brest. Her captain is dismissed for deserting his commodore','Entkommt nach Brest. Ihr Kapitän wird entlassen, weil er seinen Kommodore im Stich ließ']
}

export default seaBattle({
  id:'tamatave',title:['Battle of Tamatave','Gefecht von Tamatave'],colours:['#a81f2d','#2459a8'],
  commands:['Schomberg','Roquebert'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['16:00',['Past each other','Aneinander vorbei'],['Roquebert has brought soldiers for Mauritius from France, only to find the island in British hands. Now he looks for food in Madagascar. Three frigates against three and a brig: off Foul Point the lines pass on opposite courses and fire at long range.','Roquebert hat Soldaten für Mauritius aus Frankreich gebracht und die Insel in britischer Hand gefunden. Nun sucht er auf Madagaskar Proviant. Drei Fregatten gegen drei und eine Brigg: Vor Foul Point ziehen die Linien auf Gegenkurs aneinander vorbei und feuern auf große Entfernung.']],
    ['17:00',['Becalmed','Windstille'],['The wind drops. Schomberg’s Astraea tries to turn and fails. The French keep a last breath of wind and use it: Renommée and Clorinde lie down behind the sterns of Galatea and Phoebe.','Der Wind schläft ein. Schombergs Astraea will wenden und schafft es nicht. Die Franzosen haben noch einen Hauch Wind und nutzen ihn: Renommée und Clorinde legen sich hinter die Hecks von Galatea und Phoebe.']],
    ['18:30',['Phoebe strikes back','Die Phoebe schlägt zurück'],['For two hours the two British frigates have been fired through from end to end, almost unable to answer. Then a light wind rises. Phoebe turns on Néréide and in half an hour silences her guns. Captain Lemaresquier is killed.','Zwei Stunden lang wurden die beiden britischen Fregatten der Länge nach durchschossen und konnten kaum antworten. Dann kommt leichter Wind auf. Die Phoebe wendet sich gegen die Néréide und bringt sie in einer halben Stunde zum Schweigen. Kapitän Lemaresquier fällt.']],
    ['19:00',['Galatea has had enough','Die Galatea kann nicht mehr'],['Renommée and Clorinde leave Galatea and come to help. Galatea has 62 dead and wounded. Losack steers west with a signal of distress and disappears into the dark.','Renommée und Clorinde lassen von der Galatea ab und kommen zu Hilfe. Die Galatea hat 62 Tote und Verwundete. Losack steuert mit einem Notsignal nach Westen und verschwindet in der Dunkelheit.']],
    ['20:30',['Lights in the dark','Lichter im Dunkeln'],['Schomberg gathers Astraea, Phoebe and Racehorse and follows the lights of the French, who are limping north-west towards the coast. Néréide leaves them for the land.','Schomberg sammelt Astraea, Phoebe und Racehorse und folgt den Lichtern der Franzosen, die nach Nordwesten zur Küste humpeln. Die Néréide trennt sich und hält aufs Land zu.']],
    ['21:50',['Roquebert turns round','Roquebert kehrt um'],['Clorinde loses a man overboard and stops. To cover her, Roquebert turns back alone, straight at Astraea. Soon he has enemies on both sides and Phoebe behind him.','Auf der Clorinde geht ein Mann über Bord, sie hält an. Um sie zu decken, kehrt Roquebert allein um, genau auf die Astraea zu. Bald hat er Gegner auf beiden Seiten und die Phoebe hinter sich.']],
    ['22:15',['The commodore is dead','Der Kommodore ist tot'],['After 25 minutes Roquebert is dead, the mainsail is on fire, and Renommée strikes. Saint-Cricq in Clorinde has watched from a distance and now makes off to the north.','Nach 25 Minuten ist Roquebert tot, das Großsegel brennt, und die Renommée ergibt sich. Saint-Cricq auf der Clorinde hat von fern zugesehen und macht sich nun nach Norden davon.']],
    [['21 May 02:00','21. Mai 02:00'],['Clorinde escapes','Die Clorinde entkommt'],['Schomberg gives up the chase. Five days later Néréide and the little town of Tamatave surrender. It is the last battle in the Indian Ocean in the Napoleonic Wars.','Schomberg gibt die Jagd auf. Fünf Tage später ergeben sich die Néréide und das Städtchen Tamatave. Es ist die letzte Seeschlacht der Napoleonischen Kriege im Indischen Ozean.']]
  ],
  ships,fates,grapples:[],fire:{REN:[5.85,6.3]},
  guns:`.1 .7 REN AST;.1 .7 AST REN;.2 .7 CLO PHO;.2 .7 PHO CLO;1.2 2.7 REN GAL;1.2 2.6 CLO PHO;1.4 2.4 GAL REN;1.6 2.9 NER PHO;1.6 2.95 PHO NER;2 2.9 CLO GAL;2.95 3.3 REN PHO;3 3.3 GAL CLO;5.05 5.85 REN AST;5.05 5.88 AST REN;5.2 5.88 PHO REN;5.25 5.88 RAC REN`,
  fights:[[1.2,2.8,412,470,['Raked from astern','Von hinten beschossen'],'GAL PHO REN CLO'],[1.7,2.95,446,384,['Phoebe against Néréide','Phoebe gegen Néréide'],'PHO NER'],[5,5.95,338,222,['Roquebert’s last fight','Roqueberts letzter Kampf'],'REN AST PHO RAC']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:8,wind:135,swell:140,moon:false,ensigns:['white','french'],nations:[0,1],approach:[-1,0],flight:[5.9,9],lanterns:true,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,19,299,.35,.6,.35],[1,7,293,.35,.4,.45],[1.6,-3,290,.35,.4,.45],[2,-9.5,287,.35,.4,.45],[3,-9.5,285,.35,.4,.45],[7,-9.5,240,.35,.6,.45]],
    shots:[[0,'REN',640,160,10],[1,'GAL',480,150,9],[2,'PHO',400,240,9],[3,'GAL',420,200,9],[4,'AST',520,120,9],[5,'REN',420,200,9],[6,'REN',400,120,9],[7,'CLO',520,150,9]],
    views:[[['Whole battle','Ganze Schlacht'],[420,340],4200,160,28],['AST'],['PHO'],['GAL'],['REN'],['CLO'],['NER']]
  },
  totals:[[['British','Briten'],['3 frigates and a brig','3 Fregatten und eine Brigg'],['25 killed and 86 wounded, no ship lost','25 Tote und 86 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['3 frigates','3 Fregatten'],['About 157 killed and wounded by French count, 1 frigate taken, 1 given up later','Nach französischer Zählung etwa 157 Tote und Verwundete, 1 Fregatte erobert, 1 später übergeben']]],
  notes:[
    ['Times and the course of the fight follow Clowes and the account in Wikipedia after James. No chart of the battle was found, so all courses are reconstructed. In the calm the ships hardly moved.','Zeiten und Ablauf folgen Clowes und der Darstellung in Wikipedia nach James. Ein Plan des Gefechts wurde nicht gefunden, alle Kurse sind rekonstruiert. In der Flaute bewegten sich die Schiffe kaum.'],
    ['British writers count 145 dead and wounded in Renommée and 130 in Néréide, much more than the French. Which masts and yards fell in the French ships is assumed.','Britische Autoren zählen auf der Renommée 145 und auf der Néréide 130 Tote und Verwundete, viel mehr als die Franzosen. Welche Masten und Rahen auf den französischen Schiffen fielen, ist angenommen.'],
    ['The night had almost no moon and is shown lighter than it was. 3D ships are typical of their rate, the colours of their sides are assumed.','Die Nacht war fast mondlos und ist heller gezeigt, als sie war. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Battle of Tamatave','https://en.wikipedia.org/wiki/Battle_of_Tamatave']]
})
