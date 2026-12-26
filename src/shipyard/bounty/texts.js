import {words} from '../words.js'
import {spars} from './plan.js'

/** Words of the page on Bligh's Bounty, always as [English, German]. */
export const proofs={
  plan:['On the original draughts of 1787 and 1790','In den Originalrissen von 1787 und 1790'],
  record:['Written in Bligh’s book or in a museum’s record','In Blighs Buch oder in einem Museumseintrag genannt'],
  derived:['Worked out from the draughts','Aus den Rissen erschlossen'],
  typical:['Usual for the time, not recorded','Zeitüblich, nicht belegt']
}
const rmg='https://www.rmg.co.uk/collections/objects/rmgc-object-'
export const sources={
  profile:['Side, body plan and waterlines with the pots, 19 November 1787 (Royal Museums Greenwich, ZAZ6665)','Seitenriss, Spantriss und Wasserlinien mit den Töpfen, 19. November 1787 (Royal Museums Greenwich, ZAZ6665)',rmg+'86456'],
  decks:['All decks as fitted at Deptford, November 1787 (ZAZ6668)','Alle Decks, wie in Deptford ausgerüstet, November 1787 (ZAZ6668)',rmg+'86459'],
  racks:['Racks and shelves of the garden, 13 May 1790 (ZAZ6666)','Gestelle und Borde des Gartens, 13. Mai 1790 (ZAZ6666)',rmg+'86457'],
  bligh:['William Bligh, A Voyage to the South Sea, 1792','William Bligh, A Voyage to the South Sea, 1792','https://www.gutenberg.org/ebooks/15411'],
  model:['Royal Museums Greenwich on the ship and its model (SLR2807)','Royal Museums Greenwich über das Schiff und sein Modell (SLR2807)',rmg+'68763'],
  copper:['A piece of her copper sheathing from Pitcairn (REL0767)','Ein Stück ihres Kupferbeschlags von Pitcairn (REL0767)',rmg+'63871'],
  pitcairn:['Pitcairn Islands Study Center, HMS Bounty','Pitcairn Islands Study Center, HMS Bounty','https://library.puc.edu/pitcairn/bounty/bounty.shtml']
}
export const sheets={
  side:['Side view and rigging','Seitenansicht und Takelage'],long:['Lengthwise section','Längsschnitt'],cross:['Cross-section','Querschnitt'],
  upper:['Upper deck','Oberdeck'],lower:['Lower deck with the garden','Unterdeck mit dem Garten'],hold:['Platforms and hold','Plattformen und Laderaum'],
  ends:['Stern, lines and bow','Heck, Linienriss und Bug'],fittings:['Fittings enlarged','Ausrüstung vergrößert']
}
export const notes={
  side:['Hull, badge, chains and swivel posts follow the draught of November 1787. Main and mizzen mast have their recorded lengths, the other spars follow the rules of the time. The yards are drawn turned fore and aft, so their true length can be seen.','Rumpf, Seitentasche, Rüsteisen und Drehbassenpfosten folgen dem Riss vom November 1787. Groß- und Besanmast haben ihre überlieferte Länge, die übrigen Hölzer folgen den Regeln der Zeit. Die Rahen sind längs gedreht gezeichnet, damit ihre wahre Länge zu sehen ist.'],
  long:['The ship cut open along the middle. The racks and shelves for the pots stand on the draughts just like this.','Das Schiff, der Länge nach in der Mitte aufgeschnitten. Gestelle und Borde für die Töpfe stehen genau so in den Rissen.'],
  cross:['Move the cut along the ship. Aft it passes through the garden, forward through crew, casks and store rooms.','Verschieben Sie den Schnitt entlang des Schiffes. Achtern führt er durch den Garten, vorn durch Mannschaft, Fässer und Lasten.'],
  upper:['After the plan of November 1787. The two gratings aft carried the skylights of the garden. Boats and guns are filled in.','Nach dem Plan vom November 1787. Die beiden Grätings achtern trugen die Oberlichter des Gartens. Boote und Geschütze sind ergänzt.'],
  lower:['Five tables and rows of shelves for 629 pots, with the cabins of captain and master squeezed in front of them. Switch to see the pots without plants.','Fünf Gestelle und Reihen von Borden für 629 Töpfe, davor eingezwängt die Kammern von Kapitän und Steuermann. Schalten Sie um, um die Töpfe ohne Pflanzen zu sehen.'],
  hold:['The cabins on the platforms, as named on the plan. Magazine, fish and spirits lie under the scuttles that the plans show. Casks are filled in.','Die Kammern auf den Plattformen, wie im Plan benannt. Pulver, Fisch und Spirituosen liegen unter den Luken, die die Pläne zeigen. Fässer sind ergänzt.'],
  ends:['The stern from behind is not on the draughts used here. Its outline follows the deck plan, windows and carving are assumed.','Das Heck von hinten steht nicht in den hier benutzten Rissen. Sein Umriss folgt dem Decksplan, Fenster und Schnitzwerk sind angenommen.'],
  fittings:['Rack and badge are redrawn from the draughts. The other pieces are drawn as was usual for the time.','Gestell und Seitentasche sind nach den Rissen gezeichnet. Die übrigen Teile sind gezeichnet, wie es damals üblich war.']
}
const item=(en,de,a,b)=>({name:[en,de],text:[a,b]})
const own={
  hull:{more:['Built at Hull about 1784 as the merchant ship Bethia. The Navy bought her on 23 May 1787 for £1,950, and the refit cost more than twice as much. Copper plates kept the shipworm out of her bottom.','Um 1784 in Hull als Handelsschiff Bethia gebaut. Die Marine kaufte sie am 23. Mai 1787 für 1.950 Pfund, der Umbau kostete mehr als das Doppelte. Kupferplatten hielten den Schiffsbohrwurm vom Boden fern.']},
  garden:item('The garden','Der Garten','The great cabin was given up to the breadfruit. The plan counts 629 pots. In April 1789 Bligh had 1,015 breadfruit plants on board in 774 pots, 39 tubs and 24 boxes. The lead floor caught the water, and pipes led it into tubs below to be used again.','Die große Kajüte wurde dem Brotfruchtbaum geopfert. Der Plan zählt 629 Töpfe. Im April 1789 hatte Bligh 1.015 Brotfruchtpflanzen an Bord, in 774 Töpfen, 39 Kübeln und 24 Kisten. Der Bleiboden fing das Wasser auf, Rohre leiteten es zur erneuten Verwendung in Fässer darunter.'),
  gallery:item('Badge on the quarter','Seitentasche','A carved frame round three small windows. A merchant ship had no real quarter gallery.','Ein geschnitzter Rahmen um drei kleine Fenster. Eine richtige Seitengalerie hatte ein Handelsschiff nicht.'),
  swivels:item('Swivel guns','Drehbassen','Ten small guns that turn on posts. The draught shows five posts on this side.','Zehn kleine Geschütze, drehbar auf Pfosten. Der Riss zeigt fünf Pfosten auf dieser Seite.'),
  scuttles:item('Air scuttles','Luftpforten','Three small shutters on each side brought air to the plants.','Drei kleine Klappen auf jeder Seite brachten den Pflanzen Luft.'),
  skylights:item('Skylights of the garden','Oberlichter des Gartens','Bligh writes of two large skylights. The plan shows two gratings here.','Bligh schreibt von zwei großen Oberlichtern. Der Plan zeigt hier zwei Grätings.'),
  sternPort:item('Helm port','Ruderkoker','The opening through which the rudder stock comes on board. Shelves with pots stood on both sides of it.','Die Öffnung, durch die der Ruderschaft an Bord kommt. Zu beiden Seiten standen Borde mit Töpfen.'),
  waistGuns:item('Four-pounders','Vierpfünder','She carried only four. The draught shows four openings in this side. Which of them had a gun is assumed.','Sie trug nur vier. Der Riss zeigt vier Öffnungen auf dieser Seite. Welche davon ein Geschütz hatte, ist angenommen.'),
  marks:{more:['The waterline here is the uppermost one on the draught. Her draught at sea is not recorded in these sources.','Die Wasserlinie ist hier die oberste im Riss. Ihr Tiefgang auf See ist in diesen Quellen nicht belegt.']},
  captainCabin:item('Captain’s cabin','Kammer des Kapitäns','Here Bligh slept with the door open. Before sunrise on 28 April 1789 Fletcher Christian and three others came in and tied his hands.','Hier schlief Bligh bei offener Tür. Vor Sonnenaufgang am 28. April 1789 kamen Fletcher Christian und drei andere herein und banden ihm die Hände.'),
  master:item('Master’s cabin','Kammer des Steuermanns','For John Fryer, the master. He kept the key of the arms chest.','Für John Fryer, den Steuermann. Er verwahrte den Schlüssel der Waffenkiste.'),
  messPlace:item('Captain’s mess place','Essplatz des Kapitäns','“A place near the middle of the ship to eat in”, as Bligh writes. Behind him the ladder led on deck.','„Ein Platz nahe der Mitte des Schiffes zum Essen“, wie Bligh schreibt. Hinter ihm führte die Treppe an Deck.'),
  pantry:item('Pantry','Anrichte','Crockery and food for the captain’s table.','Geschirr und Speisen für den Tisch des Kapitäns.'),
  mess:{more:['Bligh puts the berths of mates and midshipmen on both sides of the main hatch, with the arms chest between them.','Nach Bligh lagen die Plätze der Maate und Fähnriche zu beiden Seiten der Großluke, zwischen ihnen stand die Waffenkiste.']},
  botanist:item('Botanist’s cabin','Kammer des Botanikers','For David Nelson, who had sailed with Cook and looked after the plants with William Brown.','Für David Nelson, der schon mit Cook gefahren war und mit William Brown die Pflanzen pflegte.'),
  clerk:item('Captain’s clerk','Schreiber des Kapitäns','Mr Samuel saved Bligh’s journals and papers during the mutiny.','Mr Samuel rettete bei der Meuterei Blighs Tagebücher und Papiere.'),
  surgeonCabin:item('Surgeon','Schiffsarzt','A cabin of about two metres in length, below the waterline.','Eine Kammer von knapp zwei Metern Länge, unter der Wasserlinie.'),
  gunnerCabin:item('Gunner','Stückmeister','He slept beside the scuttle to the magazine.','Er schlief neben der Luke zur Pulverkammer.'),
  stewardRoom:item('Steward’s room','Raum des Stewards','Provisions were weighed and handed out here.','Hier wurde der Proviant gewogen und ausgegeben.'),
  captainStore:item('Captain’s store room','Last des Kapitäns','Stores for the captain’s table.','Vorräte für den Tisch des Kapitäns.'),
  slops:item('Slop room','Kleiderkammer','“Slops” were ready-made clothes sold to the crew.','„Slops“ hieß die fertige Kleidung, die an die Mannschaft verkauft wurde.'),
  powderHatch:item('Scuttle to the magazine','Luke zur Pulverkammer','A small closed room with the only way down to the powder.','Ein kleiner verschlossener Raum mit dem einzigen Weg hinunter zum Pulver.'),
  fishHatch:item('Scuttle to the fish room','Luke zur Fischkammer','The first plan of June 1787 names it.','Der erste Plan vom Juni 1787 benennt sie.'),
  spiritHatch:item('Scuttle to the spirit room','Luke zur Spirituosenlast','The first plan of June 1787 names it.','Der erste Plan vom Juni 1787 benennt sie.'),
  blockRoom:item('Block room','Blockkammer','Spare blocks for the rigging.','Ersatzblöcke für die Takelage.'),
  pitchRoom:item('Pitch room','Pechkammer','Pitch and tar to make the seams tight.','Pech und Teer, um die Nähte zu dichten.'),
  boatswainCabin:item('Boatswain’s cabin','Kammer des Bootsmanns','He was responsible for rigging, sails and boats. The mutineers made him hoist out the launch.','Er war für Takelage, Segel und Boote verantwortlich. Die Meuterer zwangen ihn, die Barkasse auszusetzen.'),
  boatswainStore:item('Boatswain’s store room','Last des Bootsmanns','Ropes, blocks and tar.','Tauwerk, Blöcke und Teer.'),
  carpenterCabin:item('Carpenter’s cabin','Kammer des Zimmermanns','The carpenter was among those sent away in the launch.','Der Zimmermann gehörte zu denen, die in der Barkasse ausgesetzt wurden.'),
  carpenterStore:item('Carpenter’s store room','Last des Zimmermanns','Tools, nails and spare timber.','Werkzeug, Nägel und Ersatzholz.'),
  gunnerStore:item('Gunner’s store room','Last des Stückmeisters','Tools and equipment for the guns.','Werkzeug und Zubehör für die Geschütze.'),
  sailRoom:item('Sail room','Segelkoje','Spare sails and canvas.','Ersatzsegel und Segeltuch.'),
  lowerDeck:item('Lower deck','Unterdeck','A third of it belongs to the plants. The crew lived in the fore part.','Ein Drittel gehört den Pflanzen. Die Mannschaft lebte im vorderen Teil.'),
  upperDeck:item('Upper deck','Oberdeck','One open deck from end to end, without any cabin on it.','Ein offenes Deck von vorn bis achtern, ohne jeden Aufbau.'),
  platform:item('After platform','Hintere Plattform','Bligh calls it the cockpit. The surgeon, botanist, clerk and gunner slept here without daylight.','Bligh nennt sie Cockpit. Arzt, Botaniker, Schreiber und Stückmeister schliefen hier ohne Tageslicht.'),
  forePlatform:item('Fore platform','Vordere Plattform','Cabins and stores of boatswain and carpenter.','Kammern und Lasten von Bootsmann und Zimmermann.'),
  handPumps:item('Ship’s pumps','Schiffspumpen','Two pumps beside the main mast.','Zwei Pumpen neben dem Großmast.'),
  topsailBitts:item('Bitts at the masts','Betinge an den Masten','Posts with a cross beam to which the ropes of the sails were made fast.','Pfosten mit Querbalken, an denen die Taue der Segel belegt wurden.'),
  galley:{more:['The plan puts it on the starboard side.','Der Plan setzt ihn auf die Steuerbordseite.']},
  figurehead:{text:['The figure of a woman, “not ill carved”. At Tahiti Bligh had her painted in colours, which pleased the islanders. Her dress is assumed.','Die Figur einer Frau, „nicht schlecht geschnitzt“. Auf Tahiti ließ Bligh sie bunt bemalen, was den Insulanern gefiel. Ihr Kleid ist angenommen.']},
  ensign:{name:['Red ensign','Rote Flagge'],text:['Flown by many of the king’s ships. Which colour the Bounty carried is not recorded here.','Von vielen Schiffen des Königs geführt. Welche Farbe die Bounty trug, ist hier nicht belegt.']},
  sternWindows:{text:['They gave light to the garden. Their number and the carving are assumed.','Sie gaben dem Garten Licht. Zahl und Schnitzwerk sind angenommen.']},
  boats:{more:['The largest is the launch, 23 feet long. In it Bligh and 18 men sailed 3,618 sea miles to Timor in 41 days.','Das größte ist die Barkasse, 23 Fuß lang. In ihr segelten Bligh und 18 Männer in 41 Tagen 3.618 Seemeilen bis Timor.']}
}
const sure={
  plan:{profile:'hull wales stem keel rudder gallery swivels scuttles rail mainShrouds foreShrouds mizzenShrouds cathead head keelson bodyPlan bell',
    decks:'upperDeck lowerDeck platform forePlatform master captainCabin pantry stewardRoom surgeonCabin clerk botanist gunnerCabin captainStore slops powderHatch blockRoom pitchRoom boatswainCabin boatswainStore carpenterCabin carpenterStore gunnerStore sailRoom breadRoom well handPumps topsailBitts windlass wheel capstan mainHatch foreHatch ladder galley fishHatch spiritHatch',racks:'garden sternPort'},
  record:{bligh:'waistGuns figurehead boats messPlace mess skylights',pitcairn:'mainMast mizzenMast'},
  derived:{decks:'magazine fishRoom spiritRoom tiller',profile:'bowView sternBody'}
}
/** Ids that are named above but stand on no sheet. */
export const unused=drawn=>[...Object.keys(own),...Object.values(sure).flatMap(o=>Object.values(o).join(' ').split(' '))].filter(id=>!drawn.includes(id))
export const partsOf=(drawn,cuts)=>words(drawn,{...sure,own,spars,cuts})
export const story=[
  ['1784',['Built as Bethia','Gebaut als Bethia'],['A merchant ship from Hull for the coasting trade.','Ein Handelsschiff aus Hull für die Küstenfahrt.']],
  ['1787',['Bought for the breadfruit','Gekauft für die Brotfrucht'],['The Navy bought her on 23 May. Sir Joseph Banks planned the garden. On 23 December she left Spithead under William Bligh with 46 people.','Die Marine kaufte sie am 23. Mai. Sir Joseph Banks entwarf den Garten. Am 23. Dezember verließ sie Spithead unter William Bligh mit 46 Menschen.']],
  ['1788',['Tahiti','Tahiti'],['Arrival on 26 October, after contrary winds had kept her from passing Cape Horn. She stayed for 23 weeks.','Ankunft am 26. Oktober, nachdem Gegenwinde die Fahrt um Kap Hoorn verhindert hatten. Sie blieb 23 Wochen.']],
  ['1789',['The mutiny','Die Meuterei'],['On 28 April near Tofua. Christian took the ship. Bligh and 18 men were put into the launch and reached Timor.','Am 28. April bei Tofua. Christian übernahm das Schiff. Bligh und 18 Männer wurden in die Barkasse gesetzt und erreichten Timor.']],
  ['1790',['Burnt at Pitcairn','Vor Pitcairn verbrannt'],['The mutineers reached the island on 15 January. On the 23rd Matthew Quintal set her on fire. She sank in what is now Bounty Bay.','Die Meuterer erreichten die Insel am 15. Januar. Am 23. zündete Matthew Quintal sie an. Sie sank in der heutigen Bounty Bay.']]
]
export const doubts=[
  ['The draughts were measured from pictures 1280 points wide. A line can be off by one to two inches.','Gemessen wurde an Bildern von 1280 Punkten Breite. Eine Linie kann um drei bis fünf Zentimeter abweichen.'],
  ['On the draught the breadth is written as 24 feet 10 inches, in Bligh’s book as 24 feet 3 inches. The lines have the smaller one. The larger one may include the thick wales outside.','Auf dem Riss steht als Breite 24 Fuß 10 Zoll, in Blighs Buch 24 Fuß 3 Zoll. Die Linien haben das kleinere Maß. Das größere schließt vielleicht die dicken Barghölzer außen ein.'],
  ['Bligh had the masts shortened. The lengths of 59 and 48 feet for main and mizzen mast come from the Pitcairn Islands Study Center, the other spars from the rules of Steel, 1794.','Bligh ließ die Masten kürzen. Die Längen von 59 und 48 Fuß für Groß- und Besanmast stammen vom Pitcairn Islands Study Center, die übrigen Hölzer aus den Regeln von Steel, 1794.'],
  ['How the extra pots, tubs and boxes of April 1789 were stowed is not recorded. The drawing shows the racks of the plan, filled.','Wie die zusätzlichen Töpfe, Kübel und Kisten vom April 1789 verstaut waren, ist nicht überliefert. Die Zeichnung zeigt die gefüllten Gestelle des Plans.'],
  ['All colours, windows and carving of the stern, the places of the guns, the size of the second boat and the contents of the rooms are assumed.','Alle Farben, Fenster und Schnitzwerk des Hecks, die Plätze der Geschütze, die Größe des zweiten Boots und der Inhalt der Räume sind angenommen.']
]
