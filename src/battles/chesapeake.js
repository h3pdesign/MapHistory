import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
SHA|0|frigate|HMS Shannon|Capt Broke|52|33|50||||yellow1|halifax
0 560 320 130; 1 610 352 132; 2 660 388 133; 3 690 412 133; 4 715 432 134; 5 728 442 135; 6 740 452 135; 7 900 420 60
CHE|1|frigate|USS Chesapeake|Capt Lawrence|50|61|85|||5.9|yellow2|prize
0 90 290 92; 1 430 322 92; 1.5 560 335 100; 1.8 612 366 128; 2 646 389 133; 2.4 665 405 133; 2.75 680 417 133; 3 690 426 145; 3.3 698 434 193; 3.6 704 436 209; 4 713 438 210; 5 726 447 209; 6 738 457 207; 7 887 434 60`

const fates={
  halifax:['Brings her prize into Halifax','Bringt ihre Prise nach Halifax'],
  prize:['Taken, broken up in 1819. Her timbers became a mill in Hampshire','Erobert, 1819 abgewrackt. Aus ihrem Holz entstand eine Mühle in Hampshire']
}

export default seaBattle({
  id:'chesapeake',title:['Shannon against Chesapeake','Shannon gegen Chesapeake'],colours:['#a81f2d','#2459a8'],
  commands:['Broke','Lawrence'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['Americans','Amerikaner']],
  phases:[
    ['17:00',['Out of Boston','Aus Boston heraus'],['Broke has blockaded Boston for weeks and trained his gunners for seven years. He wants a duel, ship against ship. Lawrence comes out with a white flag at the mast: Free Trade and Sailors’ Rights. Boats full of spectators follow him.','Broke blockiert seit Wochen Boston und übt seit sieben Jahren mit seinen Kanonieren. Er will das Duell, Schiff gegen Schiff. Lawrence läuft aus, am Mast eine weiße Flagge: Freihandel und Rechte der Seeleute. Boote voller Zuschauer folgen ihm.']],
    ['17:40',['No tricks','Keine Kniffe'],['Shannon lies almost still and waits. Chesapeake could cross behind her stern and rake her. Lawrence does not. He comes straight up beside her.','Die Shannon liegt fast still und wartet. Die Chesapeake könnte hinter ihrem Heck kreuzen und sie der Länge nach beschießen. Lawrence tut es nicht. Er kommt gerade an ihre Seite.']],
    ['17:50',['Fifty yards','Fünfzig Meter'],['Broke has told his men to fire when the guns bear and to aim at the gun ports. The first shot falls as the bow of Chesapeake passes. Gun after gun follows. Lawrence is hit, the men at the wheel are killed.','Broke hat befohlen, erst zu feuern, wenn das Ziel genau vor dem Rohr liegt, und auf die Geschützpforten zu halten. Der erste Schuss fällt, als der Bug der Chesapeake vorbeizieht. Kanone um Kanone folgt. Lawrence wird getroffen, die Männer am Steuer fallen.']],
    ['17:56',['Out of control','Außer Kontrolle'],['With her headsails cut loose Chesapeake turns into the wind and shows her stern. Shannon fires along her decks. A chest of cartridges explodes.','Mit zerschossenen Vorsegeln dreht die Chesapeake in den Wind und zeigt ihr Heck. Die Shannon feuert der Länge nach durch ihre Decks. Eine Kiste mit Patronen explodiert.']],
    ['18:00',['Foul of each other','Ineinander verkeilt'],['Chesapeake drifts backwards against Shannon and hangs there. Lawrence is carried below, mortally wounded. Don’t give up the ship, he says.','Die Chesapeake treibt rückwärts gegen die Shannon und bleibt hängen. Lawrence wird tödlich verwundet unter Deck getragen. Gebt das Schiff nicht auf, sagt er.']],
    ['18:02',['Broke boards','Broke entert'],['Broke climbs over the rail himself, with twenty men behind him. The upper deck is almost empty. On the forecastle a few Americans fight to the last man, and Broke gets a sabre cut through the skull.','Broke steigt selbst über die Reling, zwanzig Mann hinter ihm. Das Oberdeck ist fast leer. Auf dem Vorschiff kämpfen einige Amerikaner bis zum letzten Mann, Broke trifft ein Säbelhieb in den Schädel.']],
    ['18:05',['Fifteen minutes','Fünfzehn Minuten'],['The flag of Chesapeake comes down. In a quarter of an hour 230 men have been killed or wounded, more than in many a battle between fleets.','Die Flagge der Chesapeake sinkt. In einer Viertelstunde sind 230 Männer gefallen oder verwundet worden, mehr als in mancher Schlacht ganzer Flotten.']],
    ['19:00',['Course for Halifax','Kurs auf Halifax'],['Shannon takes her prize to Halifax. Lawrence dies on the way and is buried with full honours by his enemies. Broke survives, but never goes to sea again.','Die Shannon bringt ihre Prise nach Halifax. Lawrence stirbt unterwegs und wird von seinen Gegnern mit allen Ehren begraben. Broke überlebt, fährt aber nie wieder zur See.']]
  ],
  ships,fates,grapples:[[3.95,6.2,'CHE','SHA',27,11,74]],
  guns:`1.98 3.95 SHA CHE;2.05 3.1 CHE SHA`,
  fights:[[1.95,6,700,420,['Shannon against Chesapeake','Shannon gegen Chesapeake'],'SHA CHE']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:5,wind:260,swell:250,ensigns:['blueEnsign','usa'],nations:[0,1],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,25,278,.3,.45,.25],[1,19,284,.3,.45,.25],[2,16,285,.3,.45,.35],[4,14,287,.3,.45,.4],[6,13,288,.3,.45,.35],[7,4,297,.4,.45,.3]],
    shots:[[0,'SHA',650,110,11],[1,'SHA',450,200,10],[2,'SHA',220,30,9],[3,'CHE',220,60,9],[4,'CHE',190,150,10],[5,'CHE',170,300,12],[6,'CHE',220,30,10],[7,'SHA',370,140,9]],
    views:[[['Whole battle','Ganze Schlacht'],[560,370],3800,190,28],['SHA'],['CHE']]
  },
  totals:[
    [['British','Briten'],['1 frigate with 330 men','1 Fregatte mit 330 Mann'],['33 killed and 50 wounded','33 Tote und 50 Verwundete']],
    [['Americans','Amerikaner'],['1 frigate with 379 men','1 Fregatte mit 379 Mann'],['61 killed and 85 wounded, the ship taken','61 Tote und 85 Verwundete, das Schiff erobert']]
  ],
  notes:[
    ['Times, positions of the ships and losses follow Roosevelt. The wind is taken as westerly, because Chesapeake came down with it from Boston. The courses are reconstructed and the run out of Boston is left out.','Zeiten, Stellung der Schiffe und Verluste folgen Roosevelt. Der Wind ist als westlich angenommen, weil die Chesapeake mit ihm aus Boston kam. Die Kurse sind rekonstruiert, die Fahrt aus Boston fehlt.'],
    ['“Don’t give up the ship” was sewn on the flag that Perry flew on Lake Erie three months later.','„Don’t give up the ship“ stand drei Monate später auf Perrys Flagge auf dem Eriesee.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Roosevelt, The Naval War of 1812, part 1','https://archive.org/details/navalwarof1812or01roosiala'],['Clowes, The Royal Navy, vol. 6','https://archive.org/details/royalnavyhistory06clowuoft']]
})
